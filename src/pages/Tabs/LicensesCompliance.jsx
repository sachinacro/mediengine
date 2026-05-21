import React, { useEffect, useState, useRef } from "react";
import { Eye, Pencil, Trash2, X, AlertTriangle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import {
  addLicense,
  getLicenses,
  updateLicense,
  deleteLicense,
} from "../../redux/Slices/licenseSlice";
import { toast } from "react-toastify";
import { confirmAlert } from "react-confirm-alert";

// ------------------------------------------------------------
// CONSTANTS
// ------------------------------------------------------------
const licenseTypes = [
  "ClinicReg",
  "Medical",
  "Fire",
  "Biomedical",
  "Pollution",
  "Other",
];

const licenseLabels = {
  ClinicReg: "Clinic Registration",
  Medical: "Medical License",
  Fire: "Fire NOC",
  Biomedical: "Biomedical Waste",
  Pollution: "Pollution Control",
  Other: "Other",
};

const reminderMethods = ["email", "sms"];

// ------------------------------------------------------------
// DATE UTILITIES
// ------------------------------------------------------------
const formatDate = (dateString) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const calcRemainingDays = (expiry) => {
  if (!expiry) return null;

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Handle both "2026-02-03" and "2026-02-03T00:00:00.000Z"
    const dateStr = expiry.split("T")[0];
    const [year, month, day] = dateStr.split("-");

    const exp = new Date(year, month - 1, day);
    exp.setHours(0, 0, 0, 0);

    // Validate date
    if (isNaN(exp.getTime())) return null;

    const diff = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
    return diff;
  } catch (error) {
    console.error("Date calculation error:", error);
    return null;
  }
};

// Status color logic
const getStatus = (days) => {
  if (days === null) return { label: "Invalid", color: "#616161" };
  if (days <= 0) return { label: "Expired", color: "#d32f2f" };
  if (days <= 30) return { label: "Expiring Soon", color: "#f57c00" };
  return { label: "Active", color: "#2e7d32" };
};

// ------------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------------
const LicensesCompliance = () => {
  const dispatch = useDispatch();

  const [expiryPopupOpen, setExpiryPopupOpen] = useState(false);
  const [expiredCount, setExpiredCount] = useState(0);

  const { currentClinic } = useSelector((s) => s.clinic);
  const { licenses, loading, message } = useSelector((s) => s.license);

  const clinicId = currentClinic?._id || "";

  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState("");

  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewType, setPreviewType] = useState(null);

  const [error, setError] = useState("");

  const fileRef = useRef();

  // ------------------------------------------------------------
  // FORM STATE
  // ------------------------------------------------------------
  const emptyForm = {
    type: "",
    customType: "",
    licenseNumber: "",
    issuedDate: "",
    expiryDate: "",
    reminderNotifications: {
      // popup: false,
      email: false,
      sms: false,
      whatsapp: false,
    },
    document: null,
    documentUrl: "",
  };
  const [form, setForm] = useState(emptyForm);
  // Modal me remaining days calculate karne ke liye
  const remainingDays = form.expiryDate
    ? (() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const [y, m, d] = form.expiryDate.split("-");
        const expiry = new Date(y, m - 1, d);
        expiry.setHours(0, 0, 0, 0);

        return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
      })()
    : null;

  const isExpired = remainingDays !== null && remainingDays < 0;
  // ------------------------------------------------------------
  // FETCH LICENSES
  // ------------------------------------------------------------
  useEffect(() => {
    dispatch(getLicenses(clinicId));
  }, [clinicId, dispatch]);

  // ------------------------------------------------------------
  // OPEN ADD
  // ------------------------------------------------------------
  const openAddModal = () => {
    setForm(emptyForm);
    setEditMode(false);
    setModalOpen(true);
  };

  useEffect(() => {
    if (!licenses || licenses.length === 0) return;

    const expired = licenses.filter((l) => calcRemainingDays(l.expiryDate) < 0);

    if (expired.length === 0) return;

    const today = new Date().toDateString();
    const lastShown = localStorage.getItem("expiryPopupShown");

    // show popup only once per day
    if (lastShown !== today) {
      setExpiredCount(expired.length);
      setExpiryPopupOpen(true);
      localStorage.setItem("expiryPopupShown", today);
    }
  }, [licenses]);

  // ------------------------------------------------------------
  // OPEN EDIT
  // ------------------------------------------------------------
  const openEditModal = (lic) => {
    setForm({
      type: lic.type,
      customType: lic.customTypeName || "",
      licenseNumber: lic.registrationNumber,
      issuedDate: lic.issuedDate?.split("T")[0],
      expiryDate: lic.expiryDate?.split("T")[0],
      reminderNotifications: lic.reminderNotifications,
      document: null,
      documentUrl: lic.documentUrl || "",
    });

    setEditingId(lic._id);
    setEditMode(true);
    setModalOpen(true);
  };

  // ------------------------------------------------------------
  // FILE UPLOAD
  // ------------------------------------------------------------
  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setForm((prev) => ({
      ...prev,
      documentFile: file, // store file
      documentUrl: URL.createObjectURL(file),
      documentType: file.type, // 🔥 IMPORTANT
    }));
  };

  // Toggle reminder
  const toggleReminder = (key) => {
    setForm((p) => ({
      ...p,
      reminderNotifications: {
        ...p.reminderNotifications,
        [key]: !p.reminderNotifications[key],
      },
    }));
  };

  // ------------------------------------------------------------
  // SAVE LICENSE
  // ------------------------------------------------------------
  // const saveLicense = async () => {
  //   const f = form;

  //   if (!f.type || !f.licenseNumber || !f.issuedDate || !f.expiryDate) {
  //     toast.warn("Please fill all required fields.");
  //     return;
  //   }

  //   if (f.type === "Other" && !f.customType.trim()) {
  //     toast.warn("Enter custom license name.");
  //     return;
  //   }

  //   const fd = new FormData();
  //   fd.append("type", f.type);
  //   fd.append("registrationNumber", f.licenseNumber);
  //   fd.append("issuedDate", f.issuedDate);
  //   fd.append("expiryDate", f.expiryDate);
  //   fd.append("reminderDays", remainingDays);

  //   if (f.type === "Other") fd.append("customTypeName", f.customType);

  //   Object.keys(f.reminderNotifications).forEach((key) => {
  //     fd.append(`reminderNotifications[${key}]`, f.reminderNotifications[key]);
  //   });

  //   if (f.documentFile) fd.append("document", f.documentFile);

  //   try {
  //     if (editMode) {
  //       await dispatch(
  //         updateLicense({
  //           licenseId: editingId,
  //           updatedData: fd,
  //         }),
  //       ).unwrap();
  //       toast.success("License Updated Successfully");
  //     } else {
  //       await dispatch(addLicense({ clinicId, licenseData: fd })).unwrap();
  //       toast.success("License Created Successfully");
  //     }

  //     setModalOpen(false);
  //     setForm(emptyForm);
  //     if (fileRef.current) fileRef.current.value = "";
  //   } catch {}
  // };

  const saveLicense = async () => {
    if (remainingDays !== null && remainingDays < 0) {
      toast.error("Cannot save expired license. Please update expiry date.");
      return;
    }
    const f = form;

    if (!f.type || !f.licenseNumber || !f.issuedDate || !f.expiryDate) {
      toast.warn("Please fill all required fields.");
      return;
    }

    if (f.type === "Other" && !f.customType.trim()) {
      toast.warn("Enter custom license name.");
      return;
    }

    // ✅ DATE VALIDATION (ADD THIS PART)
    if (f.issuedDate === f.expiryDate) {
      toast.warn("Issued date and expiry date cannot be the same.");
      return;
    }

    if (new Date(f.expiryDate) <= new Date(f.issuedDate)) {
      toast.warn("Expiry date must be after issued date.");
      return;
    }
    // ✅ DATE VALIDATION END

    const fd = new FormData();
    fd.append("type", f.type);
    fd.append("registrationNumber", f.licenseNumber);
    fd.append("issuedDate", f.issuedDate);
    fd.append("expiryDate", f.expiryDate);
    fd.append("reminderDays", remainingDays);

    if (f.type === "Other") fd.append("customTypeName", f.customType);

    Object.keys(f.reminderNotifications).forEach((key) => {
      fd.append(`reminderNotifications[${key}]`, f.reminderNotifications[key]);
    });

    if (f.documentFile) fd.append("document", f.documentFile);

    try {
      if (editMode) {
        await dispatch(
          updateLicense({
            licenseId: editingId,
            updatedData: fd,
          }),
        ).unwrap();
        toast.success("License Updated Successfully");
      } else {
        await dispatch(addLicense({ clinicId, licenseData: fd })).unwrap();
        toast.success("License Created Successfully");
      }

      setModalOpen(false);
      setForm(emptyForm);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  // ------------------------------------------------------------
  // DELETE LICENSE
  // ------------------------------------------------------------
  const deleteLic = (id) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="confirm-overlay">
          <div className="confirm-card">
            {/* Header */}
            <div className="confirm-header">
              {/* <span className="confirm-icon">🗑️</span> */}
              <h3>Delete License</h3>
            </div>

            {/* Content */}
            <p className="confirm-text">
              Are you sure you want to delete this license?
              <br />
              <span>This action cannot be undone.</span>
            </p>

            {/* Actions */}
            <div className="confirm-actions">
              <button className="btn-outline" onClick={onClose}>
                Cancel
              </button>

              <button
                className="btn-danger"
                onClick={async () => {
                  try {
                    await dispatch(deleteLicense(id)).unwrap();
                    toast.success("License deleted successfully");
                    showDialog(
                      "Deleted",
                      "License deleted successfully",
                      "success",
                    );
                  } catch (err) {
                    showDialog(
                      "Error",
                      err?.message || "Failed to delete license",
                      "error",
                    );
                  } finally {
                    onClose();
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ),
    });
  };

  // ------------------------------------------------------------
  // VIEW DOCUMENT
  // ------------------------------------------------------------
  const viewDocument = (url) => {
    if (!url) {
      toast.error("Document not available");
      return;
    }

    window.open(url, "_blank", "noopener,noreferrer");
  };
  
const sortedLicenses = [...licenses].sort((a, b) => {
  const daysA = calcRemainingDays(a.expiryDate);
  const daysB = calcRemainingDays(b.expiryDate);

  // invalid dates last
  if (daysA === null) return 1;
  if (daysB === null) return -1;

  // expired & nearest expiry first
  return daysA - daysB;
});

  // ------------------------------------------------------------
  // RENDER
  // ------------------------------------------------------------
  return (
    <div className="lc-container">
      {/* TOP */}
      <div className="lc-top">
        <h2 className="lc-title">Licenses & Compliance</h2>
        <button className="btn-primary" onClick={openAddModal}>
          + Add New License
        </button>
      </div>

      {/* ERROR STATE */}
      {error && (
        <div
          className="error-box"
          onClick={() => dispatch(getLicenses(clinicId))}
        >
          Unable to load licenses. Tap to retry.
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && licenses.length === 0 && (
        <div className="empty-block">
          <p>No licenses added yet. Please add your first license.</p>
          <button className="btn-primary" onClick={openAddModal}>
            + Add New License
          </button>
        </div>
      )}

      {/* LICENSE LIST */}
     <div className="lc-list">
  {sortedLicenses.map((l) => {
    const days = calcRemainingDays(l.expiryDate);
    const status = getStatus(days);


          return (
            <div className="lc-card" key={l._id}>
              <div className="card-top">
                <span className="card-title">
                  {l.type === "Other"
                    ? l.customTypeName
                    : licenseLabels[l.type]}
                </span>

                <div className="card-actions">
                  <button
                    className="icon-btn"
                    onClick={() => viewDocument(l.documentUrl)}
                    title="View Document"
                  >
                    <Eye size={18} />
                  </button>

                  <button className="icon-btn" onClick={() => openEditModal(l)}>
                    <Pencil size={18} />
                  </button>

                  <button
                    className="icon-btn delete"
                    onClick={() => deleteLic(l._id)}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="card-body">
                <div className="meta">
                  <span>
                    <strong>License No:</strong> {l.registrationNumber}
                  </span>
                 <span className="meta-item">
  <strong>Issued:</strong>
  <span className="date">{formatDate(l.issuedDate)}</span>
</span>

<span className="meta-item">
  <strong>Expiry:</strong>
  <span className="date">{formatDate(l.expiryDate)}</span>
</span>

                </div>

                <div className="status-row">
                  <div className="remaining">
                    {days <= 0 ? "Expired" : `${days} days`}
                    <span>remaining</span>
                  </div>

                  <span
                    className="status-badge"
                    style={{ backgroundColor: status.color }}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="reminder-row">
                  <strong>Reminders:</strong>{" "}
                  {Object.keys(l.reminderNotifications)
                    .filter((k) => l.reminderNotifications[k])
                    .join(", ") || "-"}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ------------------------------------------------------------
          ADD / EDIT MODAL
      ------------------------------------------------------------ */}
      {modalOpen && (
        <div className="modal">
          <div className="modal-box">
            <h3>{editMode ? "Edit License" : "Add New License"}</h3>
            <button className="close-btn" onClick={() => setModalOpen(false)}>
              <X size={22} />
            </button>

            {/* TYPE */}
            <select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
            >
              <option value="">Select License Type *</option>
              {licenseTypes.map((t) => (
                <option key={t} value={t}>
                  {licenseLabels[t]}
                </option>
              ))}
            </select>

            {form.type === "Other" && (
              <input
                placeholder="Enter Custom License Name *"
                value={form.customType}
                onChange={(e) =>
                  setForm((p) => ({ ...p, customType: e.target.value }))
                }
              />
            )}

            <input
              placeholder="License Number *"
              value={form.licenseNumber}
              onChange={(e) => {
                let value = e.target.value;

                // 🔒 Allow only letters & numbers
                value = value.replace(/[^A-Za-z0-9/-]/g, "");

                // 🔒 Limit to 20 characters
                if (value.length > 20) return;

                setForm((p) => ({ ...p, licenseNumber: value }));
              }}
            />

            {/* <label>Issued Date *</label>
            <input
              type="date"
              value={form.issuedDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, issuedDate: e.target.value }))
              }
            /> */}

            <label>Issued Date *</label>
            <input
              type="date"
              value={form.issuedDate}
              onChange={(e) => {
                const issuedDate = e.target.value;
                setForm((p) => ({ ...p, issuedDate }));
                setError("");
              }}
            />

            <label>Expiry Date *</label>
            <input
              type="date"
              value={form.expiryDate}
              min={
                form.issuedDate
                  ? new Date(new Date(form.issuedDate).getTime() + 86400000)
                      .toISOString()
                      .split("T")[0]
                  : undefined
              }
              onChange={(e) => {
                const expiryDate = e.target.value;
                setForm((p) => ({ ...p, expiryDate }));
                setError("");
              }}
            />

            {isExpired && (
              <div
                style={{
                  background: "#fdecea",
                  color: "#d32f2f",
                  padding: "10px",
                  borderRadius: "8px",
                  fontSize: "0.9rem",
                  fontWeight: 600,
                }}
              >
                ⚠️ Your license has expired. Please update expiry date to
                continue.
              </div>
            )}

            {error && (
              <p style={{ color: "red", fontSize: "12px", marginTop: "4px" }}>
                {error}
              </p>
            )}

            {/* Remaining Days */}
            <div className="remaining-box">
              <strong>Remaining Days:</strong>{" "}
              {remainingDays !== null ? (
                remainingDays < 0 ? (
                  <span style={{ color: "#d32f2f" }}>
                    Expired ({Math.abs(remainingDays)} days ago)
                  </span>
                ) : (
                  <span
                    style={{
                      color: remainingDays <= 30 ? "#f57c00" : "#2e7d32",
                    }}
                  >
                    {remainingDays} {remainingDays === 1 ? "day" : "days"}
                  </span>
                )
              ) : (
                "-"
              )}
            </div>

            {/* UPLOAD */}
            <label>Upload Document</label>
            <input
              type="file"
              accept="image/*,.pdf"
              ref={fileRef}
              onChange={onFileChange}
            />

            {/* {form.documentUrl && (
              <div className="preview">
                {form.documentType === "application/pdf" ? (
                  <a
                    href={form.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View PDF
                  </a>
                ) : (
                  <img
                    src={form.documentUrl}
                    alt="preview"
                    style={{ maxWidth: "100%", maxHeight: 200 }}
                  />
                )}
              </div>
            )} */}

            {/* REMINDERS */}
            <div>
              <strong>Reminder Methods:</strong>
              <div className="reminders">
                {reminderMethods.map((r) => (
                  <label key={r}>
                    <input
                      type="checkbox"
                      checked={form.reminderNotifications[r] || false}
                      onChange={() => toggleReminder(r)}
                    />
                    {r.toUpperCase()}
                  </label>
                ))}
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={saveLicense}
              disabled={isExpired}
              style={{
                opacity: isExpired ? 0.6 : 1,
                cursor: isExpired ? "not-allowed" : "pointer",
              }}
            >
              {editMode ? "Update License" : "Save License"}
            </button>
          </div>
        </div>
      )}

      {/* TOAST */}
      {message && <div className="toast success">{message}</div>}
      {error && <div className="toast error">{error}</div>}

      {/* ------------------------------------------------------------
          INTERNAL CSS – EXACT MEDISCRIPT STYLE
      ------------------------------------------------------------ */}
      <style>{`
        .lc-container {
          max-width: 1000px;
          margin: auto;
          padding: 20px;
          font-family: "Segoe UI", sans-serif;
        }

        .lc-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 25px;
        }

        .lc-title {
          font-size: 2rem;
          color: #035b69;
          font-weight: 700;
        }

        .btn-primary {
          background: #035b69;
          color: white;
          border: none;
          padding: 12px 26px;
          border-radius: 999px; /* pill shape */
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-primary:hover {
          background: #024c58;
        }

        .modal-box h3 {
          color: #035b69;
          font-size: 1.3rem;
        }

        .modal-box label {
          font-weight: 600;
          font-size: 0.85rem;
          color: #444;
        }

        .empty-block {
          background: #f1faff;
          padding: 35px;
          border-radius: 12px;
          text-align: center;
          margin-top: 30px;
        }

        .lc-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(330px, 1fr));
          gap: 20px;
            align-items: stretch;
        }

        .lc-card {
          display: flex;
          flex-direction: column;
          background: #fff;
          padding: 18px;
            height: 100%;
          border-radius: 12px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
        }

        .lc-card {
          padding: 22px 28px;
        }

        .card-body {
          flex: 1;
          max-width: 900px;
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .card-title {
          color: #035b69;
          font-weight: 700;
          font-size: 1.25rem;
          letter-spacing: 0.2px;
        }

        .card-actions {
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .icon-btn {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e6f4f6;
          border: none;
          padding: 8px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .icon-btn:hover {
          background: #d7eef2;
          transform: translateY(-1px);
        }

        .lc-card {
          transition: all 0.25s ease;
        }

        .lc-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 22px rgba(0, 0, 0, 0.15);
        }

        .icon-btn.delete {
          background: #fdecea;
        }

        .card-body p {
          margin: 6px 0;
          color: #333;
        }

        .error-box {
          background: #fdecea;
          color: #d32f2f;
          padding: 14px;
          text-align: center;
          border-radius: 8px;
          cursor: pointer;
          margin-bottom: 20px;
        }

        /* MODAL */
        .modal {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 10px;
          z-index: 999;
        }

        .modal-box {
          background: #fff;
          padding: 22px;
          border-radius: 12px;
          width: 100%;
          max-width: 500px;
          max-height: 92vh;
          overflow-y: auto;
          position: relative;
          display: flex;
          flex-direction: column;

          gap: 14px;
        }

        .close-btn {
          position: absolute;
          top: 10px;
          right: 10px;
          border: none;
          background: #f0f0f0;
          border-radius: 50%;
          padding: 5px;
          cursor: pointer;
        }

        input,
        select {
          padding: 10px;
          border: 1px solid #ccc;
          border-radius: 6px;
          width: 100%;
          box-sizing: border-box;
        }


        .meta-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.meta-item .date {
  white-space: nowrap;  

}


        .remaining-box {
          background: #e6f4f6;
          color: #035b69;
          padding: 12px;
          border-radius: 8px;
          font-weight: 600;
        }

        .reminders label {
          margin-right: 20px;
        }

        .preview img {
          max-width: 100%;
          border-radius: 6px;
          margin-top: 10px;
        }

        .toast {
          margin-top: 20px;
          padding: 14px;
          border-radius: 8px;
          text-align: center;
          font-weight: 600;
        }

        .success {
          background: #e6f4f6;
          color: #035b69;
        }

        .error {
          background: #fdecea;
          color: #d32f2f;
        }

        .reminders {
          display: flex;
          gap: 20px; /* label ke beech spacing */
          flex-wrap: wrap; /* mobile me wrap ho jaye */
          margin-top: 8px;
        }

        .reminders label {
          display: flex;
          align-items: center;
          font-weight: 500;
          cursor: pointer;
        }
        .reminders input[type="checkbox"] {
          margin-right: 6px; /* label text se gap */
          width: 16px;
          height: 16px;
        }

        .meta {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
          font-size: 0.9rem;
          color: #444;
          margin-top: 10px;

          background: #f9fcfd;
          padding: 12px 14px;
          border-radius: 10px;
          margin-top: 12px;
          min-height: 56px;
          align-items: center;
        }

        .meta span {
          line-height: 1.3;
        }

        .status-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin: 14px 0;
          min-height: 56px;
        }

        .remaining {
          font-size: 1.6rem;
          font-weight: 700;
          line-height: 1.1;
          color: #035b69;
        }

        .remaining span {
          margin-top: 2px;
          letter-spacing: 0.3px;
          display: block;
          font-size: 0.75rem;
          font-weight: 500;
          color: #777;
        }

        .status-badge {
          color: #fff;
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-weight: 600;
          min-width: 90px;
          text-align: center;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
        }

        .reminder-row {
          margin-top: 10px;
          padding-top: 10px;
          border-top: 1px dashed #ddd;
          color: #444;
          font-size: 0.9rem;
          opacity: 0.9;
        }

        .reminder-row strong {
          color: #555;
        }

        .icon-btn svg {
          color: #035b69;
        }
      `}</style>
      {expiryPopupOpen && (
        <div className="modal">
          <div className="modal-box" style={{ maxWidth: 420 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <AlertTriangle color="#d32f2f" size={28} />
              <h3 style={{ margin: 0, color: "#d32f2f" }}>Compliance Alert</h3>
            </div>

            <p style={{ marginTop: 10, lineHeight: 1.5 }}>
              <strong>{expiredCount}</strong>{" "}
              {expiredCount === 1 ? "license has" : "licenses have"} expired.
              <br />
              Immediate renewal is required to avoid compliance issues.
            </p>

            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}
            >
              <button
                className="btn-outline"
                onClick={() => setExpiryPopupOpen(false)}
              >
                Dismiss
              </button>

              <button
                className="btn-primary"
                onClick={() => {
                  setExpiryPopupOpen(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                View Licenses
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LicensesCompliance;

// src/components/StaffManagement/StaffManagement.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addStaffApi,
  clearStaffMessage,
  getSpecificClinicStaffApi,
  resetStaffPasswordApi,
  updateStaffDetailsApi,
  deleteStaffApi, // ← added
  suspendStaffApi,
  reactivateStaffApi, // ← added
} from "../../redux/Slices/staffSlice";
import {
  FaEdit,
  FaKey,
  FaCopy,
  FaBan,
  FaCheckCircle,
  FaTrash,
} from "react-icons/fa";
import { confirmAlert } from "react-confirm-alert";
import { toast } from "react-toastify";

const StaffManagement = ({
  clinicId,
  staffList: propStaffList = [],
  updateStaff,
  updateStaffPermission,
  deleteStaffApi: propDeleteStaffApi,
  onSuccess,
  onError,
}) => {
  const dispatch = useDispatch();
  const {
    loading,
    error,
    message,
    staffList: reduxStaffList = [],
  } = useSelector((state) => state.staff || {});

  const [submittingIds, setSubmittingIds] = useState({});
  const [updatedPasswords, setUpdatedPasswords] = useState({});
  const [editedStaffs, setEditedStaffs] = useState({});
  const [validationErrors, setValidationErrors] = useState({});
  const [selectedStaffId, setSelectedStaffId] = useState(null);
  const [openActionId, setOpenActionId] = useState(null);
  // const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  // Auto-clear messages
  useEffect(() => {
    if (message || error) {
      const timer = setTimeout(() => dispatch(clearStaffMessage()), 5000);
      return () => clearTimeout(timer);
    }
  }, [message, error, dispatch]);

  // Fetch staff list when clinicId present
  useEffect(() => {
    if (clinicId) dispatch(getSpecificClinicStaffApi());
  }, [clinicId, dispatch]);

  useEffect(() => {
    const close = () => setOpenActionId(null);
    window.addEventListener("scroll", close, true);
    return () => window.removeEventListener("scroll", close, true);
  }, []);

  const displayStaffList =
    propStaffList.length > 0 ? propStaffList : reduxStaffList;

  // Sync backend staff into editedStaffs map (normalizing permissions)
  useEffect(() => {
    const map = {};
    displayStaffList.forEach((s) => {
      const id = s._id || s.id;
      if (!id) return;
      map[id] = {
        _id: s._id,
        name: s.name || "",
        phone: s.phone || "",
        role: s.role || "receptionist",
        permissions: {
          viewPatients:
            !!s.permissions?.canViewPatients ||
            !!s.permissions?.viewPatients ||
            false,
          editBills:
            !!s.permissions?.canEditBills ||
            !!s.permissions?.editBills ||
            false,
          issueCertificates:
            !!s.permissions?.canIssueCertificates ||
            !!s.permissions?.issueCertificates ||
            false,
          printPrescription:
            !!s.permissions?.canPrintPrescription ||
            !!s.permissions?.printPrescription ||
            false,
        },
        _orig: s,
      };
    });

    // Keep any local edits but add/refresh entries from server when they are missing
    setEditedStaffs((prev) => ({ ...map, ...prev }));
  }, [displayStaffList]);

  const getId = (staff) => staff._id || staff.id;

  // Helpers: boolean normalization
  const bool = (v) => {
    if (v === true) return true;
    if (v === "true") return true;
    return false;
  };

  // Effective permissions for a staff row (merge local edited -> server/object)
  const getEffectivePermissions = (staff) => {
    const id = getId(staff);
    const localPerms = editedStaffs[id]?.permissions || {};
    const serverPerms = staff.permissions || staff._orig?.permissions || {};

    const canViewPatients =
      bool(localPerms.viewPatients) ||
      bool(localPerms.canViewPatients) ||
      bool(serverPerms.canViewPatients) ||
      bool(serverPerms.viewPatients);

    const canEditBills =
      bool(localPerms.editBills) ||
      bool(localPerms.canEditBills) ||
      bool(serverPerms.canEditBills) ||
      bool(serverPerms.editBills);

    const canIssueCertificates =
      bool(localPerms.issueCertificates) ||
      bool(localPerms.canIssueCertificates) ||
      bool(serverPerms.canIssueCertificates) ||
      bool(serverPerms.issueCertificates);

    const canPrintPrescription =
      bool(localPerms.printPrescription) ||
      bool(localPerms.canPrintPrescription) ||
      bool(serverPerms.canPrintPrescription) ||
      bool(serverPerms.printPrescription);

    return {
      canViewPatients,
      canEditBills,
      canIssueCertificates,
      canPrintPrescription,
    };
  };

  const formatPermissions = (permObj) => {
    if (!permObj) return "—";
    const items = [];
    if (permObj.canViewPatients) items.push("Patient Management");
    if (permObj.canEditBills) items.push("Bill Management");
    if (permObj.canIssueCertificates) items.push("Print Certificates");
    if (permObj.canPrintPrescription) items.push("Print Prescription");
    return items.length ? items.join(", ") : "—";
  };

  // Password helpers
  const getStaffPassword = (staff) => {
    const id = getId(staff);
    return (
      updatedPasswords[id] ||
      staff.autoPassword ||
      reduxStaffList.find((s) => getId(s) === id)?.autoPassword ||
      "Password will be generated after submission"
    );
  };

  // Open add form (create temp id and empty edited entry)
  const openAddForm = () => {
    const tempId = `temp-${Date.now()}`;
    setEditedStaffs((p) => ({
      ...p,
      [tempId]: {
        name: "",
        phone: "",
        role: "receptionist",
        permissions: {
          viewPatients: false,
          editBills: false,
          issueCertificates: false,
          printPrescription: false,
        },
      },
    }));
    setSelectedStaffId(tempId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Open edit form: ensure editedStaffs entry exists and select it
  const openEditForm = (staff) => {
    const id = getId(staff);
    if (!id) return;
    setEditedStaffs((p) => ({
      ...p,
      [id]:
        p[id] || {
          _id: staff._id,
          name: staff.name || "",
          phone: staff.phone || "",
          role: staff.role || "receptionist",
          permissions: {
            viewPatients: !!staff.permissions?.canViewPatients,
            editBills: !!staff.permissions?.canEditBills,
            issueCertificates: !!staff.permissions?.canIssueCertificates,
            printPrescription: !!staff.permissions?.canPrintPrescription,
          },
          _orig: staff,
        } ||
        {},
    }));
    setSelectedStaffId(id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Reset password
  const handleResetPassword = async (staffId) => {
    if (!staffId || !clinicId) {
      onError?.("Error", "Missing staff or clinic ID");
      return;
    }
    try {
      const result = await dispatch(
        resetStaffPasswordApi({ staffId, clinicId }),
      ).unwrap();
      if (result.autoPassword) {
        setUpdatedPasswords((p) => ({ ...p, [staffId]: result.autoPassword }));
        toast.success(`Password Reset, New: ${result.autoPassword}`);
      }
    } catch (err) {
      onError?.("Failed", err?.message || "Could not reset password");
    }
  };

  // ---- NEW: delete handler ----

  const handleDeleteStaff = (staffId) => {
    if (!staffId || !clinicId) {
      onError?.("Error", "Missing staff or clinic ID");
      return;
    }

    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="confirm-overlay">
          <div className="confirm-card">
            <div className="confirm-header">
              {/* <span className="confirm-icon">⚠️</span> */}
              <h3>Delete Staff</h3>
            </div>

            <p className="confirm-text">
              Are you sure you want to delete this staff member?
              <br />
              <span>This action cannot be undone.</span>
            </p>

            <div className="confirm-actions">
              <button className="btn-outline" onClick={onClose}>
                Cancel
              </button>

              <button
                className="btn-danger"
                onClick={async () => {
                  try {
                    setSubmittingIds((s) => ({ ...s, [staffId]: true }));
                    await dispatch(
                      deleteStaffApi({ staffId, clinicId }),
                    ).unwrap();

                    setSubmittingIds((s) => {
                      const { [staffId]: _, ...rest } = s;
                      return rest;
                    });

                    toast.success("Staff removed successfully");
                    dispatch(getSpecificClinicStaffApi());
                  } catch (err) {
                    setSubmittingIds((s) => {
                      const { [staffId]: _, ...rest } = s;
                      return rest;
                    });

                    onError?.(
                      "Delete Failed",
                      err?.message || "Could not delete staff",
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

  // Submit handlers (unchanged logic, wired same as before)
  const handleUpdateStaff = async (staff) => {
    const staffId = getId(staff);
    if (!staffId || !clinicId) {
      onError?.("Error", "Staff ID or Clinic ID missing");
      return;
    }

    const edited = editedStaffs[staffId] || {};
    const original = staff._orig || staff;

    const payload = {
      staffId,
      clinicId,
      name: (edited.name ?? original.name ?? "").trim(),
      phone: (edited.phone ?? original.phone ?? "").trim(),
      role: (edited.role ?? original.role ?? "receptionist").toLowerCase(),
      permissions: {
        canViewPatients: !!edited.permissions?.viewPatients,
        canEditBills: !!edited.permissions?.editBills,
        canIssueCertificates: !!edited.permissions?.issueCertificates,
        canPrintPrescription: !!edited.permissions?.printPrescription,
      },
    };

    if (!payload.phone?.trim()) {
      toast.info("Phone number is required");
      return;
    }

    if (!/^\d{10}$/.test(payload.phone)) {
      toast.info("Enter a valid 10-digit phone number");
      return;
    }

    const hasChanges =
      payload.name !== (original.name ?? "") ||
      payload.phone !== (original.phone ?? "") ||
      payload.role !== (original.role ?? "receptionist") ||
      payload.permissions.canViewPatients !==
        !!original.permissions?.canViewPatients ||
      payload.permissions.canEditBills !==
        !!original.permissions?.canEditBills ||
      payload.permissions.canIssueCertificates !==
        !!original.permissions?.canIssueCertificates ||
      payload.permissions.canPrintPrescription !==
        !!original.permissions?.canPrintPrescription;

    if (!hasChanges) {
      toast.success("Everything is up to date");
      return;
    }

    try {
      const result = await dispatch(updateStaffDetailsApi(payload)).unwrap();
      const updated = result.staff;

      setEditedStaffs((prev) => ({
        ...prev,
        [staffId]: {
          ...prev[staffId],
          name: updated.name,
          phone: updated.phone,
          role: updated.role,
          permissions: {
            viewPatients: updated.permissions.canViewPatients,
            editBills: updated.permissions.canEditBills,
            issueCertificates: updated.permissions.canIssueCertificates,
            printPrescription:
              updated.permissions?.canPrintPrescription ?? false,
          },
          _orig: updated,
        },
      }));

      setValidationErrors((v) => {
        const { [staffId]: _, ...rest } = v;
        return rest;
      });

      toast.success("Staff updated successfully!");
      setSelectedStaffId(null);
      dispatch(getSpecificClinicStaffApi());
    } catch (err) {
      console.error("Update failed:", err);
      toast.error(
        "Update Failed",
        err?.message || err || "Staff not found or access denied",
      );
    }
  };

  const handleSubmitStaff = async (staff) => {
    const tempId = getId(staff) || `temp-${Date.now()}`;
    const edited = editedStaffs[tempId] || {};

    if (!edited.name?.trim()) {
      toast.info("Name is Required");
      return;
    }

    // ✅ Required check
    if (!edited.phone?.trim()) {
      toast.info("Phone number is required");
      return;
    }

    // ✅ Format check
    if (!/^\d{10}$/.test(edited.phone)) {
      toast.info("Enter a valid 10-digit phone number");
      return;
    }

    setSubmittingIds((s) => ({ ...s, [tempId]: true }));

    const payload = {
      clinicId,
      name: edited.name.trim(),
      phone: edited.phone.trim(),
      role: (edited.role || "receptionist").toLowerCase(),
      permissions: {
        canViewPatients: !!edited.permissions?.viewPatients,
        canEditBills: !!edited.permissions?.editBills,
        canIssueCertificates: !!edited.permissions?.issueCertificates,
        canPrintPrescription: !!edited.permissions?.printPrescription,
      },
    };

    try {
      const result = await dispatch(addStaffApi(payload)).unwrap();

      const { staff: newStaff, autoPassword } = result;

      if (autoPassword) {
        setUpdatedPasswords((p) => ({ ...p, [newStaff._id]: autoPassword }));
      }

      setValidationErrors((v) => {
        const { [tempId]: _, ...rest } = v;
        return rest;
      });

      // onSuccess?.("Staff Added", `Password: ${autoPassword || "N/A"}`);
      toast.success("Staff account created successfully");

      if (updateStaff && newStaff?._id) {
        updateStaff(tempId, "id", newStaff._id);
        updateStaff(tempId, "name", newStaff.name);
        updateStaff(tempId, "phone", newStaff.phone);
        updateStaff(tempId, "role", newStaff.role);
        updateStaffPermission(
          tempId,
          "viewPatients",
          newStaff.permissions.canViewPatients,
        );
        updateStaffPermission(
          tempId,
          "editBills",
          newStaff.permissions.canEditBills,
        );
        updateStaffPermission(
          tempId,
          "issueCertificates",
          newStaff.permissions.canIssueCertificates,
        );
      }

      setSelectedStaffId(null);
      dispatch(getSpecificClinicStaffApi());
    } catch (err) {
      onError?.(err || "Could not add staff");
      // toast.error(err)
    } finally {
      setSubmittingIds((s) => ({ ...s, [tempId]: false }));
    }
  };

  // ---- NEW: suspend handler ----
  const handleSuspendStaff = async (staffId) => {
    if (!staffId || !clinicId) {
      onError?.("Error", "Missing staff or clinic ID");
      return;
    }

    // const ok = window.confirm(
    //   "Suspend this staff member? They will not be able to login."
    // );
    // if (!ok) return;

    try {
      setSubmittingIds((s) => ({ ...s, [staffId]: true }));
      await dispatch(suspendStaffApi({ staffId, clinicId })).unwrap();

      setSubmittingIds((s) => {
        const { [staffId]: _, ...rest } = s;
        return rest;
      });

      toast.success("Staff has been suspended!");
      dispatch(getSpecificClinicStaffApi());
    } catch (err) {
      setSubmittingIds((s) => {
        const { [staffId]: _, ...rest } = s;
        return rest;
      });
      onError?.("Failed", err?.message || "Unable to suspend staff");
    }
  };

  // ---- NEW: reactivate handler ----
  const handleReactivateStaff = async (staffId) => {
    if (!staffId || !clinicId) {
      onError?.("Error", "Missing staff or clinic ID");
      return;
    }

    // const ok = window.confirm(
    //   "Reactivate this staff? They will be able to login again."
    // );
    // if (!ok) return;

    try {
      setSubmittingIds((s) => ({ ...s, [staffId]: true }));
      await dispatch(reactivateStaffApi({ staffId, clinicId })).unwrap();

      setSubmittingIds((s) => {
        const { [staffId]: _, ...rest } = s;
        return rest;
      });

      toast.success("Staff has been reactivated successfully");
      dispatch(getSpecificClinicStaffApi());
    } catch (err) {
      setSubmittingIds((s) => {
        const { [staffId]: _, ...rest } = s;
        return rest;
      });
      onError?.("Failed", err?.message || "Unable to reactivate staff");
    }
  };

  useEffect(() => {
    const close = () => setOpenActionId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  // Submit top form
  const submitTopForm = async () => {
    if (!selectedStaffId) return;
    const local = editedStaffs[selectedStaffId] || {};
    if (local._id) {
      const original = displayStaffList.find(
        (s) => getId(s) === selectedStaffId,
      );
      if (!original) {
        onError?.("Error", "Original staff data not found for update");
        return;
      }
      await handleUpdateStaff(original);
    } else {
      await handleSubmitStaff({ id: selectedStaffId });
    }
  };

  // current permissions used by the top form (local-first, else server)
  const currentFormPermissions = useMemo(() => {
    if (!selectedStaffId) return {};
    const local = editedStaffs[selectedStaffId]?.permissions || {};
    if (Object.keys(local).length > 0) return local;
    // fallback to server object if local not present
    const server =
      displayStaffList.find((s) => getId(s) === selectedStaffId) || {};
    return {
      viewPatients:
        !!server.permissions?.canViewPatients ||
        !!server.permissions?.viewPatients ||
        false,
      editBills:
        !!server.permissions?.canEditBills ||
        !!server.permissions?.editBills ||
        false,
      issueCertificates:
        !!server.permissions?.canIssueCertificates ||
        !!server.permissions?.issueCertificates ||
        false,
      printPrescription:
        !!server.permissions?.canPrintPrescription ||
        !!server.permissions?.printPrescription ||
        false,
    };
  }, [selectedStaffId, editedStaffs, displayStaffList]);

  const fallbackCopy = (text) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed"; // prevent scroll
    textarea.style.opacity = "0";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
      document.execCommand("copy");
      toast.success("Password copied");
    } catch (err) {
      onError?.("Copy Failed", "Please copy manually");
    }

    document.body.removeChild(textarea);
  };

  // UI
  return (
    <>
      <style jsx>{`
        /* ========== Base ========== */
        * {
          box-sizing: border-box;
        }

        /* ========== Heading ========== */
        .section-title {
          font-size: 1.8rem;
          font-weight: 700;
          color: #0f5f6a;
        }

        /* ========== Top Row ========== */
        .top-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          flex-wrap: wrap;
          gap: 10px;
        }

        /* ========== Buttons ========== */
        .button {
          padding: 10px 16px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-weight: 700;
          font-size: 14px;
          color: #fff;
          background: linear-gradient(135deg, #186476, #0f5f6a);
          transition: all 0.2s ease;
        }

        .button:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 18px rgba(15, 95, 106, 0.25);
        }

        .button.secondary {
          background: #f2f8fa;
          color: #186476;
          border: 1px solid #d7e9ec;
        }

        .button.secondary:hover {
          background: #e8f3f6;
          box-shadow: none;
        }

        /* ========== Form Card ========== */
        .form-area {
          background: #ffffff;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 22px;
          border: 1px solid #e3f1f6;
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.04);
        }

        /* ========== Form Grid ========== */
        .form-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 16px;
        }

        .label {
          font-size: 13px;
          font-weight: 700;
          color: #0f5f6a;
          margin-bottom: 6px;
        }

        .input,
        .select {
          width: 100%;
          padding: 12px;
          border-radius: 10px;
          border: 1px solid #d7e9ec;
          background: #fbffff;
          font-size: 14px;
          transition: 0.2s;
        }

        .input:focus,
        .select:focus {
          outline: none;
          border-color: #186476;
          box-shadow: 0 0 0 3px rgba(24, 100, 118, 0.15);
        }

        /* ========== Permissions ========== */
        .permissions {
          display: flex;
          flex-wrap: nowrap; /* 🔥 force single row */
          gap: 16px;
          padding: 14px;
          border-radius: 12px;
          background: #f7fbfd;
          border: 1px solid #dbeaf0;
          overflow-x: auto; /* optional: prevents overflow on small screens */
        }

        .permissions label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #0f5f6a;
          cursor: pointer;
          white-space: nowrap;
        }

        /* ========== Table ========== */
        .table-wrapper {
          background: #fff;
          border-radius: 16px;
          border: 1px solid #e6f2f7;
          box-shadow: 0 10px 26px rgba(0, 0, 0, 0.04);
          overflow: visible;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          min-width: 720px;
        }

        thead tr {
          background: #f3fafc;
        }

        th {
          padding: 14px 16px;
          text-align: left;
          font-size: 13px;
          font-weight: 700;
          color: #0f5f6a;
        }

        td {
          padding: 14px 16px;
          font-size: 14px;
          border-bottom: 1px solid #f0f6f8;
        }

        tbody tr:hover {
          background: #f9fdff;
        }

        /* ========== Actions ========== */
        .actions {
          display: flex;
          justify-content: center;
          gap: 8px;
        }

        .kebab {
          background: transparent;
          border: none;
          font-size: 20px;
          cursor: pointer;
          padding: 4px 8px;
          color: #186476;
        }

        /* ========== Action Menu ========== */
        .action-menu button {
          width: 100%;
          padding: 12px 14px;
          border: none;
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          font-weight: 600;
          font-size: 14px;
        }

        .action-menu button:hover {
          background: #e9f6fb;
        }

        /* ========== Confirm Dialog ========== */
        .confirm-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
        }

        .confirm-card {
          background: #fff;
          border-radius: 16px;
          padding: 22px;
          width: 90%;
          max-width: 420px;
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.25);
        }

        .confirm-header h3 {
          margin: 0;
          color: #0f5f6a;
        }

        .confirm-text {
          margin: 14px 0 20px;
          color: #334155;
          font-size: 14px;
        }

        .confirm-text span {
          color: #dc2626;
          font-weight: 600;
        }

        .confirm-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }

        .btn-outline {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background: #fff;
          cursor: pointer;
          font-weight: 600;
        }

        .btn-danger {
          padding: 10px 16px;
          border-radius: 8px;
          border: none;
          background: #dc2626;
          color: #fff;
          font-weight: 700;
          cursor: pointer;
        }

        /* ========== Responsive ========== */
        @media (max-width: 900px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 560px) {
          table {
            min-width: 100%;
          }
          thead {
            display: none;
          }
          tbody tr {
            display: block;
            border: 1px solid #eef7f8;
            border-radius: 14px;
            padding: 12px;
            margin-bottom: 14px;
          }
          tbody td {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
          }
          tbody td::before {
            content: attr(data-label);
            font-weight: 700;
            color: #0f5f6a;
          }
        }

        /* ===== Permissions Badges (Table UX Fix) ===== */
        .perm-badges {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          max-width: 320px;
        }

        .perm-chip {
          background: #e6f6fb;
          color: #0f5f6a;
          font-size: 12px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 999px;
          border: 1px solid #cfeaf1;
          white-space: nowrap;
        }

        select.input {
          appearance: none;
          -webkit-appearance: none;
          -moz-appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 20 20' fill='%230f5f6a' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M5.5 7.5L10 12l4.5-4.5' stroke='%230f5f6a' stroke-width='1.5' fill='none'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 12px center;
          background-size: 14px;
          padding-right: 36px; /* space for arrow */
        }

        /* ===== Permissions Pill UI ===== */

        .permission-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        /* Mobile fix */
        @media (max-width: 640px) {
          .permission-grid {
            grid-template-columns: 1fr;
          }
        }

        .permission-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 10px; /* 🔥 smaller */
          border-radius: 10px; /* 🔥 less rounded */
          border: 1px solid #e5e7eb;
          background: #ffffff;
          cursor: pointer;
          transition: all 0.15s ease;
          user-select: none;
          width: 100%;
        }

        @media (max-width: 480px) {
          .pill-label {
            font-size: 13px;
          }
        }

        .permission-pill:hover {
          background: #f5f9fc;
          border-color: #cfe6ee;
        }

        .permission-pill.checked {
          background: #e6f6fb;
          border-color: #0f5f6a;
        }

        .permission-pill input {
          display: none;
        }

        .pill-checkbox {
          width: 14px; /* 🔥 smaller */
          height: 14px;
          border-radius: 4px;
          border: 2px solid #9dbec7;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .permission-pill.checked .pill-checkbox {
          background: #0f5f6a;
          border-color: #0f5f6a;
        }

        .permission-pill.checked .pill-checkbox::after {
          content: "✓";
          font-size: 10px; /* 🔥 smaller */
          font-weight: 700;
        }

        .pill-label {
          font-size: 13px; /* 🔥 smaller text */
          font-weight: 600;
          white-space: nowrap;
        }

        /* ===== Action Menu Smooth Animation ===== */

        @keyframes menuFadeIn {
          from {
            opacity: 0;
            transform: translateY(-6px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .action-menu {
          animation: menuFadeIn 0.18s ease-out;
          transform-origin: top right;
        }
        .action-menu button {
          transition:
            background 0.15s ease,
            transform 0.1s ease;
        }

        .action-menu button:active {
          transform: scale(0.98);
        }
      `}</style>

      <div className="top-row">
        <h2 className="section-title">Staff Management</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="button" onClick={openAddForm}>
            + Add New Staff
          </button>
        </div>
      </div>

      {message && (
        <div
          style={{
            marginBottom: 10,
            padding: 10,
            background: "#e6ffed",
            color: "#2e7d32",
            borderRadius: 6,
          }}
        >
          {message}
        </div>
      )}
      {error && (
        <div
          style={{
            marginBottom: 10,
            padding: 10,
            background: "#ffe6e6",
            color: "#d32f2f",
            borderRadius: 6,
          }}
        >
          {error}
        </div>
      )}

      {/* Top Add/Edit Form */}
      {selectedStaffId && (
        <div className="form-area" role="region" aria-label="Add or edit staff">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <strong style={{ fontSize: 16 }}>
              {editedStaffs[selectedStaffId]?._id
                ? "Edit Staff"
                : "Add New Staff"}
            </strong>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="button secondary"
                onClick={() => setSelectedStaffId(null)}
              >
                Close
              </button>
            </div>
          </div>

          <div className="form-grid">
            {/* Name */}
            <div>
              <label className="label">Name*</label>
              <input
                type="text"
                className="input"
                value={editedStaffs[selectedStaffId]?.name ?? ""}
                onChange={(e) => {
                  const value = e.target.value;
                  if (/^[A-Za-z\s]*$/.test(value)) {
                    setEditedStaffs((p) => ({
                      ...p,
                      [selectedStaffId]: {
                        ...(p[selectedStaffId] || {}),
                        name: value,
                      },
                    }));
                  }
                }}
              />
            </div>

            {/* Password (read-only) */}
            <div>
              <label className="label">Password</label>
              <input
                className="input"
                readOnly
                value={(() => {
                  const id = selectedStaffId;
                  const serverStaff =
                    displayStaffList.find((x) => getId(x) === id) || {};
                  return (
                    updatedPasswords[id] ||
                    serverStaff.autoPassword ||
                    "Password will be auto generate"
                  );
                })()}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="label">Phone*</label>
              <input
                type="tel"
                className="input"
                value={editedStaffs[selectedStaffId]?.phone ?? ""}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setEditedStaffs((p) => ({
                    ...p,
                    [selectedStaffId]: {
                      ...(p[selectedStaffId] || {}),
                      phone: digits,
                    },
                  }));
                  setValidationErrors((prev) => {
                    if (!prev[selectedStaffId]) return prev;
                    const { [selectedStaffId]: _, ...rest } = prev;
                    return rest;
                  });
                }}
              />
              {validationErrors[selectedStaffId] && (
                <div style={{ color: "#d32f2f", marginTop: 6 }}>
                  {validationErrors[selectedStaffId]}
                </div>
              )}
            </div>

            {/* Role */}
            <div>
              <label className="label">Role</label>
              <select
                className="input"
                value={editedStaffs[selectedStaffId]?.role ?? ""}
                onChange={(e) =>
                  setEditedStaffs((p) => ({
                    ...p,
                    [selectedStaffId]: {
                      ...(p[selectedStaffId] || {}),
                      role: e.target.value,
                    },
                  }))
                }
              >
                <option value="">Select role</option>
                <option value="receptionist">Receptionist</option>
                <option value="nurse">Nurse</option>
              </select>
            </div>

            {/* Permissions: use currentFormPermissions fallback so UI reflects server/local */}
            <div>
              <label className="label">Permissions</label>
              <div className="permission-grid">
                {[
                  { key: "viewPatients", label: "View Patient Records" },
                  { key: "editBills", label: "Billing & Finance" },
                  { key: "issueCertificates", label: "Print Certificates" },
                ].map(({ key, label }) => {
                  const localValue =
                    editedStaffs[selectedStaffId]?.permissions?.[key];
                  const fallback = currentFormPermissions?.[key] ?? false;

                  const checked =
                    typeof localValue !== "undefined"
                      ? !!localValue
                      : !!fallback;

                  return (
                    <label
                      key={key}
                      className={`permission-pill ${checked ? "checked" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setEditedStaffs((p) => ({
                            ...p,
                            [selectedStaffId]: {
                              ...(p[selectedStaffId] || {}),
                              permissions: {
                                ...(p[selectedStaffId]?.permissions ||
                                  currentFormPermissions ||
                                  {}),
                                [key]: e.target.checked,
                              },
                            },
                          }))
                        }
                      />
                      <span className="pill-checkbox" />
                      <span className="pill-label">{label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button
              className="button"
              onClick={submitTopForm}
              disabled={submittingIds[selectedStaffId] || loading}
            >
              {editedStaffs[selectedStaffId]?._id
                ? submittingIds[selectedStaffId]
                  ? "Updating..."
                  : "Save Changes"
                : submittingIds[selectedStaffId]
                  ? "Saving..."
                  : "Add Staff"}
            </button>
            <button
              className="button secondary"
              onClick={() => setSelectedStaffId(null)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Staff Table */}
      <div className="table-wrapper" role="table" aria-label="Staff list">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Permissions</th>
              <th>Status</th>
              <th style={{ textAlign: "center" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {displayStaffList.length === 0 && !loading && (
              <tr>
                <td colSpan="5" style={{ textAlign: "center", padding: 18 }}>
                  No staff found.
                </td>
              </tr>
            )}

            {displayStaffList.map((s) => {
              const id = getId(s);
              if (!id) return null;
              const perms = getEffectivePermissions(s);
              return (
                <tr key={id}>
                  <td data-label="Name">{s.name || "—"}</td>
                  <td data-label="Phone">{s.phone || "—"}</td>
                  <td data-label="Role">{s.role || "receptionist"}</td>
                  <td data-label="Permissions">
                    <div className="perm-badges">
                      {perms.canViewPatients && (
                        <span className="perm-chip">Patient</span>
                      )}
                      {perms.canEditBills && (
                        <span className="perm-chip">Billing</span>
                      )}
                      {perms.canIssueCertificates && (
                        <span className="perm-chip">Certificate</span>
                      )}
                      {perms.canPrintPrescription && (
                        <span className="perm-chip">Rx</span>
                      )}
                      {!Object.values(perms).some(Boolean) && <span>—</span>}
                    </div>
                  </td>

                  <td data-label="Status">
                    {s.isSuspended || s.suspended || s.status === "suspended"
                      ? "Suspended"
                      : s.isActive === false
                        ? "Deactivated"
                        : "Active"}
                  </td>

                  <td
                    data-label="Actions"
                    style={{ textAlign: "center", position: "relative" }}
                  >
                    <button
                      className="kebab"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenActionId(openActionId === id ? null : id);
                      }}
                    >
                      ⋮
                    </button>

                    {openActionId === id && (
                      <div
                        className="action-menu"
                        style={{
                          position: "absolute",
                          bottom: "20px",
                          right: "-130px",
                          minWidth: 170,
                          background: "#fff",
                          borderRadius: 10,
                          boxShadow: "0 12px 28px rgba(0,0,0,.15)",
                          zIndex: 9999,
                          overflow: "hidden",
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button onClick={() => openEditForm(s)}>
                          <FaEdit /> Edit
                        </button>

                        <button onClick={() => handleResetPassword(id)}>
                          <FaKey /> Reset Password
                        </button>

                        <button
                          onClick={() => {
                            const pw = getStaffPassword(s);

                            if (!pw || pw.includes("generated")) {
                              toast.info("Password not available yet");
                              return;
                            }

                            // ✅ Modern clipboard (works on HTTPS)
                            if (navigator.clipboard && window.isSecureContext) {
                              navigator.clipboard
                                .writeText(pw)
                                .then(() => toast.success("Password copied"))
                                .catch(() => fallbackCopy(pw));
                            } else {
                              // ❌ Fallback for HTTP / Safari / older browsers
                              fallbackCopy(pw);
                            }
                          }}
                        >
                          <FaCopy /> Copy Password
                        </button>

                        {(() => {
                          const isSuspended =
                            s.isSuspended ||
                            s.suspended ||
                            s.status === "suspended" ||
                            s.isActive === false;

                          return isSuspended ? (
                            <button
                              style={{ color: "#10b981" }}
                              onClick={() => handleReactivateStaff(id)}
                            >
                              <FaCheckCircle /> Reactivate
                            </button>
                          ) : (
                            <button
                              style={{ color: "#0f7c92" }}
                              onClick={() => handleSuspendStaff(id)}
                            >
                              <FaBan /> Suspend
                            </button>
                          );
                        })()}

                        <button
                          style={{ color: "#dc2626" }}
                          onClick={() => handleDeleteStaff(id)}
                        >
                          <FaTrash /> Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default StaffManagement;

// src/components/PrescriptionSettings/PrescriptionSettings.jsx
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  fetchPrescriptionSettings,
  savePrescriptionSettings,
  clearPrescriptionMessage,
} from "../../redux/Slices/prescriptionSettingSlice";
import { toast } from "react-toastify";
import StateCitySelect from "../../components/StateCitySelect";

// ---------- Timings parser & TimingsDisplay (paste after imports) ----------
const WEEK_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_MAP = {
  mon: "Mon",
  tue: "Tue",
  wed: "Wed",
  thu: "Thu",
  fri: "Fri",
  sat: "Sat",
  sun: "Sun",
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

const formatTimeAMPM = (time) => {
  if (!time) return "";

  // supports "09:00", "9:00", "17:30"
  const [h, m] = time.split(":").map(Number);
  const hour12 = h % 12 || 12;
  const ampm = h >= 12 ? "PM" : "AM";

  return `${hour12}:${m.toString().padStart(2, "0")} ${ampm}`;
};

const TimingsPreview = ({ timings }) => {
  if (!Array.isArray(timings) || timings.length === 0) {
    return (
      <div
        style={{
          padding: "12px",
          borderRadius: 12,
          background: "#f8fafc",
          color: "#64748b",
          fontStyle: "italic",
        }}
      >
        No timings set
      </div>
    );
  }

  // 🔹 GROUP BY DAYS
  const grouped = {};
  timings.forEach((rule) => {
    const key = rule.days.join("-");
    if (!grouped[key]) {
      grouped[key] = {
        days: rule.days,
        slots: [],
      };
    }
    grouped[key].slots.push(...rule.slots);
  });

  return (
    <div
      style={{
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: 14,
        padding: "16px 18px",
      }}
    >
      {Object.values(grouped).map((group, idx) => {
        const dayLabel =
          group.days.length === 1
            ? group.days[0]
            : `${group.days[0]}–${group.days[group.days.length - 1]}`;

        return (
          <div
            key={idx}
            style={{
              marginBottom: idx < Object.keys(grouped).length - 1 ? 16 : 0,
            }}
          >
            <div
              style={{
                fontWeight: 700,
                color: "#1e293b",
                marginBottom: 6,
                fontSize: 15,
              }}
            >
              {dayLabel}
            </div>

            {group.slots.map((slot, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  paddingLeft: 8,
                  color: "#0f172a",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <span style={{ color: "#3b82f6", fontSize: 18 }}>•</span>
                <span>
                  {formatTimeAMPM(slot.start)} – {formatTimeAMPM(slot.end)}
                </span>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

const PrescriptionSettings = ({ clinicId: propClinicId }) => {
  const dispatch = useDispatch();
  const params = useParams();
  const storedClinicId = localStorage.getItem("selectedClinicId");

  const clinicId = propClinicId || params.clinicId || storedClinicId || "";

  const {
    settings = null,
    loading,
    error,
    message,
  } = useSelector((state) => state.prescription || {});

  const [form, setForm] = useState({
    header: {
      logo: "",
      clinicName: "",
      doctorName: "",
      degree: "",
      specialization: "",
      regNumber: "",
      addressLine1: "",
      village: "",
      city: "",
      state: "",
      contact: "",
    },
    footer: {
      disclaimer: "",
      timings: [],
      qrFeedback: "", // qrPayment removed permanently
      digitalSignature: "",
    },
  });

  // Fetch settings
  useEffect(() => {
    if (clinicId) {
      dispatch(fetchPrescriptionSettings(clinicId));
    }
  }, [clinicId, dispatch]);

  // Populate form from fetched settings
  useEffect(() => {
    if (!settings) return;
    const hdr = settings.header || {};

    // ✅ Always treat degrees as array
    const degreesArray = Array.isArray(hdr.degrees) ? hdr.degrees : [];

    // e.g. "MBBS (General) | BHMS (General)"
    const degreeVal =
      degreesArray.length > 0
        ? degreesArray
            .map((d, index) =>
              index !== 0 && d.specialization
                ? `${d.degree} (${d.specialization})`
                : d.degree,
            )
            .join(" | ")
        : hdr.degree || "";

    // e.g. "BB676 | BH3434"
    const regNumberVal =
      degreesArray.length > 0
        ? degreesArray
            .map((d) => d.regNumber)
            .filter(Boolean)
            .join(" | ")
        : hdr.regNumber || hdr.regNo || "";

    const specializationVal =
      degreesArray.length > 0
        ? degreesArray
            .map((d) => d.specialization)
            .filter(Boolean)
            .join(" | ")
        : hdr.specialization || "";

    setForm({
      header: {
        logo: hdr.logo || "",
        clinicName: hdr.clinicName || hdr.clinic || "",
        doctorName: hdr.doctorName || hdr.name || "",
        degree: degreeVal, // ← now shows ALL degrees
        specialization: specializationVal,
        regNumber: regNumberVal, // ← now shows ALL reg numbers
        address: hdr.address || "",
        city: hdr.city || "",
        village: hdr.village || "",
        state: hdr.state || "",
        contact: hdr.contact || "",
      },
      footer: {
        disclaimer: settings.footer?.disclaimer || "",
        timings: Array.isArray(settings.footer?.timings)
          ? settings.footer.timings
          : [],
        qrFeedback: settings.footer?.qrFeedback || "",
        digitalSignature: settings.footer?.digitalSignature || "",
      },
    });
  }, [settings]);

  // Auto-clear messages
  useEffect(() => {
    if (message || error) {
      const timer = setTimeout(
        () => dispatch(clearPrescriptionMessage()),
        4000,
      );
      return () => clearTimeout(timer);
    }
  }, [message, error, dispatch]);

  const handleChange = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!clinicId) {
      toast.error("Clinic ID is missing!");
      return;
    }

    const payload = {
      header: {
        ...form.header,
        degrees: [
          {
            degree: form.header.degree || "",
            specialization: form.header.specialization || "",
            regNumber: form.header.regNumber || "",
          },
        ],
      },

      footer: {
        disclaimer: form.footer.disclaimer,
        qrFeedback: form.footer.qrFeedback,
        digitalSignature: form.footer.digitalSignature,
      },

      layout: settings.layout || {
        fontSize: "medium",
        language: "en",
        spacing: 1,
        margin: 10,
      },
    };

    dispatch(savePrescriptionSettings({ clinicId, settings: payload }));
    toast.success("Setting Saved Successfully");
  };

  return (
    <div className="prescription-settings-wrapper">
      <div className="prescription-settings-card">
        <div className="card-header">
          <h2>Prescription Template Settings</h2>
          {/* <div style={{ fontSize: 13, opacity: 0.9, marginTop: 8 }}>
            Clinic ID: <strong>{clinicId || "Not selected"}</strong>
          </div> */}
        </div>

        <div className="card-body">
          {loading && (
            <div className="message loading">
              <span className="spinner"></span> Loading settings...
            </div>
          )}
          {error && <div className="message error">{error}</div>}
          {message && <div className="message success">{message}</div>}

          <form onSubmit={handleSave} className="settings-form">
            {/* Header Section: Header Details */}
            <div className="section">
              <div className="section-card">
                <h3>Header Details</h3>
                {/* <div className="form-grid">
                  {Object.keys(form.header)
                    .filter(
                      (key) => !["city", "state", "village"].includes(key)
                    )
                    .map((key) => (
                      <div
                        className={`form-group ${
                          key === "clinicName" || key === "doctorName"
                            ? "primary-field"
                            : ""
                        }`}
                        key={key}
                      >
                        <label>
                          {key
                            .replace(/([A-Z])/g, " $1")
                            .replace(/^./, (str) => str.toUpperCase())}
                        </label>

                        {key === "logo" ? (
                          <div className="logo-block">
                            <input
                              type="url"
                              value={form.header[key]}
                              onChange={(e) =>
                                handleChange("header", key, e.target.value)
                              }
                              placeholder="https://example.com/logo.png"
                            />
                          </div>
                        ) : key === "contact" ? (
                          <input
                            type="text"
                            value={form.header[key]}
                            maxLength={10}
                            onChange={(e) => {
                              let value = e.target.value.replace(/\D/g, "");
                              if (value.length > 10) value = value.slice(0, 10);
                              handleChange("header", key, value);
                            }}
                          />
                        ) : key === "doctorName" || key === "clinicName" ? (
                          <input
                            type="text"
                            value={form.header[key]}
                            maxLength={80}
                            onChange={(e) => {
                              const cleaned = e.target.value.replace(
                                /[^a-zA-Z\s.]/g,
                                ""
                              );
                              handleChange("header", key, cleaned);
                            }}
                          />
                        ) : (
                          <input
                            type="text"
                            value={form.header[key]}
                            onChange={(e) =>
                              handleChange("header", key, e.target.value)
                            }
                          />
                        )}
                      </div>
                    ))}
                </div> */}

                <div className="form-grid">
                  {/* Logo */}
                  <div className="form-group">
                    <label>Logo</label>
                    <input
                      readOnly
                      type="url"
                      value={form.header.logo}
                      placeholder="https://example.com/logo.png"
                      onChange={(e) =>
                        handleChange("header", "logo", e.target.value)
                      }
                    />
                  </div>

                  {/* Clinic Name */}
                  <div className="form-group primary-field">
                    <label>Clinic Name</label>
                    <input
                      type="text"
                      readOnly
                      value={form.header.clinicName}
                      maxLength={80}
                      onChange={(e) =>
                        handleChange(
                          "header",
                          "clinicName",
                          e.target.value.replace(/[^a-zA-Z\s.]/g, ""),
                        )
                      }
                    />
                  </div>

                  {/* Doctor Name */}
                  <div className="form-group primary-field">
                    <label>Doctor Name</label>
                    <input
                      type="text"
                      readOnly
                      value={form.header.doctorName}
                      maxLength={80}
                      onChange={(e) =>
                        handleChange(
                          "header",
                          "doctorName",
                          e.target.value.replace(/[^a-zA-Z\s.]/g, ""),
                        )
                      }
                    />
                  </div>

                  {/* Degree */}
                  <div className="form-group primary-field">
                    <label>Degree</label>
                    <input
                      type="text"
                      readOnly
                      value={form.header.degree}
                      onChange={(e) =>
                        handleChange("header", "degree", e.target.value)
                      }
                    />
                  </div>

                  {/* Specialization */}
                  {/* <div className="form-group">
                    <label>Specialization</label>
                    <input
                      type="text"
                      value={form.header.specialization}
                      onChange={(e) =>
                        handleChange("header", "specialization", e.target.value)
                      }
                    />
                  </div> */}

                  {/* Registration Number */}
                  <div className="form-group primary-field">
                    <label>Registration Number</label>
                    <input
                      type="text"
                      value={form.header.regNumber}
                      onChange={(e) =>
                        handleChange("header", "regNumber", e.target.value)
                      }
                    />
                  </div>

                  {/* Address Line 1 */}

                  {/* Contact */}
                  <div className="form-group primary-field">
                    <label>Contact</label>
                    <input
                      type="text"
                      readOnly
                      value={form.header.contact}
                      maxLength={10}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, "");
                        if (value.length > 10) value = value.slice(0, 10);
                        handleChange("header", "contact", value);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 🔹 Clinic Location Section (ADD HERE) */}
            <div className="section">
              <div className="section-card">
                <div className="form-grid">
                  <div className="form-group">
                    <label>Address 1</label>
                    <input
                      type="text"
                      readOnly
                      value={form.header.address}
                      placeholder="Street / Landmark"
                      onChange={(e) =>
                        handleChange("header", "address", e.target.value)
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Address 2</label>
                    <input
                      readOnly
                      type="text"
                      value={form.header.village || ""}
                      placeholder="Village / Area / Colony"
                      onChange={(e) =>
                        handleChange("header", "village", e.target.value)
                      }
                    />
                  </div>
                  <StateCitySelect
                    stateValue={form.header.state}
                    cityValue={form.header.city}
                    disabled={true} // 👈 READ-ONLY MODE
                    onStateChange={(stateCode) => {
                      setForm((prev) => ({
                        ...prev,
                        header: {
                          ...prev.header,
                          state: stateCode,
                          city: "", // 🔥 reset city
                        },
                      }));
                    }}
                    onCityChange={(city) => {
                      handleChange("header", "city", city);
                    }}
                  />

                  {/* ✅ VILLAGE / AREA / ADDRESS LINE */}
                </div>
              </div>
            </div>

            {/* Section: Footer & QR Codes */}
            <div className="section">
              <h3>Footer & QR Codes</h3>
              <div className="section-card">
                <div className="form-grid">
                  {/* ------------------ Disclaimer ------------------ */}
                  <div className="form-group">
                    <label>Disclaimer</label>
                    <textarea
                      rows="4"
                      value={form.footer.disclaimer}
                      onChange={(e) =>
                        handleChange("footer", "disclaimer", e.target.value)
                      }
                      placeholder="Enter legal disclaimer..."
                    />
                  </div>

                  {/* ------------------ Timings (with dynamic preview) ------------------ */}
                  <div className="form-group">
                    <label>Consultant Timings</label>
                    <TimingsPreview timings={form.footer.timings} />

                    <div
                      style={{ fontSize: 13, color: "#64748b", marginTop: 6 }}
                    >
                      Timings are managed from Clinic → Consulting Hours
                    </div>
                  </div>

                  {/* ------------------ Digital Signature (unchanged) ------------------ */}
                  {form.footer.digitalSignature && (
                    <div className="form-group">
                      <label>Digital Signature</label>
                      <div style={{ textAlign: "center", marginTop: 12 }}>
                        <img
                          src={form.footer.digitalSignature}
                          alt="Doctor's Digital Signature"
                          style={{
                            maxWidth: "220px",
                            maxHeight: "90px",
                            objectFit: "contain",
                            border: "2px solid #10b981",
                            borderRadius: 12,
                            background: "#f0fdf4",
                            padding: 12,
                            boxShadow: "0 6px 16px rgba(0,0,0,0.1)",
                          }}
                          onError={(e) => (e.target.style.display = "none")}
                        />
                        <p
                          style={{
                            fontSize: 13,
                            color: "#059669",
                            marginTop: 10,
                            fontWeight: 600,
                          }}
                        >
                          Digital Signature (appears at bottom of prescription)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              className="submit-btn"
              disabled={loading || !clinicId}
            >
              {loading ? (
                <>
                  <span className="spinner small"></span> Saving...
                </>
              ) : (
                "Save All Settings"
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Original Styling – 100% Unchanged & Fully Responsive */}
      <style jsx>{`
        .prescription-settings-wrapper {
          min-height: 100vh;
          background: linear-gradient(135deg, #f0fafa 0%, #d9eef1 100%);
          padding: 2rem 1rem;
          font-family: "Inter", "Segoe UI", sans-serif;
          color: #02343f;
        }

        .prescription-settings-card {
          max-width: 1000px;
          margin: 0 auto;
          background: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }

        .card-header {
          background: linear-gradient(135deg, #035b69, #047a8c);
          color: white;
          padding: 2rem;
          text-align: center;
        }

        .card-header h2 {
          margin: 0;
          font-size: 2rem;
          font-weight: 700;
        }

        .card-body {
          padding: 3rem;
        }

        .message {
          padding: 1rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          font-weight: 600;
          text-align: center;
        }

        .message.loading {
          background: #e0f2f4;
          color: #035b69;
        }

        .message.error {
          background: #fee2e2;
          color: #991b1b;
        }

        .message.success {
          background: #dcfce7;
          color: #166534;
        }

        .spinner {
          width: 18px;
          height: 18px;
          border: 3px solid #ffffff50;
          border-top-color: white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        .spinner.small {
          width: 14px;
          height: 14px;
          border-width: 2px;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .section {
          margin-top: 3rem;
        }

        .section h3 {
          font-size: 1.5rem;
          color: #035b69;
          margin-bottom: 1.5rem;
          position: relative;
          padding-left: 1rem;
        }

        .section h3::before {
          content: "";
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 6px;
          height: 28px;
          background: #047a8c;
          border-radius: 3px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .form-group label {
          font-weight: 600;
          color: #035b69;
          margin-bottom: 0.5rem;
          display: block;
        }

        input,
        textarea,
        select {
          padding: 0.9rem 1rem;
          border: 2px solid #cfe8ec;
          border-radius: 12px;
          font-size: 1rem;
          background: #f7fbfc;
          transition: all 0.3s;
        }

        input:focus,
        textarea:focus,
        select:focus {
          border-color: #035b69;
          background: white;
          box-shadow: 0 0 0 4px rgba(3, 91, 105, 0.25);
          outline: none;
        }

        .submit-btn {
          margin-top: 3rem;
          background: linear-gradient(135deg, #035b69, #047a8c);
          color: white;
          padding: 1.1rem;
          font-size: 1.1rem;
          font-weight: 600;
          border: none;
          border-radius: 14px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .submit-btn:hover:not(:disabled) {
          background: #024b56;
          transform: translateY(-3px);
          box-shadow: 0 10px 20px rgba(3, 91, 105, 0.35);
        }

        .submit-btn:disabled {
          background: #9fbfc6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
          .card-body {
            padding: 2rem;
          }
        }

        .form-group small {
          display: block;
          font-size: 12px;
          color: #64748b;
          margin-top: 4px;
        }

        .sub-section-title {
          font-size: 1.1rem;
          font-weight: 700;
          color: #035b69;
          margin-bottom: 0.75rem;
          margin-top: 1.5rem;
        }

        .preview-card {
          background: #f8fafc;
          border: 1px solid #cfe8ec;
          border-radius: 12px;
          padding: 12px;
        }

        .sticky-save {
          display: flex;
          justify-content: center;
        }

        .section-card {
          background: #ffffff;
          border: 1px solid #cfe8ec;
          border-radius: 16px;
          padding: 1.75rem;
        }

        .primary-field input {
          font-size: 1.05rem;
          font-weight: 600;
        }

        .logo-block {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .logo-preview {
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f7fbfc;
          border: 1px dashed #cfe8ec;
          border-radius: 12px;
          padding: 12px;
        }

        .logo-preview img {
          max-width: 120px;
          max-height: 120px;
          object-fit: contain;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group .preview-card,
        .form-group > div {
          margin-top: 6px;
        }

        .form-input {
          width: 100%;
          height: 48px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 2px solid #e5e7eb;
          font-size: 1rem;
          background: #ffffff;
          transition: all 0.2s ease;
        }

        .form-input:focus {
          outline: none;
          border-color: #5ac5d8;
          box-shadow: 0 0 0 4px rgba(90, 197, 216, 0.2);
        }

        .form-input.error {
          border-color: #f87171;
        }

        /* Disabled city */
        .form-input:disabled {
          background: #f3f4f6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default PrescriptionSettings;

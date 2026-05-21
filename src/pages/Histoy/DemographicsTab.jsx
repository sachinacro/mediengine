import React, { useState } from "react";
import { useDispatch } from "react-redux";
import {
  FaEdit,
  FaSave,
  FaTimes,
  FaUser,
  FaIdCard,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaVenusMars,
  FaUserMd,
} from "react-icons/fa";
import { updatePatient } from "../../redux/Slices/receptionSlice";
import { toast } from "react-toastify";

const DemographicsTab = ({
  patient,

  editPatient,
  setEditPatient,
  patients,
  setPatients,
  setSelectedPatient,
  isLoading,
  setIsLoading,
  onPatientUpdated, // ✅ ADD THIS
}) => {
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);

  console.log("patient", patient);

  /* ---------------- SAFETY DEFAULTS ---------------- */
  const safePatient = {
    ...patient,
    address: patient?.address ?? null,
  };

  console.log(safePatient, "safe");

  const safeEditPatient = (() => {
    const base = { ...editPatient };

    if (typeof base.address === "string") {
      const trimmed = base.address.trim();
      base.address = trimmed ? { address: trimmed } : {};
    } else {
      base.address = base.address || {};
    }

    return base;
  })();

  /* ---------------- SAVE LOGIC (FIXED) ---------------- */
  const handleSave = async () => {
    const uhid = safeEditPatient.uhid || safeEditPatient.UHID;
    const fullName = `${safeEditPatient.firstName.trim()} ${safeEditPatient.lastName.trim()}`;

    if (
      !safeEditPatient.firstName?.trim() ||
      !safeEditPatient.lastName?.trim() ||
      !uhid ||
      !safeEditPatient.age ||
      !safeEditPatient.phone?.trim()
    ) {
      toast.error("Name, UHID, Age, and Phone are required", "error");
      return;
    }

    try {
      setIsLoading(true);

      await dispatch(
        updatePatient({
          uhid,
          clinicId: patient?.clinicId,
          updateData: {
            name: fullName,
            firstName: safeEditPatient.firstName.trim(),
            lastName: safeEditPatient.lastName.trim(),
            phone: safeEditPatient.phone.trim(),
            address: safeEditPatient.address?.address || "",
            village: safeEditPatient.address?.village || "",
            city: safeEditPatient.address?.city || "",
            state: safeEditPatient.address?.state || "",
            gender: safeEditPatient.gender,
            fatherName: safeEditPatient.fatherName,
            dob: safeEditPatient.dob,
            age: safeEditPatient.age,
            email: safeEditPatient.email,
            referredBy: safeEditPatient.referredBy,
          },
        }),
      ).unwrap();

      toast.success("Patient updated successfully");

      // ✅ ONLY THIS — tell parent to refresh
      await onPatientUpdated(uhid);

      setIsEditing(false);
    } catch (error) {
      console.error(error);
      toast.error("Failed to update patient", "error");
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------- ADDRESS VIEW ---------------- */
  const address = safePatient.address;
  let formattedAddress = "N/A";

  console.log("RAW patient.address =>", patient?.address);
  console.log("SAFE patient.address =>", safePatient.address);
  console.log("TYPE =>", typeof safePatient.address);
  if (typeof address === "string") {
    formattedAddress = address.trim() || "N/A";
  } else if (address && typeof address === "object") {
    const parts = [
      address.address, // ✅ main line
      address.village, // ✅ area
      address.city, // ✅ city
      address.state, // ✅ state
    ]
      .map((p) => (typeof p === "string" ? p.trim() : ""))
      .filter(Boolean);

    formattedAddress = parts.length ? parts.join(", ") : "N/A";
  }

  /* ---------------- VIEW MODE ---------------- */
  if (!isEditing) {
    return (
      <div style={styles.card}>
        <div style={styles.header}>
          <h3 style={styles.cardTitle}>
            <FaUser style={styles.icon} /> Patient Demographics
          </h3>

          {/* <button
            style={styles.editBtn}
            onClick={() => {
              setEditPatient({
                ...safePatient,
                address:
                  typeof safePatient.address === "string"
                    ? { address: safePatient.address }
                    : safePatient.address || {},
              });
              setIsEditing(true);
            }}
          >
            <FaEdit /> Edit
          </button> */}

          <button
            style={styles.editBtn}
            onClick={() => {
              // 🔹 NAME SPLIT (MOST IMPORTANT)
              const [firstName = "", ...rest] = (safePatient.name || "").split(
                " ",
              );
              const lastName = rest.join(" ");

              setEditPatient({
                ...safePatient,

                // ✅ ye fields ab edit form me dikhenge
                firstName,
                lastName,

                // ✅ address safe as object
                address:
                  typeof safePatient.address === "string"
                    ? { address: safePatient.address }
                    : safePatient.address || {},
              });

              setIsEditing(true);
            }}
          >
            <FaEdit /> Edit
          </button>
        </div>

        <div style={styles.infoGrid}>
          <InfoItem
            icon={<FaUser />}
            label="Name"
            value={safePatient?.name || ""}
          />

          <InfoItem
            icon={<FaIdCard />}
            label="UHID"
            value={safePatient.uhid || safePatient.UHID || "N/A"}
          />
          <InfoItem
            icon={<FaCalendarAlt />}
            label="Age"
            value={`${safePatient.age || "-"} ${safePatient.ageUnit || ""}`}
          />

          <InfoItem
            icon={<FaVenusMars />}
            label="Gender"
            value={safePatient.gender}
          />
          <InfoItem
            icon={<FaPhone />}
            label="Phone"
            value={safePatient.phone}
          />
          {safePatient.email && (
            <InfoItem
              icon={<FaEnvelope />}
              label="Email"
              value={safePatient.email || "N/A"}
            />
          )}
          <InfoItem
            icon={<FaMapMarkerAlt />}
            label="Address"
            value={formattedAddress}
          />
          {safePatient.referredBy && (
            <InfoItem
              icon={<FaUserMd />}
              label="Referred By"
              value={safePatient.referredBy || "N/A"}
            />
          )}
          {safePatient.visitType && (
            <InfoItem
              icon={<FaVenusMars />}
              label="Visit Type"
              value={safePatient.visitType}
            />
          )}
        </div>
      </div>
    );
  }

  /* ---------------- EDIT MODE ---------------- */
  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.cardTitle}>
          <FaEdit style={styles.icon} /> Edit Patient
        </h3>
      </div>

      <div style={styles.editGrid}>
        {/* UHID - disabled */}
        <FloatingInput
          icon={<FaIdCard />}
          value={safeEditPatient.uhid || safeEditPatient.UHID || ""}
          disabled
          placeholder="UHID"
        />

        {/* First Name */}
        <FloatingInput
          icon={<FaUser />}
          value={safeEditPatient.firstName || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, firstName: v })}
          placeholder="First Name *"
        />

        {/* Last Name */}
        <FloatingInput
          icon={<FaUser />}
          value={safeEditPatient.lastName || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, lastName: v })}
          placeholder="Last Name *"
        />

        {/* Phone */}
        <FloatingInput
          icon={<FaPhone />}
          value={safeEditPatient.phone || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, phone: v })}
          placeholder="Phone *"
        />

        {/* Address - now comes right after Phone */}
        <FloatingInput
          icon={<FaMapMarkerAlt />}
          value={safeEditPatient.address?.address || ""}
          onChange={(v) =>
            setEditPatient({
              ...safeEditPatient,
              address: { ...safeEditPatient.address, address: v },
            })
          }
          placeholder="Address"
        />

        {/* Date of Birth – similar width to other inputs */}
        <FloatingInput
          icon={<FaCalendarAlt />}
          type="date"
          value={
            safeEditPatient.dob
              ? new Date(safeEditPatient.dob).toISOString().split("T")[0]
              : ""
          }
          onChange={(v) => {
            if (!v) {
              setEditPatient((prev) => ({ ...prev, dob: "", age: "" }));
              return;
            }
            const selectedDate = new Date(v);
            const today = new Date();
            let age = today.getFullYear() - selectedDate.getFullYear();
            const m = today.getMonth() - selectedDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < selectedDate.getDate()))
              age--;
            setEditPatient((prev) => ({
              ...prev,
              dob: v,
              age: age.toString(),
            }));
          }}
          placeholder="Date of Birth"
          max={new Date().toISOString().split("T")[0]}
        />

        {/* Age – narrower, similar to single-field width */}
        <FloatingInput
          icon={<FaCalendarAlt />}
          type="number"
          value={safeEditPatient.age || ""}
          onChange={(v) =>
            setEditPatient((prev) => ({ ...prev, age: v, dob: "" }))
          }
          placeholder="Age *"
          min="0"
          max="120"
        />
      </div>

      <div style={styles.actionButtons}>
        <button
          style={styles.saveBtn}
          onClick={handleSave}
          disabled={isLoading}
        >
          {isLoading ? (
            "Saving..."
          ) : (
            <>
              <FaSave /> Save Changes
            </>
          )}
        </button>
        <button style={styles.cancelBtn} onClick={() => setIsEditing(false)}>
          <FaTimes /> Cancel
        </button>
      </div>
    </div>
  );
};

/* -------- REUSABLE -------- */
const InfoItem = ({ icon, label, value }) => (
  <div style={styles.infoItem}>
    <div style={styles.infoLabel}>
      {icon}
      <span>{label}</span>
    </div>
    <div style={styles.infoValue}>{value}</div>
  </div>
);

const FloatingInput = ({
  icon,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled,
}) => (
  <div style={styles.inputWrapper}>
    {icon && <span style={styles.inputIcon}>{icon}</span>}
    <input
      type={type}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange && onChange(e.target.value)}
      placeholder=" "
      style={styles.input}
    />
    <label style={styles.floatingLabel}>{placeholder}</label>
  </div>
);

/* -------- STYLES (UNCHANGED) -------- */
const styles = {
  card: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "24px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
    border: "1px solid #e2e8f0",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    paddingBottom: "12px",
    borderBottom: "1px solid #f1f5f9",
  },
  cardTitle: {
    fontSize: "20px",
    fontWeight: "700",
    color: "#1e293b",
    margin: 0,
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  icon: {
    color: "#186476",
    fontSize: "18px",
  },
  editBtn: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 18px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.2s",
    boxShadow: "0 4px 10px rgba(37,99,235,0.3)",
  },

  /* View Mode */
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "16px",
  },
  infoItem: {
    background: "#f8fafc",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    transition: "all 0.2s",
  },
  infoLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#64748b",
    marginBottom: "4px",
  },
  infoValue: {
    fontSize: "15px",
    color: "#1e293b",
    fontWeight: "500",
  },

  /* Edit Mode */
  editGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "20px 24px",
    marginBottom: "24px",
  },
  inputWrapper: {
    position: "relative",
    marginBottom: "4px",
  },
  inputIcon: {
    position: "absolute",
    left: "14px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#64748b",
    fontSize: "16px",
    pointerEvents: "none",
    zIndex: 2,
  },
  input: {
    width: "100%", // ← full width (critical fix)
    padding: "14px 14px 14px 48px", // ← enough left space for icon
    borderRadius: "12px",
    border: "2px solid #e2e8f0",
    fontSize: "14px",
    background: "#fff",
    transition: "all 0.2s",
    outline: "none",
    boxSizing: "border-box", // prevents padding issues
  },
  select: {
    width: "100%",
    padding: "14px 16px 14px 40px",
    borderRadius: "12px",
    border: "2px solid #e2e8f0",
    fontSize: "14px",
    background: "#fff",
    appearance: "none",
    cursor: "pointer",
    outline: "none",
  },
  floatingLabel: {
    position: "absolute",
    left: "48px", // ← aligned with input text (after icon)
    top: "50%",
    transform: "translateY(-50%)",
    fontSize: "14px",
    color: "#9ca3af",
    pointerEvents: "none",
    transition: "all 0.2s",
    background: "#fff",
    padding: "0 4px",
  },

  actionButtons: {
    display: "flex",
    gap: "12px",
    marginTop: "8px",
  },
  saveBtn: {
    flex: 1,
    background: "linear-gradient(135deg, #16a34a, #15803d)",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    padding: "14px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    transition: "all 0.2s",
    boxShadow: "0 4px 12px rgba(22,163,74,0.3)",
  },
  cancelBtn: {
    flex: 1,
    background: "linear-gradient(135deg, #dc2626, #b91c1c)",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    padding: "14px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    transition: "all 0.2s",
    boxShadow: "0 4px 12px rgba(220,38,38,0.3)",
  },
  spinner: {
    display: "inline-block",
    width: "16px",
    height: "16px",
    border: "2px solid #fff",
    borderTop: "2px solid transparent",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
};

/* Hover Effects */
Object.assign(styles.editBtn, {
  ":hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 6px 16px rgba(37,99,235,0.4)",
  },
});
Object.assign(styles.saveBtn, {
  ":hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 6px 16px rgba(22,163,74,0.4)",
  },
});
Object.assign(styles.cancelBtn, {
  ":hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 6px 16px rgba(220,38,38,0.4)",
  },
});
Object.assign(styles.infoItem, {
  ":hover": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    transform: "translateY(-1px)",
  },
});

/* Focus Styles */
const styleTag = document.createElement("style");
styleTag.innerHTML = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  input:focus, select:focus {
    border-color: #2563eb !important;
    box-shadow: 0 0 0 3px rgba(37,99,235,0.2) !important;
  }
  input:focus + label, select:focus + label,
  input:not(:placeholder-shown) + label, select:not(:empty) + label {
    top: -8px !important;
    font-size: 12px !important;
    color: #186476 !important;
  }
  button:hover {
    transform: translateY(-2px);
  }
  .info-item:hover {
    background: #f1f5f9 !important;
    border-color: #cbd5e1 !important;
  }
`;
document.head.appendChild(styleTag);

export default DemographicsTab;

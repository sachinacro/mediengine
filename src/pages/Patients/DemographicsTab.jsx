import React from "react";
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

const DemographicsTab = ({
  patient,
  isEditing,
  setIsEditing,
  editPatient,
  setEditPatient,
  patients,
  setPatients,
  setSelectedPatient,
  showNotification,
  isLoading,
  setIsLoading,
}) => {
  /* -------------------------- SAFETY DEFAULTS -------------------------- */
  const safePatient = {
    ...patient,
    address: patient?.address || {},
  };


  const safeEditPatient = {
    ...editPatient,
    address: editPatient?.address || {},
  };

  /* ------------------------------ SAVE LOGIC ------------------------------ */
  const handleSave = () => {
    if (
      !safeEditPatient.name ||
      !safeEditPatient.UHID ||
      !safeEditPatient.age ||
      !safeEditPatient.phone
    ) {
      showNotification("Name, UHID, Age, and Phone are required", "error");
      return;
    }

    setIsLoading(true);

    const updatedPatients = patients.map((p) =>
      p.UHID === safeEditPatient.UHID ? safeEditPatient : p
    );
    setPatients(updatedPatients);
    setSelectedPatient(safeEditPatient);

    setTimeout(() => {
      setIsEditing(false);
      showNotification("Patient updated successfully", "success");
      setIsLoading(false);
    }, 600);
  };

  /* ------------------------------ VIEW MODE ------------------------------ */
  if (!isEditing) {
    return (
      <div style={styles.card}>
        <div style={styles.header}>
          <h3 style={styles.cardTitle}>
            <FaUser style={styles.icon} /> Patient Demographics
          </h3>
          <button
            style={styles.editBtn}
            onClick={() => {
              setEditPatient({
                ...safePatient,
                address: { ...safePatient.address },
              });
              setIsEditing(true);
            }}
            title="Edit Patient"
          >
            <FaEdit /> Edit
          </button>
        </div>

        <div style={styles.infoGrid}>
          <InfoItem icon={<FaUser />} label="Name" value={safePatient.name} />
          <InfoItem icon={<FaIdCard />} label="UHID" value={safePatient.UHID} />
          <InfoItem
            icon={<FaCalendarAlt />}
            label="Age"
            value={safePatient.age}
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
          <InfoItem
            icon={<FaCalendarAlt />}
            label="DOB"
            value={safePatient.dob || "N/A"}
          />
          <InfoItem
            icon={<FaEnvelope />}
            label="Email"
            value={safePatient.email || "N/A"}
          />
          <InfoItem
            icon={<FaMapMarkerAlt />}
            label="Address"
            value={
              safePatient.address.locality
                ? `${safePatient.address.locality}, ${
                    safePatient.address.city || ""
                  }, ${safePatient.address.state || ""}, ${
                    safePatient.address.country || ""
                  }`
                : "N/A"
            }
          />
          <InfoItem
            icon={<FaUserMd />}
            label="Referred By"
            value={safePatient.referredBy || "N/A"}
          />
        </div>
      </div>
    );
  }

  /* ------------------------------ EDIT MODE ------------------------------ */
  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h3 style={styles.cardTitle}>
          <FaEdit style={styles.icon} /> Edit Patient
        </h3>
      </div>

      <div style={styles.editGrid}>
        <FloatingInput
          icon={<FaIdCard />}
          value={safeEditPatient.UHID}
          placeholder="UHID"
          disabled
        />

        <FloatingInput
          icon={<FaUser />}
          value={safeEditPatient.name || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, name: v })}
          placeholder="Full Name *"
          required
        />

        <FloatingInput
          icon={<FaCalendarAlt />}
          type="number"
          value={safeEditPatient.age || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, age: v })}
          placeholder="Age *"
          required
        />

        <div style={styles.inputWrapper}>
          <FaVenusMars style={styles.inputIcon} />
          <select
            style={styles.select}
            value={safeEditPatient.gender || ""}
            onChange={(e) =>
              setEditPatient({ ...safeEditPatient, gender: e.target.value })
            }
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
          <label style={styles.floatingLabel}>Gender</label>
        </div>

        <FloatingInput
          icon={<FaCalendarAlt />}
          type="date"
          value={safeEditPatient.dob || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, dob: v })}
          placeholder="Date of Birth"
        />

        <FloatingInput
          icon={<FaPhone />}
          value={safeEditPatient.phone || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, phone: v })}
          placeholder="Phone Number *"
          required
        />

        <FloatingInput
          icon={<FaEnvelope />}
          type="email"
          value={safeEditPatient.email || ""}
          onChange={(v) => setEditPatient({ ...safeEditPatient, email: v })}
          placeholder="Email Address"
        />

        <FloatingInput
          icon={<FaMapMarkerAlt />}
          value={safeEditPatient.address.locality || ""}
          onChange={(v) =>
            setEditPatient({
              ...safeEditPatient,
              address: { ...safeEditPatient.address, locality: v },
            })
          }
          placeholder="Locality / Area"
        />

        <FloatingInput
          value={safeEditPatient.address.city || ""}
          onChange={(v) =>
            setEditPatient({
              ...safeEditPatient,
              address: { ...safeEditPatient.address, city: v },
            })
          }
          placeholder="City"
        />

        <FloatingInput
          value={safeEditPatient.address.state || ""}
          onChange={(v) =>
            setEditPatient({
              ...safeEditPatient,
              address: { ...safeEditPatient.address, state: v },
            })
          }
          placeholder="State"
        />

        <FloatingInput
          value={safeEditPatient.address.country || ""}
          onChange={(v) =>
            setEditPatient({
              ...safeEditPatient,
              address: { ...safeEditPatient.address, country: v },
            })
          }
          placeholder="Country"
        />

        <FloatingInput
          icon={<FaUserMd />}
          value={safeEditPatient.referredBy || ""}
          onChange={(v) =>
            setEditPatient({ ...safeEditPatient, referredBy: v })
          }
          placeholder="Referred By"
        />
      </div>

      <div style={styles.actionButtons}>
        <button
          style={styles.saveBtn}
          onClick={handleSave}
          disabled={isLoading}
        >
          {isLoading ? (
            <span style={styles.spinner}>Saving...</span>
          ) : (
            <>
              <FaSave /> Save Changes
            </>
          )}
        </button>
        <button
          style={styles.cancelBtn}
          onClick={() => setIsEditing(false)}
          disabled={isLoading}
        >
          <FaTimes /> Cancel
        </button>
      </div>
    </div>
  );
};

/* --------------------------- REUSABLE COMPONENTS --------------------------- */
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
  required,
}) => {
  const isFilled = value && value.toString().trim() !== "";
  return (
    <div style={styles.inputWrapper}>
      {icon && <span style={styles.inputIcon}>{icon}</span>}
      <input
        type={type}
        style={{
          ...styles.input,
          paddingLeft: icon ? "40px" : "16px",
        }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder=" "
        disabled={disabled}
        required={required}
      />
      <label
        style={{
          ...styles.floatingLabel,
          top: isFilled || value === 0 ? "-8px" : "50%",
          fontSize: isFilled || value === 0 ? "12px" : "14px",
          color: isFilled || value === 0 ? "#186476" : "#9ca3af",
        }}
      >
        {placeholder} {required && <span style={{ color: "#dc2626" }}>*</span>}
      </label>
    </div>
  );
};

/* -------------------------------- STYLES -------------------------------- */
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
    gap: "16px",
    marginBottom: "20px",
  },
  inputWrapper: {
    position: "relative",
    marginBottom: "4px",
  },
  inputIcon: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#64748b",
    fontSize: "16px",
    pointerEvents: "none",
    zIndex: 1,
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "2px solid #e2e8f0",
    fontSize: "14px",
    background: "#fff",
    transition: "all 0.2s",
    outline: "none",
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
    left: "40px",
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

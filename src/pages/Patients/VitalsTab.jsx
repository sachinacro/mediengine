// src/pages/Patients/TabContent/VitalsTab.jsx
import React from "react";
import {
  FaHeartbeat,
  FaWeight,
  FaRuler,
  FaThermometerHalf,
  FaLungs,
  FaTint,
  FaClipboardList,
} from "react-icons/fa";

const VitalsTab = ({ patient = {} }) => {
  const vitals = patient.vitals || {};

  const getStatusColor = (label, value) => {
    if (!value || value === "—") return "#1e293b";

    const num = parseFloat(value);
    switch (label) {
      case "BP":
        const [s, d] = value.split("/").map(parseFloat);
        if (s > 140 || d > 90) return "#dc2626";
        if (s < 90 || d < 60) return "#f59e0b";
        return "#16a34a";
      case "Pulse":
        if (num > 100 || num < 60) return "#f59e0b";
        return "#16a34a";
      case "Temperature":
        if (num > 100.4) return "#dc2626";
        if (num < 97) return "#f59e0b";
        return "#16a34a";
      case "SpO₂":
        if (num < 95) return "#dc2626";
        return "#16a34a";
      case "Respiration":
        if (num > 20 || num < 12) return "#f59e0b";
        return "#16a34a";
      case "BMI":
        if (num >= 30) return "#dc2626";
        if (num >= 25) return "#f59e0b";
        if (num < 18.5) return "#f59e0b";
        return "#16a34a";
      default:
        return "#1e293b";
    }
  };

  const items = [
    { icon: <FaRuler />, label: "Height", value: vitals.height ? `${vitals.height} cm` : "—" },
    { icon: <FaWeight />, label: "Weight", value: vitals.weight ? `${vitals.weight} kg` : "—" },
    { icon: <FaHeartbeat />, label: "BMI", value: vitals.bmi || "—" },
    { icon: <FaHeartbeat />, label: "BP", value: vitals.bp || "—" },
    { icon: <FaHeartbeat />, label: "Pulse", value: vitals.pulse ? `${vitals.pulse} bpm` : "—" },
    { icon: <FaThermometerHalf />, label: "Temperature", value: vitals.temp ? `${vitals.temp} °F` : "—" },
    { icon: <FaLungs />, label: "Respiration", value: vitals.respiration ? `${vitals.respiration}/min` : "—" },
    { icon: <FaTint />, label: "SpO₂", value: vitals.spo2 ? `${vitals.spo2}%` : "—" },
  ];

  const hasAnyVitals = items.some(item => item.value !== "—");

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <FaHeartbeat style={styles.headerIcon} />
        <h3 style={styles.title}>Vital Signs</h3>
      </div>

      {/* Vitals Grid */}
      {hasAnyVitals ? (
        <div style={styles.vitalGrid}>
          {items.map((item, i) => (
            <div
              key={i}
              style={{
                ...styles.vitalCard,
                borderColor: item.value !== "—" ? getStatusColor(item.label, item.value) : "#e2e8f0",
              }}
              title={`${item.label}: ${item.value}`}
            >
              <div style={styles.iconWrapper}>
                {React.cloneElement(item.icon, {
                  style: {
                    ...styles.vitalIcon,
                    color: item.value !== "—" ? getStatusColor(item.label, item.value) : "#64748b",
                  },
                })}
              </div>
              <div style={styles.label}>{item.label}</div>
              <div
                style={{
                  ...styles.value,
                  color: item.value !== "—" ? getStatusColor(item.label, item.value) : "#94a3b8",
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FaHeartbeat />}
          message="No vital signs recorded for this visit."
        />
      )}

      {/* Clinical Findings */}
      {vitals.findings && (
        <div style={styles.findingsBox}>
          <div style={styles.findingsHeader}>
            <FaClipboardList style={styles.findingsIcon} />
            <strong>Clinical Findings</strong>
          </div>
          <p style={styles.findingsText}>{vitals.findings}</p>
        </div>
      )}
    </div>
  );
};

/* --------------------------- REUSABLE COMPONENTS --------------------------- */
const EmptyState = ({ icon, message }) => (
  <div style={styles.emptyState}>
    <div style={styles.emptyIcon}>{icon}</div>
    <p style={styles.emptyText}>{message}</p>
  </div>
);

/* ---------------------------------- STYLES --------------------------------- */
const styles = {
  card: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "28px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
    border: "1px solid #e2e8f0",
  },

  header: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "24px",
    paddingBottom: "12px",
    borderBottom: "2px solid #f1f5f9",
  },

  headerIcon: {
    fontSize: "22px",
    color: "#dc2626",
  },

  title: {
    fontSize: "19px",
    fontWeight: "700",
    color: "#1e293b",
    margin: 0,
  },

  vitalGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },

  vitalCard: {
    background: "linear-gradient(145deg, #ffffff, #f8fafc)",
    padding: "18px 14px",
    borderRadius: "14px",
    textAlign: "center",
    border: "2px solid transparent",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    transition: "all 0.25s ease",
    cursor: "default",
  },

  iconWrapper: {
    marginBottom: "10px",
    display: "flex",
    justifyContent: "center",
  },

  vitalIcon: {
    fontSize: "26px",
    transition: "all 0.2s",
  },

  label: {
    fontSize: "13px",
    color: "#64748b",
    fontWeight: "600",
    marginBottom: "4px",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },

  value: {
    fontSize: "17px",
    fontWeight: "700",
    transition: "color 0.2s",
  },

  findingsBox: {
    background: "linear-gradient(135deg, #fefce8, #fffbeb)",
    border: "1px solid #fde68a",
    borderRadius: "12px",
    padding: "16px",
    marginTop: "20px",
    boxShadow: "0 2px 8px rgba(254, 243, 199, 0.3)",
  },

  findingsHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "8px",
    fontSize: "14px",
    color: "#92400e",
  },

  findingsIcon: {
    fontSize: "16px",
    color: "#d97706",
  },

  findingsText: {
    margin: 0,
    fontSize: "14.5px",
    color: "#92400e",
    lineHeight: "1.6",
  },

  emptyState: {
    textAlign: "center",
    padding: "40px 20px",
    background: "#f8fafc",
    borderRadius: "12px",
    border: "2px dashed #cbd5e1",
    color: "#94a3b8",
  },

  emptyIcon: {
    fontSize: "36px",
    marginBottom: "12px",
    opacity: 0.6,
  },

  emptyText: {
    fontSize: "15px",
    fontStyle: "italic",
    margin: 0,
  },
};

/* ------------------------------- HOVER & ANIMATIONS ------------------------------ */
if (typeof document !== "undefined") {
  const styleTag = document.createElement("style");
  styleTag.id = "vitals-tab-enhanced";
  styleTag.innerHTML = `
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    [style*="vitalCard"]:hover {
      transform: translateY(-5px) !important;
      box-shadow: 0 12px 28px rgba(0,0,0,0.12) !important;
      border-color: currentColor !important;
    }
    [style*="vitalCard"]:hover [style*="vitalIcon"] {
      animation: pulse 0.6s ease-in-out;
    }
    [style*="findingsBox"]:hover {
      box-shadow: 0 4px 16px rgba(254, 243, 199, 0.5) !important;
      transform: translateY(-2px);
    }
    .empty-state:hover {
      background: #f1f5f9 !important;
      border-color: #94a3b8 !important;
    }
  `;
  if (!document.getElementById(styleTag.id)) {
    document.head.appendChild(styleTag);
  }
}

export default VitalsTab;
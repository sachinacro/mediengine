import React from "react";
import { FaStethoscope, FaAllergies, FaNotesMedical, FaExclamationTriangle } from "react-icons/fa";

/**
 * History Tab – Medical Conditions & Allergies
 */
const HistoryTab = ({ patient = {} }) => {
  const history = Array.isArray(patient.history) ? patient.history : [];
  const allergies = Array.isArray(patient.allergies) ? patient.allergies : [];

  const hasHistory = history.length > 0;
  const hasAllergies = allergies.length > 0;

  return (
    <div style={styles.card}>
      {/* Medical History Section */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <FaNotesMedical style={styles.icon} />
          <h3 style={styles.sectionTitle}>Medical History</h3>
        </div>

        {hasHistory ? (
          <div style={styles.chipGrid}>
            {history.map((condition, index) => (
              <div key={index} style={styles.conditionChip} title={condition}>
                <FaStethoscope style={styles.chipIcon} />
                <span>{condition}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FaNotesMedical />}
            message="No medical history recorded."
          />
        )}
      </div>

      {/* Allergies Section */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <FaExclamationTriangle style={styles.icon} />
          <h3 style={styles.sectionTitle}>Allergies</h3>
        </div>

        {hasAllergies ? (
          <div style={styles.chipGrid}>
            {allergies.map((allergy, index) => (
              <div key={index} style={styles.allergyChip} title={allergy}>
                <FaAllergies style={styles.chipIcon} />
                <span>{allergy}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FaAllergies />}
            message="No known allergies."
          />
        )}
      </div>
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
    marginTop: "8px",
  },

  section: {
    marginBottom: "32px",
  },

  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "16px",
    paddingBottom: "10px",
    borderBottom: "2px solid #f1f5f9",
  },

  icon: {
    color: "#186476",
    fontSize: "20px",
  },

  sectionTitle: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#1e293b",
    margin: 0,
  },

  chipGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: "12px",
    marginTop: "8px",
  },

  conditionChip: {
    background: "linear-gradient(135deg, #fee2e2, #fecaca)",
    color: "#991b1b",
    padding: "10px 14px",
    borderRadius: "14px",
    fontSize: "13.5px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #fca5a5",
    boxShadow: "0 2px 6px rgba(254, 226, 226, 0.4)",
    transition: "all 0.25s ease",
    cursor: "default",
  },

  allergyChip: {
    background: "linear-gradient(135deg, #fef3c7, #fde68a)",
    color: "#92400e",
    padding: "10px 14px",
    borderRadius: "14px",
    fontSize: "13.5px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #fbbf24",
    boxShadow: "0 2px 6px rgba(254, 243, 199, 0.4)",
    transition: "all 0.25s ease",
    cursor: "default",
  },

  chipIcon: {
    fontSize: "15px",
    opacity: 0.9,
  },

  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "32px 20px",
    color: "#94a3b8",
    background: "#f8fafc",
    borderRadius: "12px",
    border: "2px dashed #e2e8f0",
    marginTop: "12px",
  },

  emptyIcon: {
    fontSize: "32px",
    marginBottom: "12px",
    opacity: 0.6,
  },

  emptyText: {
    fontSize: "15px",
    fontStyle: "italic",
    margin: 0,
    color: "#64748b",
  },
};

/* ------------------------------- HOVER EFFECTS ------------------------------ */
if (typeof document !== "undefined") {
  const styleTag = document.createElement("style");
  styleTag.id = "history-tab-enhanced-styles";
  styleTag.innerHTML = `
    [style*="fee2e2"]:hover,
    [style*="conditionChip"]:hover {
      transform: translateY(-3px) scale(1.04) !important;
      box-shadow: 0 8px 20px rgba(254, 178, 178, 0.5) !important;
      background: linear-gradient(135deg, #fecaca, #fca5a5) !important;
    }
    [style*="fef3c7"]:hover,
    [style*="allergyChip"]:hover {
      transform: translateY(-3px) scale(1.04) !important;
      box-shadow: 0 8px 20px rgba(253, 230, 138, 0.5) !important;
      background: linear-gradient(135deg, #fde68a, #fbbf24) !important;
    }
    .empty-state:hover {
      background: #f1f5f9 !important;
      border-color: #cbd5e1 !important;
    }
  `;
  if (!document.getElementById(styleTag.id)) {
    document.head.appendChild(styleTag);
  }
}

export default HistoryTab;
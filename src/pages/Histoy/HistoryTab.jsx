// import React from "react";
// import {
//   FaStethoscope,
//   FaAllergies,
//   FaNotesMedical,
//   FaExclamationTriangle,
// } from "react-icons/fa";

// /**
//  * History Tab – Medical Conditions & Allergies
//  */
// const HistoryTab = ({ patient = {}, history = [] }) => {
//   const medicalHistory = Array.isArray(history) ? history : [];
//   console.log("History", history);
//   const rawAllergies = patient.allergies || "";

//   const allergies =
//     typeof rawAllergies === "string"
//       ? rawAllergies
//           .split(",")
//           .map((a) => a.trim())
//           .filter(Boolean)
//       : [];

//   console.log(allergies, "alle");

//   const hasHistory = medicalHistory.length > 0;
//   const hasAllergies = allergies.length > 0;

//   return (
//     <div style={styles.card}>
//       {/* Medical History Section */}
//       <div style={styles.section}>
//         <div style={styles.sectionHeader}>
//           <FaNotesMedical style={styles.icon} />
//           <h3 style={styles.sectionTitle}>Medical History</h3>
//         </div>

//         {hasHistory ? (
//           <div style={styles.chipGrid}>
//             {medicalHistory.map((condition, index) => (
//               <div key={index} style={styles.conditionChip} title={condition}>
//                 <FaStethoscope style={styles.chipIcon} />
//                 <span>{condition}</span>
//               </div>
//             ))}
//           </div>
//         ) : (
//           <EmptyState
//             icon={<FaNotesMedical />}
//             message="No medical history recorded."
//           />
//         )}
//       </div>

//       {/* Allergies Section */}
//       <div style={styles.section}>
//         {/* <div style={styles.sectionHeader}>
//           <FaExclamationTriangle style={styles.icon} />
//           <h3 style={styles.sectionTitle}>Allergies</h3>
//         </div> */}

//         {/* {hasAllergies ? (
//           <div style={styles.chipGrid}>
//             {allergies.map((allergy, index) => (
//               <div key={index} style={styles.allergyChip} title={allergy}>
//                 <FaAllergies style={styles.chipIcon} />
//                 <span>{allergy}</span>
//               </div>
//             ))}
//           </div>
//         ) : (
//           <EmptyState icon={<FaAllergies />} message="No known allergies." />
//         )} */}
//       </div>
//     </div>
//   );
// };

// /* --------------------------- REUSABLE COMPONENTS --------------------------- */
// const EmptyState = ({ icon, message }) => (
//   <div style={styles.emptyState}>
//     <div style={styles.emptyIcon}>{icon}</div>
//     <p style={styles.emptyText}>{message}</p>
//   </div>
// );

// /* ---------------------------------- STYLES --------------------------------- */
// const styles = {
//   card: {
//     background: "#ffffff",
//     borderRadius: "16px",
//     padding: "28px",
//     boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
//     border: "1px solid #e2e8f0",
//     marginTop: "8px",
//   },

//   section: {
//     marginBottom: "32px",
//   },

//   sectionHeader: {
//     display: "flex",
//     alignItems: "center",
//     gap: "10px",
//     marginBottom: "16px",
//     paddingBottom: "10px",
//     borderBottom: "2px solid #f1f5f9",
//   },

//   icon: {
//     color: "#186476",
//     fontSize: "20px",
//   },

//   sectionTitle: {
//     fontSize: "18px",
//     fontWeight: "700",
//     color: "#1e293b",
//     margin: 0,
//   },

//   chipGrid: {
//     display: "grid",
//     gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
//     gap: "12px",
//     marginTop: "8px",
//   },

//   conditionChip: {
//     background: "linear-gradient(135deg, #fee2e2, #fecaca)",
//     color: "#ee6767",
//     padding: "10px 14px",
//     borderRadius: "14px",
//     fontSize: "13.5px",
//     fontWeight: "600",
//     display: "flex",
//     alignItems: "center",
//     gap: "8px",
//     border: "1px solid #fca5a5",
//     boxShadow: "0 2px 6px rgba(254, 226, 226, 0.4)",
//     transition: "all 0.25s ease",
//     cursor: "default",
//   },

//   allergyChip: {
//     background: "linear-gradient(135deg, #fef3c7, #fde68a)",
//     color: "#92400e",
//     padding: "10px 14px",
//     borderRadius: "14px",
//     fontSize: "13.5px",
//     fontWeight: "600",
//     display: "flex",
//     alignItems: "center",
//     gap: "8px",
//     border: "1px solid #fbbf24",
//     boxShadow: "0 2px 6px rgba(254, 243, 199, 0.4)",
//     transition: "all 0.25s ease",
//     cursor: "default",
//   },

//   chipIcon: {
//     fontSize: "15px",
//     opacity: 0.9,
//   },

//   emptyState: {
//     display: "flex",
//     flexDirection: "column",
//     alignItems: "center",
//     padding: "32px 20px",
//     color: "#94a3b8",
//     background: "#f8fafc",
//     borderRadius: "12px",
//     border: "2px dashed #e2e8f0",
//     marginTop: "12px",
//   },

//   emptyIcon: {
//     fontSize: "32px",
//     marginBottom: "12px",
//     opacity: 0.6,
//   },

//   emptyText: {
//     fontSize: "15px",
//     fontStyle: "italic",
//     margin: 0,
//     color: "#64748b",
//   },
// };

// /* ------------------------------- HOVER EFFECTS ------------------------------ */
// if (typeof document !== "undefined") {
//   const styleTag = document.createElement("style");
//   styleTag.id = "history-tab-enhanced-styles";
//   styleTag.innerHTML = `
//     [style*="fee2e2"]:hover,
//     [style*="conditionChip"]:hover {
//       transform: translateY(-3px) scale(1.04) !important;
//       box-shadow: 0 8px 20px rgba(254, 178, 178, 0.5) !important;
//       background: linear-gradient(135deg, #fecaca, #fca5a5) !important;
//     }
//     [style*="fef3c7"]:hover,
//     [style*="allergyChip"]:hover {
//       transform: translateY(-3px) scale(1.04) !important;
//       box-shadow: 0 8px 20px rgba(253, 230, 138, 0.5) !important;
//       background: linear-gradient(135deg, #fde68a, #fbbf24) !important;
//     }
//     .empty-state:hover {
//       background: #f1f5f9 !important;
//       border-color: #cbd5e1 !important;
//     }
//   `;
//   if (!document.getElementById(styleTag.id)) {
//     document.head.appendChild(styleTag);
//   }
// }

// export default HistoryTab;

import React, { useState } from "react";
import {
  FaStethoscope,
  FaAllergies,
  FaNotesMedical,
  FaExclamationTriangle,
} from "react-icons/fa";

/**
 * History Tab – Medical Conditions & Allergies
 */
// const HistoryTab = ({ history = [] }) => {
//   const medicalHistory = Array.isArray(history) ? history : [];
//   const [currentIndex, setCurrentIndex] = useState(0);

//   const current = medicalHistory[currentIndex];

//   const hasHistory = medicalHistory.length > 0;

//   return (
//     <div style={styles.card}>
//       {/* Header */}
//       <div style={styles.sectionHeader}>
//         <FaNotesMedical style={styles.icon} />
//         <h3 style={styles.sectionTitle}>Clinical History</h3>
//       </div>

//       {hasHistory && current ? (
//         <>
//           {/* HISTORY CHIPS */}
//           <div style={styles.chipGrid}>
//             {current.chiefComplaints && (
//               <Chip label="Chief" value={current.chiefComplaints} />
//             )}
//             {current.hpi && <Chip label="HPI" value={current.hpi} />}
//             {current.pastMedicalHistory && (
//               <Chip
//                 label="Past Medical History"
//                 value={current.pastMedicalHistory}
//               />
//             )}
//             {current.pastSurgicalHistory && (
//               <Chip label="Past Surgery" value={current.pastSurgicalHistory} />
//             )}
//             {current.allergies && (
//               <Chip label="Allergies" value={current.allergies} />
//             )}
//           </div>

//           {/* NAVIGATION */}
//           <div style={styles.nav}>
//             <button
//               style={{
//                 ...styles.navBtn,
//                 opacity: currentIndex === 0 ? 0.4 : 1,
//               }}
//               disabled={currentIndex === 0}
//               onClick={() => setCurrentIndex((i) => i - 1)}
//             >
//               ← Previous
//             </button>

//             <span style={styles.counter}>
//               {currentIndex + 1} / {medicalHistory.length}
//             </span>

//             <button
//               style={{
//                 ...styles.navBtn,
//                 opacity: currentIndex === medicalHistory.length - 1 ? 0.4 : 1,
//               }}
//               disabled={currentIndex === medicalHistory.length - 1}
//               onClick={() => setCurrentIndex((i) => i + 1)}
//             >
//               Next →
//             </button>
//           </div>
//         </>
//       ) : (
//         <p style={styles.empty}>No medical history recorded</p>
//       )}
//     </div>
//   );
// };

const formatVisitDate = (dateStr) => {
  if (!dateStr) return "";

  return new Date(dateStr).toLocaleString("en-IN", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
};
const HistoryTab = ({ history = [] }) => 
  {

    console.log("his",history)
  const medicalHistory = Array.isArray(history) ? history : [];
  console.log("medicalHistory", medicalHistory);
  const [currentIndex, setCurrentIndex] = React.useState(0);

  const current = medicalHistory[currentIndex];
  console.log("current", current);
  const hasHistory = medicalHistory.length > 0;

  return (
    <div style={styles.card}>
      {/* HEADER WITH NAV */}
      <div style={styles.topBar}>
        <div style={styles.sectionHeader}>
          <FaNotesMedical style={styles.icon} />
          <h3 style={styles.sectionTitle}>Clinical History</h3>
        </div>

        {hasHistory && (
          <div style={styles.topNav}>
            <button
              style={{
                ...styles.navBtn,
                opacity: currentIndex === 0 ? 0.4 : 1,
              }}
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => i - 1)}
            >
              ← Previous
            </button>

            <span style={styles.counter}>
              {currentIndex + 1} / {medicalHistory.length}
            </span>

            <button
              style={{
                ...styles.navBtn,
                opacity: currentIndex === medicalHistory.length - 1 ? 0.4 : 1,
              }}
              disabled={currentIndex === medicalHistory.length - 1}
              onClick={() => setCurrentIndex((i) => i + 1)}
            >
              Next →
            </button>
          </div>
        )}
      </div>
      {current?.createdAt && (
        <div style={styles.dateRow}>
          <span style={styles.dateIcon}>📅</span>
          <span style={styles.dateText}>
            {formatVisitDate(current.createdAt)}
          </span>
        </div>
      )}

      {/* CONTENT */}
      {hasHistory && current ? (
        <div style={styles.chipGrid}>
          {current.chiefComplaints && (
            <Chip label="Chief Complaint" value={current.chiefComplaints} />
          )}
          {current.hpi && (
            <Chip label="History of Present Illness" value={current.hpi} />
          )}
          {current.pastMedicalHistory && (
            <Chip
              label="Past Medical History"
              value={current.pastMedicalHistory}
            />
          )}
          {current.pastSurgicalHistory && (
            <Chip
              label="Past Surgical History"
              value={current.pastSurgicalHistory}
            />
          )}
          {current.pastMedicalHistory && (
            <Chip label="Family History" value={current.familyHistory} />
          )}
          {current.allergies && (
            <Chip label="Allergies" value={current.allergies} />
          )}
        </div>
      ) : (
        <p style={styles.empty}>No medical history recorded</p>
      )}
    </div>
  );
};

/* ---------------- CHIP COMPONENT ---------------- */
const Chip = ({ label, value }) => (
  <div style={styles.conditionChip}>
    <FaStethoscope style={styles.chipIcon} />
    <div>
      <div style={styles.chipLabel}>{label}</div>
      <div style={styles.chipValue}>{value}</div>
    </div>
  </div>
);

/* --------------------------- REUSABLE COMPONENTS --------------------------- */
const EmptyState = ({ icon, message }) => (
  <div style={styles.emptyState}>
    <div style={styles.emptyIcon}>{icon}</div>
    <p style={styles.emptyText}>{message}</p>
  </div>
);

/* ---------------------------------- STYLES --------------------------------- */
const styles = {
  dateRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginTop: "6px",
    marginBottom: "18px",
    color: "#0f4c5c",
    fontSize: "15px",
    fontWeight: "600",
  },

  dateIcon: {
    fontSize: "16px",
  },

  dateText: {
    letterSpacing: "0.2px",
  },

  card: {
    background: "#fff",
    borderRadius: "18px",
    padding: "24px",
    border: "1px solid #e2e8f0",
  },

  topBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "22px",
  },

  section: {
    marginBottom: "28px",
  },

  sectionHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  icon: {
    color: "#4b5563", // neutral gray
    fontSize: "20px",
  },

  sectionTitle: {
    fontSize: "18px",
    fontWeight: "700",
    margin: 0,
  },
  topNav: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },

  chipGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "14px",
  },

  conditionChip: {
    background: "#f1f5f9",
    borderRadius: "14px",
    padding: "14px",
    display: "flex",
    gap: "10px",
    border: "1px solid #cbd5e1",
  },

  allergyChip: {
    background: "linear-gradient(135deg, #fefce8, #fef9c3)",
    color: "#854d0e",
    padding: "10px 14px",
    borderRadius: "10px",
    fontSize: "13.5px",
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "1px solid #fde047",
    boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
    transition: "all 0.2s ease",
    cursor: "default",
  },

  chipIcon: {
    fontSize: "16px",
    marginTop: "3px",
    color: "#186476",
  },

  chipLabel: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#334155",
  },

  chipValue: {
    fontSize: "13.5px",
    color: "#1e293b",
    marginTop: "2px",
  },

  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "26px",
  },

  navBtn: {
    padding: "8px 14px",
    borderRadius: "10px",
    border: "none",
    background: "#22c55e", // green like screenshot
    color: "#fff",
    fontWeight: "600",
    cursor: "pointer",
  },

  counter: {
    fontWeight: "600",
    color: "#0f172a",
  },

  empty: {
    textAlign: "center",
    color: "#94a3b8",
  },

  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "28px 20px",
    color: "#6b7280",
    background: "#f9fafb",
    borderRadius: "10px",
    border: "1px dashed #d1d5db",
    marginTop: "12px",
  },

  emptyIcon: {
    fontSize: "30px",
    marginBottom: "12px",
    opacity: 0.55,
  },

  emptyText: {
    fontSize: "14.5px",
    fontStyle: "italic",
    margin: 0,
    color: "#6b7280",
  },
};

/* ------------------------------- HOVER EFFECTS ------------------------------ */
if (typeof document !== "undefined") {
  const styleTag = document.createElement("style");
  styleTag.id = "history-tab-enhanced-styles";
  styleTag.innerHTML = `
    [style*="f1f5f9"]:hover,
    [style*="conditionChip"]:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 14px rgba(100, 116, 139, 0.12) !important;
      background: #e2e8f0 !important;
    }
    [style*="fefce8"]:hover,
    [style*="allergyChip"]:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 14px rgba(234, 179, 8, 0.14) !important;
      background: #fef9c3 !important;
    }
    .empty-state:hover {
      background: #f3f4f6 !important;
      border-color: #9ca3af !important;
    }
  `;
  if (!document.getElementById(styleTag.id)) {
    document.head.appendChild(styleTag);
  }
}

export default HistoryTab;

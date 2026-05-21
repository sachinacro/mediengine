// // src/pages/Patients/TabContent/FollowUpsTab.jsx

// import React from "react";
// import { FaCalendarAlt, FaClock, FaStickyNote, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

// const FollowUpsTab = ({ followUps = [] }) => {
//   // Normalize: API se "followUps" aa raha hai, fallback empty array
//   const items = Array.isArray(followUps) ? followUps : [];

//   if (items.length === 0) {
//     return <EmptyState />;
//   }

//   return (
//     <div style={styles.container}>
//       <div style={styles.header}>
//         <FaCalendarAlt style={styles.headerIcon} />
//         <h3 style={styles.title}>Follow-up Schedule</h3>
//         <span style={styles.countBadge}>{items.length} upcoming</span>
//       </div>

//       <div style={styles.list}>
//         {items.map((fu, index) => (
//           <div
//             key={index}
//             style={styles.card}
//             className="followup-item"
//           >
//             <div style={styles.dateSection}>
//               <div style={styles.dateBox}>
//                 <FaCalendarAlt style={styles.calIcon} />
//                 <div>
//                   <div style={styles.date}>{fu.date}</div>
//                   {fu.time && <div style={styles.time}><FaClock /> {fu.time}</div>}
//                 </div>
//               </div>

//               <div style={{
//                 ...styles.statusBadge,
//                 background: fu.status === "Completed" ? "#dcfce7" : "#fef3c7",
//                 color: fu.status === "Completed" ? "#166534" : "#92400e",
//               }}>
//                 {fu.status === "Completed" ? <FaCheckCircle /> : <FaExclamationCircle />}
//                 <span style={styles.statusText}>{fu.status || "Pending"}</span>
//               </div>
//             </div>

//             {fu.notes && (
//               <div style={styles.notes}>
//                 <FaStickyNote style={styles.noteIcon} />
//                 <p style={styles.noteText}>{fu.notes}</p>
//               </div>
//             )}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// const EmptyState = () => (
//   <div style={styles.empty}>
//     <div style={styles.emptyIcon}>
//       <FaCalendarAlt />
//     </div>
//     <p style={styles.emptyText}>No follow-ups scheduled yet.</p>
//     <p style={styles.emptySubtext}>Doctor will advise next visit date during consultation.</p>
//   </div>
// );

// const styles = {
//   container: {
//     background: "#ffffff",
//     borderRadius: "20px",
//     padding: "28px",
//     boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
//     border: "1px solid #e2e8f0",
//   },
//   header: {
//     display: "flex",
//     alignItems: "center",
//     gap: "14px",
//     marginBottom: "24px",
//     paddingBottom: "14px",
//     borderBottom: "3px solid #f1f5f9",
//   },
//   headerIcon: {
//     fontSize: "26px",
//     color: "#2563eb",
//   },
//   title: {
//     fontSize: "22px",
//     fontWeight: "800",
//     color: "#1e293b",
//     margin: 0,
//   },
//   countBadge: {
//     marginLeft: "auto",
//     background: "linear-gradient(135deg, #dbeafe, #bfdbfe)",
//     color: "#1e40af",
//     fontSize: "13px",
//     fontWeight: "700",
//     padding: "6px 14px",
//     borderRadius: "30px",
//     boxShadow: "0 2px 8px rgba(59,130,246,0.2)",
//   },
//   list: {
//     display: "flex",
//     flexDirection: "column",
//     gap: "18px",
//   },
//   card: {
//     background: "linear-gradient(145deg, #f8fafc, #ffffff)",
//     borderRadius: "18px",
//     padding: "20px",
//     border: "2px solid #e2e8f0",
//     boxShadow: "0 6px 16px rgba(0,0,0,0.06)",
//     transition: "all 0.3s ease",
//     position: "relative",
//     overflow: "hidden",
//   },
//   dateSection: {
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     flexWrap: "wrap",
//     gap: "16px",
//   },
//   dateBox: {
//     display: "flex",
//     alignItems: "center",
//     gap: "14px",
//   },
//   calIcon: {
//     fontSize: "28px",
//     color: "#2563eb",
//     background: "#eff6ff",
//     padding: "10px",
//     borderRadius: "14px",
//   },
//   date: {
//     fontSize: "18px",
//     fontWeight: "700",
//     color: "#1e293b",
//   },
//   time: {
//     fontSize: "14px",
//     color: "#64748b",
//     marginTop: "4px",
//     display: "flex",
//     alignItems: "center",
//     gap: "6px",
//   },
//   statusBadge: {
//     display: "flex",
//     alignItems: "center",
//     gap: "8px",
//     padding: "8px 16px",
//     borderRadius: "30px",
//     fontSize: "13.5px",
//     fontWeight: "600",
//     minWidth: "110px",
//     justifyContent: "center",
//   },
//   statusText: {
//     marginTop: "1px",
//   },
//   notes: {
//     marginTop: "16px",
//     display: "flex",
//     gap: "10px",
//     background: "#fefce8",
//     padding: "12px 16px",
//     borderRadius: "12px",
//     borderLeft: "4px solid #facc15",
//   },
//   noteIcon: {
//     color: "#d97706",
//     fontSize: "18px",
//     marginTop: "2px",
//   },
//   noteText: {
//     margin: 0,
//     fontSize: "14.5px",
//     color: "#92400e",
//     lineHeight: "1.6",
//     fontStyle: "normal",
//   },
//   empty: {
//     textAlign: "center",
//     padding: "60px 20px",
//     background: "#f8fafc",
//     borderRadius: "16px",
//     border: "2px dashed #cbd5e1",
//   },
//   emptyIcon: {
//     fontSize: "48px",
//     color: "#94a3b8",
//     marginBottom: "16px",
//     opacity: 0.6,
//   },
//   emptyText: {
//     fontSize: "17px",
//     fontWeight: "600",
//     color: "#64748b",
//     margin: "0 0 8px",
//   },
//   emptySubtext: {
//     fontSize: "14px",
//     color: "#94a3b8",
//     margin: 0,
//     fontStyle: "italic",
//   },
// };

// // Beautiful Hover Effects
// if (typeof document !== "undefined") {
//   const styleId = "followups-tab-modern";
//   if (!document.getElementById(styleId)) {
//     const style = document.createElement("style");
//     style.id = styleId;
//     style.innerHTML = `
//       @keyframes float {
//         0%, 100% { transform: translateY(0); }
//         50% { transform: translateY(-6px); }
//       }
//       .followup-item:hover {
//         transform: translateY(-6px) !important;
//         box-shadow: 0 20px 40px rgba(37, 99, 235, 0.15) !important;
//         border-color: #93c5fd !important;
//       }
//       .followup-item:hover .dateBox {
//         transform: scale(1.02);
//       }
//       .statusBadge {
//         transition: all 0.3s ease;
//       }
//       .followup-item:hover .statusBadge {
//         transform: scale(1.05);
//       }
//       .empty:hover {
//         background: #f1f5f9 !important;
//         border-color: #94a3b8 !important;
//       }
//     `;
//     document.head.appendChild(style);
//   }
// }

// export default FollowUpsTab;















// src/pages/Patients/TabContent/FollowUpsTab.jsx

import React, { useEffect } from "react";
import { FaCalendarAlt, FaClock, FaStickyNote, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

const FollowUpsTab = ({ followUps = [] }) => {
  const items = Array.isArray(followUps) ? followUps : [];

  // Inject internal CSS only once
  useEffect(() => {
    const styleId = "followups-tab-internal-css";
    if (document.getElementById(styleId)) return;

    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      .followups-container {
        background: #ffffff;
        border-radius: 24px;
        padding: 28px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.08);
        border: 1px solid #e2e8f0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }
      .followups-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 28px;
        padding-bottom: 16px;
        border-bottom: 2px solid #f1f5f9;
      }
      .followups-title-section {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .followups-icon {
        padding: 12px;
        background: #dbeafe;
        border-radius: 20px;
        color: #2563eb;
        font-size: 28px;
      }
      .followups-title {
        font-size: 24px;
        font-weight: 800;
        color: #1e293b;
        margin: 0;
      }
      .followups-subtitle {
        font-size: 14px;
        color: #64748b;
        margin: 4px 0 0;
      }
      .followups-badge {
        background: linear-gradient(135deg, #dbeafe, #bfdbfe);
        color: #1e40af;
        font-weight: 700;
        font-size: 13px;
        padding: 8px 18px;
        border-radius: 30px;
        box-shadow: 0 2px 8px rgba(59,130,246,0.2);
        border: 1px solid #93c5fd;
      }
      .followups-list {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      .followup-card {
        background: linear-gradient(145deg, #f8fafc, #ffffff);
        border-radius: 20px;
        padding: 24px;
        border: 2px solid #e2e8f0;
        box-shadow: 0 6px 20px rgba(0,0,0,0.06);
        transition: all 0.35s ease;
        position: relative;
        overflow: hidden;
      }
      .followup-card:hover {
        transform: translateY(-8px);
        box-shadow: 0 24px 48px rgba(37, 99, 235, 0.18);
        border-color: #93c5fd;
      }
      .followup-date-section {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        flex-wrap: wrap;
        gap: 16px;
      }
      .followup-date-box {
        display: flex;
        align-items: center;
        gap: 16px;
      }
      .followup-cal-icon {
        font-size: 30px;
        color: #2563eb;
        background: #eff6ff;
        padding: 12px;
        border-radius: 18px;
        transition: all 0.3s ease;
      }
      .followup-card:hover .followup-cal-icon {
        background: #2563eb;
        color: white;
      }
      .followup-date {
        font-size: 19px;
        font-weight: 700;
        color: #1e293b;
      }
      .followup-time {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        color: #64748b;
        margin-top: 6px;
      }
      .followup-status {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 18px;
        border-radius: 30px;
        font-weight: 600;
        font-size: 14px;
        min-width: 120px;
        justify-content: center;
        transition: transform 0.3s ease;
      }
      .followup-card:hover .followup-status {
        transform: scale(1.08);
      }
      .status-completed {
        background: #dcfce7;
        color: #166534;
        border: 1px solid #86efac;
      }
      .status-pending {
        background: #fef3c7;
        color: #92400e;
        border: 1px solid #fcd34d;
      }
      .followup-notes {
        margin-top: 20px;
        background: #fefce8;
        padding: 14px 18px;
        border-radius: 14px;
        border-left: 5px solid #facc15;
        display: flex;
        gap: 12px;
      }
      .followup-note-icon {
        color: #d97706;
        font-size: 20px;
        margin-top: 2px;
      }
      .followup-note-text {
        margin: 0;
        font-size: 14.5px;
        color: #92400e;
        line-height: 1.6;
      }
      .empty-state {
        text-align: center;
        padding: 80px 20px;
        background: linear-gradient(to bottom, #f8fafc, #ffffff);
        border-radius: 24px;
        border: 2px dashed #cbd5e1;
      }
      .empty-icon {
        font-size: 64px;
        color: #94a3b8;
        margin-bottom: 20px;
        opacity: 0.7;
      }
      .empty-title {
        font-size: 20px;
        font-weight: 700;
        color: #475569;
        margin: 0 0 10px;
      }
      .empty-text {
        font-size: 15px;
        color: #64748b;
        max-width: 420px;
        margin: 0 auto;
        line-height: 1.6;
      }
      @media (max-width: 640px) {
        .followups-container { padding: 20px; }
        .followups-header { flex-direction: column; align-items: flex-start; gap: 12px; }
        .followups-badge { margin-left: 0; }
        .followup-date-section { flex-direction: column; }
      }
    `;
    document.head.appendChild(style);
  }, []);

  if (items.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="followups-container">
      <div className="followups-header">
        <div className="followups-title-section">
          <FaCalendarAlt className="followups-icon" />
          <div>
            <h3 className="followups-title">Follow-up Schedule</h3>
            <p className="followups-subtitle">Your upcoming appointments</p>
          </div>
        </div>
        <span className="followups-badge">{items.length} upcoming</span>
      </div>

      <div className="followups-list">
        {items.map((fu, index) => (
          <div key={index} className="followup-card">
            <div className="followup-date-section">
              <div className="followup-date-box">
                <FaCalendarAlt className="followup-cal-icon" />
                <div>
                  <div className="followup-date">{fu.date}</div>
                  {fu.time && (
                    <div className="followup-time">
                      <FaClock />
                      <span>{fu.time}</span>
                    </div>
                  )}
                </div>
              </div>

              <div
                className={`followup-status ${
                  fu.status === "Completed" ? "status-completed" : "status-pending"
                }`}
              >
                {fu.status === "Completed" ? <FaCheckCircle /> : <FaExclamationCircle />}
                <span>{fu.status || "Pending"}</span>
              </div>
            </div>

            {fu.notes && (
              <div className="followup-notes">
                <FaStickyNote className="followup-note-icon" />
                <p className="followup-note-text">{fu.notes}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const EmptyState = () => (
  <div className="empty-state">
    <div className="empty-icon">
      <FaCalendarAlt />
    </div>
    <h4 className="empty-title">No follow-ups scheduled yet</h4>
    <p className="empty-text">
      Your doctor will schedule the next visit during or after your consultation.
    </p>
  </div>
);

export default FollowUpsTab;
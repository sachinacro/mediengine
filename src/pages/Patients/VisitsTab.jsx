// src/pages/Patients/TabContent/VisitsTab.jsx
import React from "react";
import { FaCalendar, FaUserMd, FaPills, FaComment, FaClipboardList } from "react-icons/fa";

const VisitsTab = ({ prescriptions = [] }) => {
  if (!prescriptions.length) {
    return <EmptyState message="No visits recorded." />;
  }

  return (
    <div style={styles.container}>
      {prescriptions.map((visit, idx) => (
        <div key={visit.id} style={styles.visitCard}>
          <div style={styles.visitHeader}>
            <div style={styles.dateDoctor}>
              <div style={styles.dateRow}>
                <FaCalendar style={styles.icon} />
                <span>{visit.date}</span>
              </div>
              <div style={styles.doctorRow}>
                <FaUserMd style={styles.icon} />
                <span>{visit.doctor}</span>
              </div>
            </div>
            <span
              style={{
                ...styles.statusBadge,
                background: visit.status === "approved" ? "#dcfce7" : "#fef3c7",
                color: visit.status === "approved" ? "#166534" : "#92400e",
              }}
            >
              {visit.status?.toUpperCase()}
            </span>
          </div>

          {/* Chief Complaints & HPI */}
          {(visit.chiefComplaints || visit.hpi) && (
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                <FaClipboardList style={styles.sectionIcon} /> Complaints & History
              </h4>
              {visit.chiefComplaints && <p style={styles.text}><strong>Complaint:</strong> {visit.chiefComplaints}</p>}
              {visit.hpi && <p style={styles.text}><strong>HPI:</strong> {visit.hpi}</p>}
            </div>
          )}

          {/* Medicines */}
          {visit.medicines?.length > 0 && (
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                <FaPills style={styles.sectionIcon} /> Medicines Prescribed
              </h4>
              <div style={styles.medicinesGrid}>
                {visit.medicines.map((med, i) => (
                  <div key={i} style={styles.medCard}>
                    <div style={styles.medName}>{med.name}</div>
                    <div style={styles.medDose}>{med.dosage} • {med.frequency}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Diagnosis & Treatment */}
          {(visit.provisionalDiagnosis || visit.treatmentPlan) && (
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                <FaClipboardList style={styles.sectionIcon} /> Diagnosis & Plan
              </h4>
              {visit.provisionalDiagnosis && <p style={styles.text}><strong>Diagnosis:</strong> {visit.provisionalDiagnosis}</p>}
              {visit.treatmentPlan && <p style={styles.text}><strong>Plan:</strong> {visit.treatmentPlan}</p>}
            </div>
          )}

          {/* Doctor Comments */}
          {visit.doctorComments && (
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>
                <FaComment style={styles.sectionIcon} /> Doctor's Note
              </h4>
              <p style={styles.comment}>{visit.doctorComments}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const EmptyState = ({ message }) => (
  <div style={styles.empty}>
    <p style={styles.emptyText}>{message}</p>
  </div>
);

const styles = {
  container: { display: "flex", flexDirection: "column", gap: "20px" },
  visitCard: {
    background: "#fff",
    borderRadius: "16px",
    padding: "20px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
  },
  visitHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
    flexWrap: "wrap",
    gap: "12px",
  },
  dateDoctor: { display: "flex", gap: "16px", flexWrap: "wrap" },
  dateRow: { display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, color: "#1e293b" },
  doctorRow: { display: "flex", alignItems: "center", gap: "8px", color: "#475569" },
  icon: { color: "#2563eb", fontSize: "16px" },
  statusBadge: {
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
  },
  section: { marginTop: "16px" },
  sectionTitle: {
    fontSize: "15px",
    fontWeight: 700,
    color: "#186476",
    margin: "0 0 8px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  sectionIcon: { color: "#2563eb", fontSize: "16px" },
  text: { margin: "4px 0", fontSize: "14px", color: "#475569" },
  medicinesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "12px" },
  medCard: {
    background: "#f8fafc",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
  },
  medName: { fontWeight: 600, color: "#1e293b" },
  medDose: { fontSize: "13px", color: "#64748b" },
  comment: {
    background: "#f1f5f9",
    padding: "12px",
    borderRadius: "10px",
    fontStyle: "italic",
    color: "#475569",
    borderLeft: "4px solid #2563eb",
  },
  empty: { textAlign: "center", padding: "40px", color: "#94a3b8" },
  emptyText: { fontSize: "15px", fontStyle: "italic" },
};

export default VisitsTab;
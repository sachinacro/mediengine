import React, { useState } from "react";
import {
  FaCalendar,
  FaUserMd,
  FaPills,
  FaComment,
  FaClipboardList,
} from "react-icons/fa";

const VisitsTab = ({ visits = [], history = [], patient }) => {
  // const medicineRows = history
  //   .slice()
  //   .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  //   .flatMap((h) => {
  //     const date = new Date(h.createdAt).toLocaleDateString("en-IN");

  //     return (h.customizedMedicines || []).map((m) => ({
  //       date,
  //       medicineName: m.medicineName,
  //       dosage: m.dosage,
  //       frequency: m.frequency,
  //       duration: m.duration,
  //       route: m.route,
  //       remark: m.remark,
  //     }));
  //   });

  // console.log("Medicine Table Rows:", medicineRows);

  // 🔥 latest history entry (updated > created)
  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
  );

  const [currentIndex, setCurrentIndex] = useState(
    sortedHistory.length - 1, // start with latest
  );

  const currentHistory = sortedHistory[currentIndex];
  console.log("currentHistory", currentHistory);
  const currentMedicines = currentHistory?.customizedMedicines || [];

  const currentDate = new Date(currentHistory?.createdAt).toLocaleString(
    "en-IN",
  );

  const latestHistory = sortedHistory[0];
  console.log("latestHistory", latestHistory);
  const formatVisitDate = (dateStr) => {
    if (!dateStr) return "--";

    // Expected format: DD/MM/YYYY
    const [day, month, year] = dateStr.split("/");

    if (!day || !month || !year) return "--";

    const dateObj = new Date(year, month - 1, day);

    return dateObj.toLocaleDateString("en-IN");
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < sortedHistory.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  // const mergedVisits = visits.map((visit) => ({
  //   ...visit,
  //   doctor: "Dr.",
  //   chiefComplaints: patient?.prescriptions?.[0]?.chiefComplaints,
  //   hpi: patient?.prescriptions?.[0]?.hpi,
  //   provisionalDiagnosis: patient?.prescriptions?.[0]?.provisionalDiagnosis,
  //   finalDiagnosis: patient?.prescriptions?.[0]?.finalDiagnosis,
  //   treatmentPlan: patient?.prescriptions?.[0]?.treatmentPlan,
  //   medicines:
  //     patient?.prescriptions?.[0]?.medicines ||
  //     patient?.prescriptions?.[0]?.customizedMedicines,
  //   doctorComments: patient?.prescriptions?.[0]?.doctorComments,
  // }));
  const mergedVisits = visits.map((visit) => ({
    ...visit,
    doctor: "Dr.",
    chiefComplaints: latestHistory?.chiefComplaints,
    hpi: latestHistory?.hpi,
    provisionalDiagnosis: latestHistory?.provisionalDiagnosis,
    finalDiagnosis: latestHistory?.finalDiagnosis,
    treatmentPlan: latestHistory?.treatmentPlan,
    medicines: latestHistory?.customizedMedicines || [], // ✅ HERE
    doctorComments: latestHistory?.doctorComments,
  }));
  console.log("mergedVisits", mergedVisits);

  if (!mergedVisits.length) return <EmptyState message="No visits recorded." />;

  return (
    <div>
      <h3 style={{ marginBottom: 16, color: "#186476" }}>
        Medicine History (Date-wise)
      </h3>

      {currentMedicines.length > 0 ? (
        <div style={{ overflowX: "auto" }}>
          <div style={styles.navBar}>
            <button
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              style={{
                ...styles.navBtn,
                opacity: currentIndex === 0 ? 0.4 : 1,
              }}
            >
              ← Previous
            </button>

            <div style={styles.dateLabel}>
              {currentIndex + 1} / {sortedHistory.length}
              <br />
              <span style={{ fontSize: 14, color: "#555" }}>{currentDate}</span>
            </div>

            <button
              onClick={handleNext}
              disabled={currentIndex === sortedHistory.length - 1}
              style={{
                ...styles.navBtn,
                opacity: currentIndex === sortedHistory.length - 1 ? 0.4 : 1,
              }}
            >
              Next →
            </button>
          </div>

          {/* 🧠 Final Diagnosis */}
          {/* 🧠 Final Diagnosis */}
          {currentHistory?.finalDiagnosis && (
            <div
              style={{
                marginBottom: 12,
                padding: "14px 18px",
                background: "#f0f9ff",
                borderLeft: "5px solid #186476",
                borderRadius: 8,
              }}
            >
              <strong style={{ color: "#186476" }}>Final Diagnosis:</strong>
              <div
                style={{
                  marginTop: 6,
                  whiteSpace: "pre-line",
                  color: "#334155",
                }}
              >
                {currentHistory.finalDiagnosis}
              </div>
            </div>
          )}

          {/* 🧠 Provisional Diagnosis */}
          {currentHistory?.provisionalDiagnosis && (
            <div
              style={{
                marginBottom: 16,
                padding: "14px 18px",
                background: "#fff7ed",
                borderLeft: "5px solid #f59e0b",
                borderRadius: 8,
              }}
            >
              <strong style={{ color: "#b45309" }}>
                Provisional Diagnosis:
              </strong>
              <div
                style={{
                  marginTop: 6,
                  whiteSpace: "pre-line",
                  color: "#334155",
                }}
              >
                {currentHistory.provisionalDiagnosis}
              </div>
            </div>
          )}

          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Generic Name</th>
                <th style={styles.th}>Brand Name</th>
                <th style={styles.th}>Formulation</th>
                <th style={styles.th}>Route</th>
                <th style={styles.th}>Dosage</th>
                <th style={styles.th}>Frequency</th>
                <th style={styles.th}>Timing</th>
                <th style={styles.th}>Duration</th>
                <th style={styles.th}>Instructions</th>
              </tr>
            </thead>

            <tbody>
              {currentMedicines.map((m, idx) => (
                <tr key={idx}>
                  <td style={styles.td}>{idx + 1}</td>
                  <td style={styles.td}>{m.medicineName}</td>
                  <td style={styles.td}>{m.brandName}</td>
                  <td style={styles.td}>{m.form}</td>
                  <td style={styles.td}>{m.route}</td>
                  <td style={styles.td}>{m.dosage}</td>
                  <td style={styles.td}>{m.frequency}</td>
                  <td style={styles.td}>{m.remark || "-"}</td>
                  <td style={styles.td}>{m.duration}</td>
                  <td style={styles.td}>{m.instructions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState message="No medicines found" />
      )}
    </div>
  );
};

const EmptyState = ({ message }) => <div style={styles.empty}>{message}</div>;

const styles = {
  navBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  navBtn: {
    padding: "10px 20px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    background: "#22c55e",
    color: "#fff",
    fontWeight: 600,
  },

  dateLabel: {
    textAlign: "center",
    fontWeight: 600,
  },

  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "#fff",
  },

  th: {
    background: "#186476",
    color: "#fff",
    padding: "10px",
    textAlign: "left",
    fontSize: "14px",
  },

  td: {
    padding: "10px",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "14px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "20px",
  },

  card: {
    background: "#f8fafc",
    borderRadius: "16px",
    padding: "18px",
    minHeight: "160px",
    boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
    cursor: "pointer",
  },

  summary: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  date: { fontWeight: 600, color: "#2563eb", display: "flex", gap: "8px" },

  diagnosis: {
    fontSize: "15px",
    fontWeight: 700,
    color: "#0f172a",
    background: "#e0f2fe",
    padding: "10px",
    borderRadius: "10px",
  },

  section: { marginBottom: "8px", fontSize: "14px", color: "#334155" },

  empty: { padding: "40px", textAlign: "center", color: "#94a3b8" },
};

export default VisitsTab;

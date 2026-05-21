import { FaUserCircle } from "react-icons/fa";

const PatientGrid = ({ patients = [], selectedPatient, onSelectPatient }) => {
  return (
    <div style={styles.grid}>
      {patients.length === 0 ? (
        <p style={{ textAlign: "center", color: "#6b7280" }}>No patients found</p>
      ) : (
        patients.map((patient) => (
          <div
            key={patient.UHID || patient._id}
            style={{
              ...styles.patientCard,
              border:
                selectedPatient?.UHID === patient.UHID
                  ? "2px solid #2563eb"
                  : "1px solid #e5e7eb",
            }}
            onClick={() => onSelectPatient(patient)}
          >
            <FaUserCircle size={50} style={{ color: "#2563eb" }} />
            <h3 style={styles.patientName}>{patient.name || "Unknown"}</h3>
            <p style={styles.patientInfo}>UHID: {patient.UHID || "N/A"}</p>
            <p style={styles.patientInfo}>
              Age {patient.age || "-"}, {patient.gender || "-"}
            </p>
            <p style={styles.patientInfo}>{patient.phone || "No phone"}</p>

            <div style={styles.badges}>
              {(patient.history || []).map((c, i) => (
                <span
                  key={`h-${i}`}
                  style={{ ...styles.badge, background: "#f87171" }}
                >
                  {c}
                </span>
              ))}
              {(patient.allergies || []).map((a, i) => (
                <span
                  key={`a-${i}`}
                  style={{ ...styles.badge, background: "#fcd34d" }}
                >
                  {a}
                </span>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "16px",
  },
  patientCard: {
    background: "#fff",
    padding: "20px",
    borderRadius: "15px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
    cursor: "pointer",
    textAlign: "center",
  },
  patientName: {
    fontSize: "16px",
    fontWeight: "bold",
    margin: "10px 0 4px",
  },
  patientInfo: { fontSize: "13px", color: "#4b5563", margin: "2px 0" },
  badges: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px",
    justifyContent: "center",
    marginTop: "10px",
  },
  badge: { padding: "2px 8px", borderRadius: "6px", fontSize: "11px", color: "#fff" },
};

export default PatientGrid;

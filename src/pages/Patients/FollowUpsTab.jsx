// src/pages/Patients/TabContent/FollowUpsTab.jsx
import React, { useState } from "react";
import {
  FaCalendarCheck,
  FaClock,
  FaTrash,
  FaCheckCircle,
  FaPlus,
  FaStickyNote,
} from "react-icons/fa";

const FollowUpsTab = ({
  patient = {},
  patients = [],
  setPatients,
  setSelectedPatient,
  showNotification,
  isLoading,
  setIsLoading,
}) => {
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [newNote, setNewNote] = useState("");

  const followups = Array.isArray(patient.followups) ? patient.followups : [];

  const handleAdd = () => {
    if (!newDate || !newTime) {
      showNotification("Date and time are required", "error");
      return;
    }

    setIsLoading(true);
    const newFollowUp = {
      date: newDate,
      time: newTime,
      status: "Scheduled",
      note: newNote.trim(),
    };

    const updatedPatient = {
      ...patient,
      followups: [...followups, newFollowUp],
    };

    const updatedPatients = patients.map((p) =>
      p.UHID === patient.UHID ? updatedPatient : p
    );

    setPatients(updatedPatients);
    setSelectedPatient(updatedPatient);

    setNewDate("");
    setNewTime("");
    setNewNote("");
    showNotification("Follow-up scheduled", "success");
    setIsLoading(false);
  };

  const handleStatusToggle = (index) => {
    const updatedFollowups = [...followups];
    updatedFollowups[index].status =
      updatedFollowups[index].status === "Completed" ? "Scheduled" : "Completed";

    const updatedPatient = { ...patient, followups: updatedFollowups };
    const updatedPatients = patients.map((p) =>
      p.UHID === patient.UHID ? updatedPatient : p
    );

    setPatients(updatedPatients);
    setSelectedPatient(updatedPatient);
    showNotification(
      `Follow-up marked as ${updatedFollowups[index].status}`,
      "success"
    );
  };

  const handleDelete = (index) => {
    if (!window.confirm("Delete this follow-up?")) return;

    const updatedFollowups = followups.filter((_, i) => i !== index);
    const updatedPatient = { ...patient, followups: updatedFollowups };

    const updatedPatients = patients.map((p) =>
      p.UHID === patient.UHID ? updatedPatient : p
    );

    setPatients(updatedPatients);
    setSelectedPatient(updatedPatient);
    showNotification("Follow-up deleted", "success");
  };

  const getStatusIcon = (status) =>
    status === "Completed" ? (
      <FaCheckCircle style={{ color: "#16a34a" }} />
    ) : (
      <FaClock style={{ color: "#d97706" }} />
    );

  if (followups.length === 0) {
    return (
      <div style={styles.card}>
        <div style={styles.header}>
          <FaCalendarCheck style={styles.headerIcon} />
          <h3 style={styles.title}>Follow-ups</h3>
        </div>
        <EmptyState />
        <AddFollowUpForm
          newDate={newDate}
          newTime={newTime}
          newNote={newNote}
          setNewDate={setNewDate}
          setNewTime={setNewTime}
          setNewNote={setNewNote}
          handleAdd={handleAdd}
          isLoading={isLoading}
        />
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <FaCalendarCheck style={styles.headerIcon} />
        <h3 style={styles.title}>Follow-ups</h3>
        <span style={styles.countBadge}>{followups.length} scheduled</span>
      </div>

      <AddFollowUpForm
        newDate={newDate}
        newTime={newTime}
        newNote={newNote}
        setNewDate={setNewDate}
        setNewTime={setNewTime}
        setNewNote={setNewNote}
        handleAdd={handleAdd}
        isLoading={isLoading}
      />

      <div style={styles.followupsList}>
        {followups.map((fu, index) => (
          <div key={index} className="followup-card" style={styles.followupCard}>
            <div style={styles.fuInfo}>
              <div style={styles.dateTime}>
                <FaCalendarCheck style={styles.calIcon} />
                <span style={styles.date}>{fu.date}</span>
                <span style={styles.time}>{fu.time}</span>
              </div>
              {fu.note && (
                <div style={styles.noteRow}>
                  <FaStickyNote style={styles.noteIcon} />
                  <p style={styles.note}>{fu.note}</p>
                </div>
              )}
            </div>

            <div style={styles.fuActions}>
              <button
                style={{
                  ...styles.statusBtn,
                  background:
                    fu.status === "Completed"
                      ? "linear-gradient(135deg, #dcfce7, #bbf7d0)"
                      : "linear-gradient(135deg, #fef3c7, #fde68a)",
                  color: fu.status === "Completed" ? "#166534" : "#92400e",
                }}
                onClick={() => handleStatusToggle(index)}
                title="Toggle Status"
              >
                {getStatusIcon(fu.status)}
                <span style={styles.statusText}>{fu.status}</span>
              </button>
              <button
                style={styles.deleteBtn}
                onClick={() => handleDelete(index)}
                title="Delete"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------- ADD FOLLOW-UP FORM -------------------------- */
const AddFollowUpForm = ({
  newDate,
  newTime,
  newNote,
  setNewDate,
  setNewTime,
  setNewNote,
  handleAdd,
  isLoading,
}) => (
  <div style={styles.addForm}>
    <FloatingInput
      icon={<FaCalendarCheck />}
      type="date"
      value={newDate}
      onChange={setNewDate}
      placeholder="Date *"
      required
    />
    <FloatingInput
      icon={<FaClock />}
      type="time"
      value={newTime}
      onChange={setNewTime}
      placeholder="Time *"
      required
    />
    <FloatingInput
      icon={<FaStickyNote />}
      value={newNote}
      onChange={setNewNote}
      placeholder="Note (optional)"
      onEnter={handleAdd}
    />
    <button style={styles.addBtn} onClick={handleAdd} disabled={isLoading}>
      {isLoading ? (
        <span style={styles.spinner}>Scheduling...</span>
      ) : (
        <>
          <FaPlus /> Schedule
        </>
      )}
    </button>
  </div>
);

/* --------------------------- REUSABLE COMPONENTS --------------------------- */
const FloatingInput = ({ icon, value, onChange, placeholder, type = "text", required, onEnter }) => {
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
        onKeyDown={(e) => e.key === "Enter" && onEnter && onEnter()}
        required={required}
      />
      <label
        style={{
          ...styles.floatingLabel,
          top: isFilled ? "-8px" : "50%",
          fontSize: isFilled ? "12px" : "14px",
          color: isFilled ? "#186476" : "#9ca3af",
          left: icon ? "40px" : "16px",
        }}
      >
        {placeholder} {required && <span style={{ color: "#dc2626" }}>*</span>}
      </label>
    </div>
  );
};

const EmptyState = () => (
  <div style={styles.emptyState}>
    <div style={styles.emptyIcon}>
      <FaCalendarCheck />
    </div>
    <p style={styles.emptyText}>No follow-ups scheduled.</p>
  </div>
);

/* ---------------------------------- STYLES (EXACT DEMOGRAPHICS MATCH) --------------------------------- */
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
    color: "#2563eb",
  },

  title: {
    fontSize: "19px",
    fontWeight: "700",
    color: "#1e293b",
    margin: 0,
  },

  countBadge: {
    marginLeft: "auto",
    background: "#dbeafe",
    color: "#1e40af",
    fontSize: "12px",
    fontWeight: "600",
    padding: "4px 10px",
    borderRadius: "20px",
  },

  addForm: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "14px",
    marginBottom: "24px",
    alignItems: "end",
  },

  inputWrapper: {
    position: "relative",
  },

  inputIcon: {
    position: "absolute",
    left: "12px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#64748b",
    fontSize: "16px",
    pointerEvents: "none",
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

  addBtn: {
    background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
    color: "#fff",
    border: "none",
    borderRadius: "12px",
    padding: "14px 20px",
    fontSize: "15px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(37,99,235,0.3)",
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

  followupsList: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },

  followupCard: {
    background: "linear-gradient(145deg, #ffffff, #f8fafc)",
    borderRadius: "14px",
    padding: "18px",
    border: "2px solid #e2e8f0",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    transition: "all 0.3s ease",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: "14px",
  },

  fuInfo: {
    flex: 1,
    minWidth: "220px",
  },

  dateTime: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "15.5px",
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: "8px",
  },

  calIcon: {
    color: "#2563eb",
    fontSize: "18px",
  },

  date: {
    minWidth: "10px",
  },

  time: {
    color: "#64748b",
    fontWeight: "500",
  },

  noteRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "8px",
    marginTop: "6px",
  },

  noteIcon: {
    color: "#64748b",
    fontSize: "15px",
    marginTop: "2px",
  },

  note: {
    margin: 0,
    fontSize: "14px",
    color: "#475569",
    lineHeight: "1.5",
    fontStyle: "italic",
  },

  fuActions: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },

  statusBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 14px",
    borderRadius: "20px",
    border: "none",
    fontSize: "13.5px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
  },

  statusText: {
    whiteSpace: "nowrap",
  },

  deleteBtn: {
    background: "linear-gradient(135deg, #fee2e2, #fecaca)",
    color: "#991b1b",
    border: "none",
    width: "40px",
    height: "40px",
    borderRadius: "12px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    transition: "all 0.2s",
    boxShadow: "0 3px 8px rgba(254,226,226,0.4)",
  },

  emptyState: {
    textAlign: "center",
    padding: "50px 20px",
    background: "#f8fafc",
    borderRadius: "12px",
    border: "2px dashed #cbd5e1",
    color: "#94a3b8",
    margin: "20px 0 24px",
  },

  emptyIcon: {
    fontSize: "38px",
    marginBottom: "14px",
    opacity: 0.7,
  },

  emptyText: {
    fontSize: "15.5px",
    fontStyle: "italic",
    margin: 0,
  },
};

/* ------------------------------- HOVER & ANIMATIONS (SAME AS DEMOGRAPHICS) ------------------------------ */
if (typeof document !== "undefined") {
  const styleId = "followups-tab-demographics";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
      
      .followup-card:hover {
        transform: translateY(-6px) !important;
        box-shadow: 0 16px 32px rgba(0,0,0,0.12) !important;
        border-color: #93c5fd !important;
      }
      .followup-card:hover button { animation: float 0.6s ease-in-out; }
      
      .statusBtn:hover { transform: scale(1.05); }
      .deleteBtn:hover { background: linear-gradient(135deg, #fecaca, #fca5a5) !important; transform: scale(1.1); }
      .addBtn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(37,99,235,0.5) !important; }

      input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.2); }
      input:focus + label, input:not(:placeholder-shown) + label {
        top: -8px !important; font-size: 12px !important; color: #186476 !important;
      }

      @media (max-width: 480px) {
        .fuActions { flex-direction: column; align-items: flex-end; gap: 8px; }
        .statusBtn { width: 100%; justify-content: center; }
      }
    `;
    document.head.appendChild(style);
  }
}

export default FollowUpsTab;
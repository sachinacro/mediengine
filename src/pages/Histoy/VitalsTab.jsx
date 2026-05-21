import React, { useState } from "react";
import {
  FaHeartbeat,
  FaWeight,
  FaRuler,
  FaThermometerHalf,
  FaLungs,
  FaTint,
  FaCalendar,
  FaStethoscope,
} from "react-icons/fa";

const styles = {
  dateHeader: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#186476",
    marginBottom: "12px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "20px",
  },
  vitalCard: {
    background: "rgba(255, 255, 255, 0.85)",
    backdropFilter: "blur(12px)",
    padding: "24px 16px",
    borderRadius: "18px",
    textAlign: "center",
    border: "2.5px solid transparent",
    boxShadow: "0 8px 25px rgba(0, 0, 0, 0.08)",
    transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  iconCircle: {
    width: "60px",
    height: "60px",
    margin: "0 auto 14px",
    borderRadius: "50%",
    background: "rgba(255, 255, 255, 0.9)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "inset 0 2px 8px rgba(0,0,0,0.1), 0 4px 12px rgba(0,0,0,0.08)",
    transition: "all 0.3s ease",
  },
  vitalIcon: { fontSize: "28px", transition: "all 0.3s ease" },
  label: {
    fontSize: "12.5px",
    color: "#64748b",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "1px",
    marginBottom: "6px",
  },
  value: { fontSize: "19px", fontWeight: "800", letterSpacing: "-0.5px" },
  emptyState: {
    textAlign: "center",
    padding: "60px 20px",
    background: "rgba(248, 250, 252, 0.7)",
    borderRadius: "18px",
    border: "2px dashed #cbd5e1",
  },
  emptyIcon: {
    fontSize: "48px",
    marginBottom: "16px",
    opacity: 0.5,
    color: "#94a3b8",
  },
  emptyMessage: { fontSize: "16px", color: "#64748b", fontWeight: "500" },
  examCard: {
    gridColumn: "1 / -1", // makes it FULL WIDTH
    background: "#f8fafc",
    borderRadius: "18px",
    padding: "20px",
    border: "2px solid #0ea5e9",
    display: "flex",
    gap: "16px",
    alignItems: "flex-start",
  },

  examIconWrap: {
    width: "52px",
    height: "52px",
    borderRadius: "12px",
    background: "#0ea5e9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    fontSize: "22px",
  },

  examContent: {
    flex: 1,
  },

  examTitle: {
    fontSize: "13px",
    fontWeight: "800",
    color: "#0284c7",
    textTransform: "uppercase",
    marginBottom: "4px",
  },

  examText: {
    fontSize: "16px",
    lineHeight: "1.6",
    fontWeight: "500",
    color: "#0f172a",
    whiteSpace: "pre-line",
  },
};

const VitalsTab = ({ vitalsHistory = [], patient = [] }) => {
  console.log("patient", patient);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Always sort by date: latest first
  const sortedVitals = [...vitalsHistory].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  const handlePrev = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const handleNext = () =>
    setCurrentIndex((i) => Math.min(sortedVitals.length - 1, i + 1));

  const getStatusColor = (label, value) => {
    if (!value || value === "—") return "#64748b";
    const num = parseFloat(value);

    switch (label) {
      case "BP": {
        const [s, d] = value.split("/").map(parseFloat);
        if (s > 140 || d > 90) return "#ef4444";
        if (s < 90 || d < 60) return "#f97316";
        return "#22c55e";
      }
      case "Pulse":
        if (num > 100 || num < 60) return "#f97316";
        return "#22c55e";
      case "Temperature":
        if (num > 100.4) return "#ef4444";
        if (num < 97) return "#f97316";
        return "#22c55e";
      case "SpO₂":
        if (num < 95) return "#ef4444";
        return "#22c55e";
      case "Respiration":
        if (num > 20 || num < 12) return "#f97316";
        return "#22c55e";
      case "BMI":
        if (num >= 30) return "#ef4444";
        if (num >= 25 || num < 18.5) return "#f97316";
        return "#22c55e";
      default:
        return "#64748b";
    }
  };

  if (!sortedVitals.length) {
    return (
      <div style={styles.emptyState}>
        <FaHeartbeat style={styles.emptyIcon} />
        <p style={styles.emptyMessage}>
          No vital signs recorded for this visit.
        </p>
      </div>
    );
  }

  const vitals = sortedVitals[currentIndex];

  const items = [
    {
      icon: <FaRuler />,
      label: "Height",
      value: vitals.heightCm ? `${vitals.heightCm} cm` : "—",
    },
    {
      icon: <FaWeight />,
      label: "Weight",
      value: vitals.weightKg ? `${vitals.weightKg} kg` : "—",
    },
    { icon: <FaHeartbeat />, label: "BMI", value: vitals.bmi || "—" },
    { icon: <FaHeartbeat />, label: "BP", value: vitals.bp || "—" },
    {
      icon: <FaHeartbeat />,
      label: "Pulse",
      value: vitals.pulse ? `${vitals.pulse} bpm` : "—",
    },
    {
      icon: <FaThermometerHalf />,
      label: "Temperature",
      value: vitals.temperature ? `${vitals.temperature} °F` : "—",
    },
    {
      icon: <FaLungs />,
      label: "Respiration",
      value: vitals.respiration ? `${vitals.respiration}/min` : "—",
    },
    {
      icon: <FaTint />,
      label: "SpO₂",
      value: vitals.spo2 ? `${vitals.spo2}%` : "—",
    },
    {
      icon: <FaStethoscope />,
      label: "Examination",
      value: patient?.prescriptions?.[0]?.examinationFindings?.trim() || "—",
    },
  ];

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 28,
        }}
      >
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          style={{
            padding: "10px 18px",
            borderRadius: "12px",
            border: "none",
            fontWeight: 700,
            background: currentIndex === 0 ? "#e2e8f0" : "#0ea5e9",
            color: currentIndex === 0 ? "#94a3b8" : "white",
            cursor: currentIndex === 0 ? "not-allowed" : "pointer",
            boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
          }}
        >
          ⬅ Previous
        </button>

        <div style={{ fontWeight: 800, color: "#186476" }}>
          {currentIndex + 1} / {sortedVitals.length}
        </div>

        <button
          onClick={handleNext}
          disabled={currentIndex === sortedVitals.length - 1}
          style={{
            padding: "10px 18px",
            borderRadius: "12px",
            border: "none",
            fontWeight: 700,
            background:
              currentIndex === sortedVitals.length - 1 ? "#e2e8f0" : "#22c55e",
            color:
              currentIndex === sortedVitals.length - 1 ? "#94a3b8" : "white",
            cursor:
              currentIndex === sortedVitals.length - 1
                ? "not-allowed"
                : "pointer",
            boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
          }}
        >
          Next ➡
        </button>
      </div>

      <div style={{ marginBottom: "42px" }}>
        <h4 style={styles.dateHeader}>
          <FaCalendar /> {vitals.date}
        </h4>

        <div style={styles.grid}>
          {items.map((item, i) => {
            const statusColor =
              item.value !== "—"
                ? getStatusColor(item.label, item.value)
                : "#cbd5e1";

            return (
              <div
                key={i}
                style={{
                  ...styles.vitalCard,
                  borderColor: statusColor,
                }}
              >
                <div style={styles.iconCircle}>
                  {React.cloneElement(item.icon, {
                    style: { ...styles.vitalIcon, color: statusColor },
                  })}
                </div>
                <div style={styles.label}>{item.label}</div>
                <div style={{ ...styles.value, color: statusColor }}>
                  {item.value}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default VitalsTab;

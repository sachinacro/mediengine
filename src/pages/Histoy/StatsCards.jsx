// src/components/patients/StatsCards.jsx
import React from "react";

const StatsCards = ({ stats }) => {
  console.log("stats", stats);
  return (
    <div style={styles.statsContainer}>
      <div style={{ ...styles.statCard, ...styles.blueCard }}>
        <h2 style={styles.statValue}>{stats.total}</h2>
        <p style={styles.statLabel}>Total Patients</p>
      </div>

      <div style={{ ...styles.statCard, ...styles.orangeCard }}>
        <h2 style={styles.statValue}>{stats.pendingFollowUps}</h2>
        <p style={styles.statLabel}>Today Follow-ups</p>
      </div>

      <div style={{ ...styles.statCard, ...styles.greenCard }}>
        <h2 style={styles.statValue}>₹{stats.outstanding}</h2>
        <p style={styles.statLabel}>Today Revenue</p>
      </div>
    </div>
  );
};

const styles = {
  statsContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "25px",
  },
  statCard: {
    background: "#fff",
    padding: "20px 30px",
    borderRadius: "15px",
    boxShadow: "0 6px 15px rgba(0,0,0,0.08)",
    textAlign: "center",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
    minWidth: "180px",
    cursor: "default",
  },
  statCardHover: {
    transform: "translateY(-4px)",
    boxShadow: "0 8px 18px rgba(0,0,0,0.1)",
  },
  statValue: {
    fontSize: "28px",
    fontWeight: "700",
    margin: "0",
  },
  statLabel: {
    fontSize: "14px",
    color: "#6b7280",
    marginTop: "4px",
  },
  blueCard: {
    borderBottom: "4px solid #3b82f6",
  },
  orangeCard: {
    borderBottom: "4px solid #f59e0b",
  },
  greenCard: {
    borderBottom: "4px solid #10b981",
  },
};

export default StatsCards;

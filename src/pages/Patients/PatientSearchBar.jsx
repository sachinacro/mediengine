// src/components/patients/PatientSearchBar.jsx
import React from "react";
import { FaSearch } from "react-icons/fa";

const PatientSearchBar = ({ searchTerm, setSearchTerm }) => {
  return (
    <div style={styles.container}>
      <div style={styles.searchGroup}>
        <FaSearch style={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search by name, UHID, phone..."
          style={styles.input}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    marginBottom: "20px",
    padding: "1rem",
    // background: "#fff",
    borderRadius: "1rem",
    // boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  searchGroup: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    width: "100%",
    maxWidth: "500px",
  },
  searchIcon: {
    position: "absolute",
    left: "14px",
    color: "#6b7280",
    fontSize: "16px",
    pointerEvents: "none",
  },
  input: {
    width: "100%",
    padding: "12px 16px 12px 44px",
    borderRadius: "12px",
    border: "2px solid #e2e8f0",
    fontSize: "15px",
    background: "#fff",
    transition: "all 0.2s",
    outline: "none",
  },
};

/* Optional: Focus glow */
if (typeof document !== "undefined") {
  const styleId = "patient-searchbar-focus";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      .searchGroup input:focus {
        border-color: #2563eb !important;
        box-shadow: 0 0 0 3px rgba(37,99,235,0.15);
      }
    `;
    document.head.appendChild(style);
  }
}

export default PatientSearchBar;
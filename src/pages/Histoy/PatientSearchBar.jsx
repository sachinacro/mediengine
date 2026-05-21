// src/components/patients/PatientSearchBar.jsx
import React from "react";
import { FaSearch } from "react-icons/fa";

const PatientSearchBar = ({ searchTerm, setSearchTerm, onSearch }) => {
  return (
    <div style={styles.container}>
      <div style={styles.searchWrapper}>
        <FaSearch style={styles.icon} />
        <input
          type="text"
          placeholder="Search by Name, UHID, or Phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && onSearch?.()}
          style={styles.input}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            style={styles.clearBtn}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: "100%",
    padding: "8px 0",
  },
  searchWrapper: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    width: "100%",
  },
  input: {
    width: "100%",
    padding: "16px 20px 16px 52px",
    fontSize: "1.1rem",
    fontWeight: "500",
    color: "#1e293b",
    background: "#ffffff",
    border: "2px solid #e2e8f0",
    borderRadius: "16px",
    outline: "none",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
    "::placeholder": {
      color: "#94a3b8",
      fontWeight: "400",
    },
  },
  icon: {
    position: "absolute",
    left: "18px",
    fontSize: "1.3rem",
    color: "#64748b",
    pointerEvents: "none",
    zIndex: 2,
  },
  clearBtn: {
    position: "absolute",
    right: "16px",
    background: "transparent",
    border: "none",
    fontSize: "1.6rem",
    fontWeight: "300",
    color: "#94a3b8",
    cursor: "pointer",
    padding: "0",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    transition: "all 0.2s ease",
    zIndex: 2,
  },
};

// Beautiful focus + hover effects (pure CSS-in-JS style)
const focusStyle = `
  input:focus {
    border-color: #186476 !important;
    box-shadow: 0 0 0 4px rgba(24, 100, 118, 0.15) !important;
    transform: translateY(-1px);
  }
  input:hover {
    border-color: #94a3b8;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  }
  button:hover {
    background: rgba(148, 163, 184, 0.15) !important;
    color: #475569 !important;
  }
`;

// Inject styles only once
if (typeof window !== "undefined" && !window.patientSearchBarStyleInjected) {
  const style = document.createElement("style");
  style.textContent = focusStyle.replace(/input|button/g, "[data-search-input], [data-search-input] ~ button");
  document.head.appendChild(style);
  window.patientSearchBarStyleInjected = true;
}

// Add data attribute for CSS targeting
styles.input = { ...styles.input, "data-search-input": "true" };

export default PatientSearchBar;
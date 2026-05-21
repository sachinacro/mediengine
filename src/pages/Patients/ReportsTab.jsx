// src/pages/Patients/TabContent/ReportsTab.jsx
import React from "react";
import {
  FaFilePdf,
  FaFileImage,
  FaFileAlt,
  FaDownload,
  FaTrashAlt,
  FaFileInvoice,
} from "react-icons/fa";

const ReportsTab = ({ patient, showNotification, token }) => {
  const reports = Array.isArray(patient?.reports) ? patient.reports : [];

  // File Icon Chooser
  const getFileIcon = (name) => {
    const ext = name.split(".").pop()?.toLowerCase();
    if (ext === "pdf") return <FaFilePdf style={{ color: "#dc2626" }} />;
    if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext))
      return <FaFileImage style={{ color: "#2563eb" }} />;
    return <FaFileAlt style={{ color: "#6b7280" }} />;
  };

  // Download Handler (placeholder)
  const handleDownload = (reportName) => {
    showNotification?.(`Downloading: ${reportName}`, "info");
    // TODO: Integrate actual download
  };

  // Delete Handler (placeholder – you can re-enable API later)
  const handleDelete = (reportName) => {
    if (!window.confirm(`Delete "${reportName}"?`)) return;
    showNotification?.(`Deleted: ${reportName}`, "success");
    // TODO: Call API to delete
  };

  if (reports.length === 0) {
    return <EmptyState />;
  }

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <FaFileInvoice style={styles.headerIcon} />
        <h3 style={styles.title}>Patient Reports</h3>
        <span style={styles.countBadge}>{reports.length} file{reports.length > 1 ? "s" : ""}</span>
      </div>

      {/* Reports Grid */}
      <div style={styles.reportsGrid}>
        {reports.map((report, index) => (
          <div
            key={index}
            style={styles.reportCard}
            className="report-card"
            title={report}
          >
            <div style={styles.fileIcon}>{getFileIcon(report)}</div>
            <div style={styles.reportName}>{report}</div>

            <div style={styles.actions}>
              <button
                style={styles.downloadBtn}
                onClick={() => handleDownload(report)}
                title="Download"
              >
                <FaDownload />
              </button>
              <button
                style={styles.deleteBtn}
                onClick={() => handleDelete(report)}
                title="Delete"
              >
                <FaTrashAlt />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* --------------------------- EMPTY STATE --------------------------- */
const EmptyState = () => (
  <div style={styles.emptyState}>
    <div style={styles.emptyIcon}>
      <FaFileInvoice />
    </div>
    <p style={styles.emptyText}>No reports uploaded yet.</p>
  </div>
);

/* ---------------------------------- STYLES --------------------------------- */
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
    color: "#dc2626",
  },

  title: {
    fontSize: "19px",
    fontWeight: "700",
    color: "#1e293b",
    margin: 0,
  },

  countBadge: {
    marginLeft: "auto",
    background: "#fee2e2",
    color: "#991b1b",
    fontSize: "12px",
    fontWeight: "600",
    padding: "4px 10px",
    borderRadius: "20px",
  },

  reportsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "16px",
  },

  reportCard: {
    background: "linear-gradient(145deg, #ffffff, #f8fafc)",
    borderRadius: "14px",
    padding: "18px",
    border: "2px solid #e2e8f0",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    transition: "all 0.3s ease",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "10px",
    cursor: "default",
  },

  fileIcon: {
    fontSize: "36px",
    marginBottom: "8px",
  },

  reportName: {
    fontSize: "14px",
    fontWeight: "600",
    color: "#1e293b",
    wordBreak: "break-word",
    maxWidth: "100%",
  },

  actions: {
    display: "flex",
    gap: "10px",
    marginTop: "8px",
  },

  downloadBtn: {
    background: "linear-gradient(135deg, #dbeafe, #bfdbfe)",
    color: "#1e40af",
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
    boxShadow: "0 3px 8px rgba(219,234,254,0.4)",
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
    margin: "20px 0",
  },

  emptyIcon: {
    fontSize: "40px",
    marginBottom: "14px",
    opacity: 0.7,
  },

  emptyText: {
    fontSize: "15.5px",
    fontStyle: "italic",
    margin: 0,
  },
};

/* ------------------------------- HOVER ANIMATIONS ------------------------------ */
if (typeof document !== "undefined") {
  const styleId = "reports-tab-viewonly";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      .report-card:hover {
        transform: translateY(-6px) !important;
        box-shadow: 0 16px 32px rgba(0,0,0,0.12) !important;
        border-color: #93c5fd !important;
      }
      .report-card:hover button {
        animation: float 0.6s ease-in-out;
      }
      .downloadBtn:hover {
        background: linear-gradient(135deg, #bfdbfe, #93c5fd) !important;
        transform: scale(1.1);
      }
      .deleteBtn:hover {
        background: linear-gradient(135deg, #fecaca, #fca5a5) !important;
        transform: scale(1.1);
      }
      .empty-state:hover {
        background: #f1f5f9 !important;
        border-color: #94a3b8 !important;
      }
    `;
    document.head.appendChild(style);
  }
}

export default ReportsTab;
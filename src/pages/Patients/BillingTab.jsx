// src/pages/Patients/TabContent/BillingTab.jsx
import React from "react";
import { FaFileInvoice, FaPrint, FaFileExport, FaRupeeSign, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

/**
 * Billing Tab – Invoices + Outstanding + Export
 */
const BillingTab = ({ patient, showNotification }) => {
  const billing = Array.isArray(patient?.billing) ? patient.billing : [];

  // Outstanding Balance
  const outstanding = billing
    .filter((b) => b.status === "Due")
    .reduce((sum, b) => sum + b.amount, 0);

  // Status Colors
  const statusColors = {
    Paid: "#16a34a",
    Due: "#dc2626",
  };

  const statusIcons = {
    Paid: <FaCheckCircle />,
    Due: <FaExclamationCircle />,
  };

  // Re-print Invoice
  const handleReprint = (invoice) => {
    showNotification?.(`Re-printing invoice #${invoice}`, "info");
    // TODO: Integrate PDF generation
  };

  // Export Ledger (CSV)
  const handleExportLedger = () => {
    const ledgerData = billing.map((b) => ({
      Invoice: b.invoice,
      Date: b.date,
      Amount: `₹${b.amount}`,
      Status: b.status,
    }));

    const csvContent = [
      ["Invoice", "Date", "Amount", "Status"],
      ...ledgerData.map((row) => [row.Invoice, row.Date, row.Amount, row.Status]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${patient.name.replace(/\s+/g, "_")}_Billing_Ledger.csv`;
    link.click();

    showNotification("Billing ledger exported successfully", "success");
  };

  if (billing.length === 0) {
    return <EmptyState />;
  }

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <FaFileInvoice style={styles.headerIcon} />
        <h3 style={styles.title}>Billing & Invoices</h3>
        <span style={styles.countBadge}>{billing.length} invoice{billing.length > 1 ? "s" : ""}</span>
      </div>

      {/* Outstanding Balance */}
      {outstanding > 0 && (
        <div style={styles.outstandingCard}>
          <div style={styles.outstandingHeader}>
            <FaRupeeSign style={styles.rupeeIcon} />
            <span>Outstanding Balance</span>
          </div>
          <div style={styles.outstandingAmount}>₹{outstanding.toLocaleString()}</div>
        </div>
      )}

      {/* Invoices List */}
      <div style={styles.invoicesList}>
        {billing.map((bill, index) => (
          <div
            key={index}
            className="invoice-card"
            style={{
              ...styles.invoiceCard,
              borderColor: statusColors[bill.status],
            }}
          >
            <div style={styles.invoiceInfo}>
              <div style={styles.invoiceHeader}>
                <FaFileInvoice style={styles.invoiceIcon} />
                <span style={styles.invoiceNumber}>Invoice #{bill.invoice}</span>
              </div>
              <div style={styles.invoiceDetails}>
                <span style={styles.date}>{bill.date}</span>
                <span style={{ ...styles.amount, color: statusColors[bill.status] }}>
                  ₹{bill.amount.toLocaleString()}
                </span>
                <span
                  style={{
                    ...styles.statusBadge,
                    background: statusColors[bill.status] + "20",
                    color: statusColors[bill.status],
                  }}
                >
                  {statusIcons[bill.status]} {bill.status}
                </span>
              </div>
            </div>
            <div style={styles.invoiceActions}>
              <button
                style={styles.reprintBtn}
                onClick={() => handleReprint(bill.invoice)}
                title="Reprint Invoice"
              >
                <FaPrint />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Export Ledger */}
      <button style={styles.exportBtn} onClick={handleExportLedger}>
        <FaFileExport /> Export Ledger (CSV)
      </button>
    </div>
  );
};

/* --------------------------- EMPTY STATE --------------------------- */
const EmptyState = () => (
  <div style={styles.emptyState}>
    <div style={styles.emptyIcon}>
      <FaFileInvoice />
    </div>
    <p style={styles.emptyText}>No billing records yet.</p>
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

  outstandingCard: {
    background: "linear-gradient(135deg, #fee2e2, #fecaca)",
    border: "2px solid #fca5a5",
    borderRadius: "14px",
    padding: "18px 22px",
    marginBottom: "24px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    boxShadow: "0 4px 12px rgba(254, 226, 226, 0.4)",
    transition: "all 0.3s ease",
  },

  outstandingHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "15.5px",
    fontWeight: "600",
    color: "#991b1b",
  },

  rupeeIcon: {
    fontSize: "19px",
  },

  outstandingAmount: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#7f1d1d",
    letterSpacing: "0.5px",
  },

  invoicesList: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginBottom: "24px",
  },

  invoiceCard: {
    background: "linear-gradient(145deg, #ffffff, #f8fafc)",
    borderRadius: "14px",
    padding: "18px",
    border: "2px solid #e2e8f0",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
    transition: "all 0.3s ease",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },

  invoiceInfo: {
    flex: 1,
    minWidth: "220px",
  },

  invoiceHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "8px",
  },

  invoiceIcon: {
    color: "#2563eb",
    fontSize: "18px",
  },

  invoiceNumber: {
    fontSize: "15.5px",
    fontWeight: "600",
    color: "#1e293b",
  },

  invoiceDetails: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    fontSize: "14px",
    flexWrap: "wrap",
  },

  date: {
    color: "#64748b",
    fontWeight: "500",
  },

  amount: {
    fontWeight: "700",
  },

  statusBadge: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "5px 11px",
    borderRadius: "20px",
    fontSize: "12.5px",
    fontWeight: "600",
  },

  invoiceActions: {
    display: "flex",
    gap: "10px",
  },

  reprintBtn: {
    background: "linear-gradient(135deg, #e0e7ff, #c7d2fe)",
    color: "#4338ca",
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
    boxShadow: "0 3px 8px rgba(199,210,254,0.4)",
  },

  exportBtn: {
    background: "linear-gradient(135deg, #6c757d, #5a6268)",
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
    gap: "10px",
    width: "100%",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(108,117,125,0.3)",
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
  const styleId = "billing-tab-enhanced";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
      @keyframes float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-4px); }
      }
      .invoice-card:hover {
        transform: translateY(-6px) !important;
        box-shadow: 0 16px 32px rgba(0,0,0,0.12) !important;
      }
      .invoice-card:hover button {
        animation: float 0.6s ease-in-out;
      }
      .reprintBtn:hover {
        background: linear-gradient(135deg, #c7d2fe, #a5b4fc) !important;
        transform: scale(1.1);
      }
      .exportBtn:hover {
        background: linear-gradient(135deg, #5a6268, #495057) !important;
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(108,117,125,0.5) !important;
      }
      .outstandingCard:hover {
        transform: translateY(-3px);
        box-shadow: 0 8px 20px rgba(254, 226, 226, 0.6) !important;
      }
      .empty-state:hover {
        background: #f1f5f9 !important;
        border-color: #94a3b8 !important;
      }
    `;
    document.head.appendChild(style);
  }
}

export default BillingTab;
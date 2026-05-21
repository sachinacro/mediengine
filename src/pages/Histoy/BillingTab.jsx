// BillingTab.jsx
import React, { useMemo } from "react";
import { FaFileInvoice, FaPrint, FaFileExport, FaRupeeSign, FaCheckCircle, FaExclamationCircle, FaCalendarAlt, FaStethoscope } from "react-icons/fa";
import { toast } from "react-toastify";

const BillingTab = ({ patient }) => {
  console.log("patient",patient)
  // Aggregate billing from visits
  const billing = useMemo(() => {
    if (!patient?.visits) return [];
    return patient.visits.flatMap(visit =>
      (visit.billing || []).map(b => ({
        invoice: b.billNumber,
        amount: b.totalAmount,
        paymentMethod: b.paymentMethod,
        status: b.status === "paid" ? "Paid" : "Due",
        date: b.createdAt,
        consultation: 0, // replace if actual consultation fee available
        services: "-",   // replace if actual services info available
        discount: 0,
        tax: 0
      }))
    );
  }, [patient]);

  // Calculate Outstanding (only "Due" invoices)
  const outstanding = billing
    .filter(b => b.status === "Due")
    .reduce((sum, b) => sum + Number(b.amount || 0), 0);

  // const handleReprint = (invoiceNo) => {
  //   toast.success(`Reprinting invoice ${invoiceNo}... (PDF generation pending)`);
  // };

  const handleExportLedger = () => {
    const csvRows = [
      ["Invoice", "Date", "Consultation", "Services", "Discount", "Tax", "Total", "Payment Method", "Status"],
      ...billing.map(b => [
        b.invoice,
        b.date,
        b.consultation || 0,
        `"${b.services || 'N/A'}"`,
        b.discount || 0,
        b.tax || 0,
        b.amount,
        b.paymentMethod || "N/A",
        b.status
      ])
    ];

    const csvContent = csvRows.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${patient.name}_Billing_Ledger_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (billing.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px", color: "#94a3b8" }}>
        <FaFileInvoice style={{ fontSize: "48px", marginBottom: "16px", opacity: 0.5 }} />
        <p style={{ fontSize: "1.2rem" }}>No billing records found for this patient.</p>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "system-ui, sans-serif" }}>
      {/* Outstanding Alert */}
      {outstanding > 0 && (
        <div style={{
          background: "linear-gradient(135deg, #fee2e2, #fecaca)",
          border: "2px solid #fca5a5",
          borderRadius: "16px",
          padding: "20px",
          marginBottom: "24px",
          textAlign: "center",
          boxShadow: "0 4px 15px rgba(220,38,38,0.15)"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", fontWeight: "bold", color: "#991b1b" }}>
            <FaRupeeSign style={{ fontSize: "22px" }} />
            <span>Outstanding Amount</span>
          </div>
          <div style={{ fontSize: "2rem", fontWeight: "900", color: "#7f1d1d", marginTop: "8px" }}>
            ₹{outstanding.toLocaleString("en-IN")}
          </div>
        </div>
      )}

      {/* Invoices List */}
      <div style={{ display: "grid", gap: "16px" }}>
        {billing.map((bill, i) => (
          <div
            key={i}
            style={{
              background: "white",
              borderRadius: "16px",
              padding: "20px",
              border: `2px solid ${bill.status === "Paid" ? "#86efac" : "#fca5a5"}`,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              transition: "all 0.3s",
            }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-4px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "8px" }}>
                  <FaFileInvoice style={{ color: "#2563eb" }} />
                  <strong style={{ fontSize: "1.1rem" }}>{bill.invoice}</strong>
                  <span style={{ fontSize: "0.9rem", color: "#64748b", display: "flex", alignItems: "center", gap: "4px" }}>
                    <FaCalendarAlt /> {bill.date}
                  </span>
                </div>
                {/* {bill.services && (
                  <p style={{ margin: "8px 0", color: "#475569", fontSize: "0.95rem", display: "flex", alignItems: "center" }}>
                    <FaStethoscope style={{ marginRight: "6px", opacity: 0.7 }} />
                    {bill.services}
                  </p>
                )} */}
                <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", fontSize: "0.9rem", color: "#64748b" }}>
                  {/* <span>Consultation: ₹{bill.consultation || 0}</span> */}
                  {/* {bill.discount > 0 && <span>Discount: ₹{bill.discount}</span>} */}
                  {/* <span>Tax: ₹{bill.tax || 0}</span> */}
                  <span>Paid via: {bill.paymentMethod || "Cash"}</span>
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: bill.status === "Paid" ? "#16a34a" : "#dc2626" }}>
                  ₹{Number(bill.amount || 0).toLocaleString("en-IN")}
                </div>
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  marginTop: "6px",
                  fontSize: "0.9rem",
                  fontWeight: "600",
                  color: bill.status === "Paid" ? "#16a34a" : "#dc2626"
                }}>
                  {bill.status === "Paid" ? <FaCheckCircle /> : <FaExclamationCircle />}
                  {bill.status}
                </div>
              </div>
            </div>

            {/* <div style={{ marginTop: "16px", textAlign: "right" }}>
              <button
                onClick={() => handleReprint(bill.invoice)}
                style={{
                  background: "#e0e7ff",
                  color: "#4338ca",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "600",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px"
                }}
              >
                <FaPrint /> Reprint
              </button>
            </div> */}
          </div>
        ))}
      </div>

      {/* Export Button */}
      {/* <button
        onClick={handleExportLedger}
        style={{
          marginTop: "24px",
          width: "100%",
          background: "#1e293b",
          color: "white",
          padding: "14px",
          border: "none",
          borderRadius: "12px",
          fontSize: "1.1rem",
          fontWeight: "600",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px"
        }}
      >
       <FaFileExport /> Export Full Billing Ledger (CSV) 
      </button> */}
    </div>
  );
};

export default BillingTab;

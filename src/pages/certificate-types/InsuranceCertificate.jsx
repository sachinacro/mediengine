const InsuranceCertificate = ({ details, updateDetail }) => {
  const sectionStyle = {
    background: "#f7fbff",
    borderRadius: "16px",
    padding: "24px",
    marginBottom: "24px",
    border: "1px solid #e0efff",
  };

  const headingStyle = {
    fontSize: "1.35rem",
    fontWeight: "600",
    color: "#0277bd",
    borderBottom: "2px solid #dbeeff",
    paddingBottom: "6px",
    marginBottom: "20px",
  };

  const formRow = {
    display: "flex",
    flexDirection: "column",
    marginBottom: "18px",
  };

  const labelStyle = {
    marginBottom: "6px",
    fontSize: "0.95rem",
    fontWeight: "600",
    color: "#01579b",
  };

  const inputStyle = {
    padding: "14px",
    fontSize: "1rem",
    borderRadius: "12px",
    border: "1.8px solid #ced9e3",
    outline: "none",
  };

  const rowStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    marginBottom: "18px",
  };

  return (
    <div style={sectionStyle}>
      <h4 style={headingStyle}>Insurance Medical Certificate</h4>

      {/* Diagnosis */}
      <div style={formRow}>
        <label style={labelStyle}>Diagnosis</label>
        <input
          style={inputStyle}
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
          placeholder="Enter diagnosis"
        />
      </div>

      {/* Policy Number */}
      <div style={formRow}>
        <label style={labelStyle}>Policy Number</label>
        <input
          style={inputStyle}
          value={details.policyNumber || ""}
          onChange={(e) => updateDetail("policyNumber", e.target.value)}
          placeholder="e.g. HDFC-HEALTH-982341"
        />
      </div>

      {/* Dates */}
      <div style={rowStyle}>
        <div style={formRow}>
          <label style={labelStyle}>Admit Date</label>
          <input
            style={inputStyle}
            type="date"
            value={details.admissionDate || ""}
            max={details.dischargeDate || undefined}
            onChange={(e) => updateDetail("admissionDate", e.target.value)}
          />
        </div>

        <div style={formRow}>
          <label style={labelStyle}>Discharge Date</label>
          <input
            style={inputStyle}
            type="date"
            value={details.dischargeDate || ""}
            min={details.admissionDate || ""}
            onChange={(e) => updateDetail("dischargeDate", e.target.value)}
          />
        </div>
      </div>

      {/* Treatment */}
      <div style={formRow}>
        <label style={labelStyle}>Treatment Details</label>
        <textarea
          rows={4}
          style={{ ...inputStyle, resize: "vertical" }}
          value={details.treatmentDetails || ""}
          onChange={(e) => updateDetail("treatmentDetails", e.target.value)}
          placeholder="Describe treatment given during hospitalization"
        />
      </div>
      <div className="form-row">
        <label>Remarks</label>
        <textarea
          rows={2}
          placeholder="Any additional remarks"
          value={details.remarks || ""}
          onChange={(e) => updateDetail("remarks", e.target.value)}
        />
      </div>
    </div>
  );
};

export default InsuranceCertificate;

const SurgicalCertificate = ({ details, updateDetail }) => {
  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1.5px solid #cfd8dc",
    fontSize: "14px",
    outline: "none",
  };

  const labelStyle = {
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "6px",
    color: "#01579b",
  };

  const formRow = {
    display: "flex",
    flexDirection: "column",
    marginBottom: "16px",
  };

  const sectionStyle = {
    background: "#f7fbff",
    borderRadius: "16px",
    padding: "24px",
    border: "1px solid #e0efff",
  };

  const rowStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  };

  return (
    <div style={sectionStyle}>
      <h4
        style={{
          marginBottom: "18px",
          color: "#0277bd",
          borderBottom: "2px solid #dbeeff",
          paddingBottom: "6px",
        }}
      >
        Surgical Certificate
      </h4>

      {/* Operation Date */}
      <div style={formRow}>
        <label style={labelStyle}>Operation Date</label>
        <input
          type="date"
          style={inputStyle}
          value={details.operationDate || ""}
          onChange={(e) => updateDetail("operationDate", e.target.value)}
        />
      </div>

      {/* Surgery Name */}
      <div style={formRow}>
        <label style={labelStyle}>Surgery Name</label>
        <input
          style={inputStyle}
          placeholder="e.g. Laparoscopic Cholecystectomy"
          value={details.surgeryName || ""}
          onChange={(e) => updateDetail("surgeryName", e.target.value)}
        />
      </div>

      {/* Indication */}
      <div style={formRow}>
        <label style={labelStyle}>Indication / Reason for Surgery</label>
        <textarea
          rows={3}
          style={{ ...inputStyle, resize: "vertical" }}
          placeholder="Enter indication for surgery"
          value={details.indication || ""}
          onChange={(e) => updateDetail("indication", e.target.value)}
        />
      </div>

      {/* Recovery + Rest */}
      <div style={rowStyle}>
        <div style={formRow}>
          <label style={labelStyle}>Recovery Status</label>
          <select
            style={inputStyle}
            value={details.recoveryStatus || ""}
            onChange={(e) => updateDetail("recoveryStatus", e.target.value)}
          >
            <option value="">Select</option>
            <option value="Stable">Stable</option>
            <option value="Improving">Improving</option>
            <option value="Satisfactory">Satisfactory</option>
            <option value="Complicated">Complicated</option>
          </select>
        </div>

        <div style={formRow}>
          <label style={labelStyle}>Rest (Weeks)</label>
          {/* <input
            type="number"
            style={inputStyle}
            placeholder="e.g. 2"
            value={details.restWeeks || ""}
            onChange={(e) => updateDetail("restWeeks", e.target.value)}
          /> */}

          <input
            type="text"
            style={inputStyle}
            placeholder="e.g. 2"
            value={details.restWeeks || ""}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "");
              updateDetail("restWeeks", value);
            }}
          />
        </div>
      </div>

      {/* Follow-up */}
      <div style={formRow}>
        <label style={labelStyle}>Follow-up Date</label>
        <input
          type="date"
          style={inputStyle}
          value={details.followUpDate || ""}
          min={details.operationDate || ""}
          onChange={(e) => updateDetail("followUpDate", e.target.value)}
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

export default SurgicalCertificate;

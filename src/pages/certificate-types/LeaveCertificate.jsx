import React, { useEffect } from "react";

const LeaveCertificate = ({ details, updateDetail, today }) => {
  useEffect(() => {
    if (!details.fromDate && today) {
      updateDetail("fromDate", today);
    }
  }, [details.fromDate, today]);
  return (
    <div className="section">
      <h4>Medical Leave Certificate</h4>

      {/* Diagnosis */}
      <div className="form-row">
        <label>Diagnosis</label>
        <input
          placeholder="Enter diagnosis"
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
        />
      </div>

      {/* Date Range */}
      <div className="row">
        <div className="form-row">
          <label>From Date</label>
          <input
            type="date"
            value={details.fromDate || today}
            max={details.toDate || undefined}
            onChange={(e) => updateDetail("fromDate", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>To Date</label>
          <input
            type="date"
            value={details.toDate || ""}
            min={details.fromDate || today} // ✅ key line
            onChange={(e) => updateDetail("toDate", e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <label>Leave Purpose</label>
        <select
          value={details.leavePurpose || ""}
          onChange={(e) => updateDetail("leavePurpose", e.target.value)}
        >
          <option value="">Select purpose</option>
          <option value="school">School</option>
          <option value="college">College</option>
          <option value="office">Office</option>
          <option value="personal">Personal</option>
        </select>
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

export default LeaveCertificate;

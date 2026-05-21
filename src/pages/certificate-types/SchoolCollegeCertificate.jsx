import React from "react";

const SchoolCollegeCertificate = ({ details, updateDetail, today }) => {
  return (
    <div className="section">
      <h4>School / College Medical Certificate</h4>

      <div className="form-row">
        <label>Diagnosis</label>
        <input
          placeholder="e.g. Acute viral fever"
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
        />
      </div>

      <div className="row">
        <div className="form-row">
          <label>Leave From</label>
          <input
            type="date"
            value={details.fromDate || today}
            max={details.toDate || undefined}
            onChange={(e) => updateDetail("fromDate", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Leave To</label>
          <input
            type="date"
            value={details.toDate || ""}
            min={details.fromDate || today}
            onChange={(e) => updateDetail("toDate", e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <label>Resume Date</label>
        <input
          type="date"
          value={details.resumeDate || ""}
          onChange={(e) => updateDetail("resumeDate", e.target.value)}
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

export default SchoolCollegeCertificate;

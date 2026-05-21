import React from "react";

const FitToResumeCertificate = ({ details, updateDetail }) => {
  return (
    <div className="section">
      <h4>Fit to Resume Duty</h4>

      {/* Diagnosis */}
      <div className="form-row">
        <label>Diagnosis</label>
        <input
          placeholder="Enter diagnosis"
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
        />
      </div>

      {/* Illness Period */}
      <div className="row">
        <div className="form-row">
          <label>Illness From</label>
          <input
            type="date"
            value={details.fromDate || ""}
            max={details.toDate || undefined}
            onChange={(e) => updateDetail("fromDate", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Illness To</label>
          <input
            type="date"
            value={details.toDate || ""}
            min={details.fromDate || ""}
            onChange={(e) => updateDetail("toDate", e.target.value)}
          />
        </div>
      </div>

      {/* Resume Date */}
      <div className="form-row">
        <label>Fit to Resume From</label>
        <input
          type="date"
          value={details.fitResumeDate || ""}
          min={details.toDate || undefined}
          onChange={(e) => updateDetail("fitResumeDate", e.target.value)}
        />
      </div>

      {/* Resume Purpose */}
      <div className="form-row">
        <label>Resume Purpose</label>
        <select
          value={details.resumePurpose || ""}
          onChange={(e) => updateDetail("resumePurpose", e.target.value)}
        >
          <option value="">Select purpose</option>
          <option value="work">Work</option>
          <option value="school">School</option>
          <option value="college">College</option>
          <option value="duty">Duty</option>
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

export default FitToResumeCertificate;

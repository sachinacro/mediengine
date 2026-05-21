import React from "react";

const CovidRecoveryCertificate = ({ details, updateDetail, today }) => {
  const todayDate = new Date().toISOString().split("T")[0];
  return (
    <div className="section">
      <h4>COVID Recovery Certificate</h4>

      <div className="form-row">
        <label>COVID Positive Date</label>
        <input
          type="date"
          value={details.covidPositiveDate || ""}
          max={details.careTillDate || undefined}
          onChange={(e) => updateDetail("covidPositiveDate", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Under Medical Care Till</label>
        <input
          type="date"
          value={details.careTillDate || ""}
          min={details.covidPositiveDate || ""}
          onChange={(e) => updateDetail("careTillDate", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Fit To Resume From</label>
        <input
          type="date"
          value={details.fitToWorkDate || ""}
          min={details.careTillDate || undefined} // ✅ ADD
          onChange={(e) => updateDetail("fitToWorkDate", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Resume Type</label>
        <select
          value={details.resumeType || ""}
          onChange={(e) => updateDetail("resumeType", e.target.value)}
        >
          <option value="">Select</option>
          <option value="duty">Duty</option>
          <option value="work">Work</option>
          <option value="school">School</option>
          <option value="college">College</option>
        </select>
      </div>
      <div className="form-row">
        <label>Remarks</label>
        <textarea
          rows={2}
          value={details.remarks || ""}
          onChange={(e) => updateDetail("remarks", e.target.value)}
        />
      </div>
    </div>
  );
};

export default CovidRecoveryCertificate;

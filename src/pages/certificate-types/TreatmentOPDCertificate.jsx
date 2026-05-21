import React from "react";

const TreatmentOPDCertificate = ({ details, updateDetail, today }) => {
  return (
    <div className="section">
      <h4>Treatment / OPD Care Certificate</h4>

      <div className="form-row">
        <label>Visit / Examination Date</label>
        <input
          type="date"
          value={details.examinationDate || today}
          onChange={(e) => updateDetail("examinationDate", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Diagnosis</label>
        <input
          placeholder="Enter diagnosis"
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Treatment Given</label>
        <textarea
          rows="3"
          placeholder="Medicines / Procedures given in OPD"
          value={details.treatmentGiven || ""}
          onChange={(e) => updateDetail("treatmentGiven", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Doctor's Advice</label>
        <textarea
          rows="3"
          placeholder="Advice / follow-up instructions"
          value={details.advice || ""}
          onChange={(e) => updateDetail("advice", e.target.value)}
        />
      </div>

      <div className="row">
        <div className="form-row">
          <label>Rest Advised (Days)</label>
          <input
            type="number"
            placeholder="Optional"
            value={details.restDays || ""}
            onChange={(e) => updateDetail("restDays", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Follow-up Date (if any)</label>
          <input
            type="date"
            value={details.followUpDate || ""}
            onChange={(e) => updateDetail("followUpDate", e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <label>Purpose (Optional)</label>
        <input
          placeholder="Office / School / General"
          value={details.purpose || ""}
          onChange={(e) => updateDetail("purpose", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Remarks (Optional)</label>
        <textarea
          rows="2"
          placeholder="Any additional remarks"
          value={details.remarks || ""}
          onChange={(e) => updateDetail("remarks", e.target.value)}
        />
      </div>
    </div>
  );
};

export default TreatmentOPDCertificate;

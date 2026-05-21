import React from "react";

const MaternityCertificate = ({ details, updateDetail, today }) => {
  return (
    <div className="section">
      <h4>Pregnancy / Maternity Certificate</h4>

      {/* Examination Date */}
      <div className="form-row">
        <label>Examination Date</label>
        <input
          type="date"
          value={details.examDate || today}
          onChange={(e) => updateDetail("examDate", e.target.value)}
        />
      </div>

      {/* Expected Delivery Date */}
      <div className="form-row">
        <label>Expected Date of Delivery (EDD)</label>
        <input
          type="date"
          value={details.edd || ""}
          min={details.examDate} // 🔥 IMPORTANT
          onChange={(e) => updateDetail("edd", e.target.value)}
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

export default MaternityCertificate;

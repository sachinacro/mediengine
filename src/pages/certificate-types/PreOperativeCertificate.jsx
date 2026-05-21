import React from "react";

const PreOperativeCertificate = ({ details, updateDetail }) => {
  const todayISO = new Date().toISOString().split("T")[0];
  return (
    <div className="section">
      <h4>Pre-Operative Fitness Certificate</h4>

      {/* Exam Date */}
      <div className="form-row">
        <label>Examination Date</label>
        <input
          type="date"
          value={details.examDate || ""}
          max={todayISO}
          onChange={(e) => updateDetail("examDate", e.target.value)}
        />
      </div>

      {/* Diagnosis */}
      <div className="form-row">
        <label>Diagnosis</label>
        <textarea
          rows={2}
          placeholder="Enter diagnosis"
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
        />
      </div>

      {/* Proposed Surgery */}
      <div className="form-row">
        <label>Proposed Surgery</label>
        <input
          placeholder="e.g. Laparoscopic Cholecystectomy"
          value={details.proposedSurgery || ""}
          onChange={(e) => updateDetail("proposedSurgery", e.target.value)}
        />
      </div>

      {/* Scheduled Surgery Date */}
      <div className="form-row">
        <label>Scheduled Surgery Date</label>
        <input
          type="date"
          value={details.scheduledSurgeryDate || ""}
          min={details.examDate || ""}
          onChange={(e) => updateDetail("scheduledSurgeryDate", e.target.value)}
        />
      </div>

      {/* Surgeon / Department */}
      <div className="form-row">
        <label>Surgeon / Department</label>
        <input
          placeholder="e.g. General Surgery"
          value={details.surgeonDepartment || ""}
          onChange={(e) => updateDetail("surgeonDepartment", e.target.value)}
        />
      </div>

      {/* Vitals */}
      <div className="row">
        <div className="form-row">
          <label>Height (cm)</label>
          <input
        type="number"
            value={details.height || ""}
            onChange={(e) => updateDetail("height", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Weight (kg)</label>
          <input
          type="number"
            value={details.weight || ""}
            onChange={(e) => updateDetail("weight", e.target.value)}
          />
        </div>
      </div>

      <div className="row">
        <div className="form-row">
          <label>Blood Pressure</label>
          <input
            value={details.bp || ""}
            onChange={(e) => updateDetail("bp", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Pulse</label>
          <input
            value={details.pulse || ""}
            onChange={(e) => updateDetail("pulse", e.target.value)}
          />
        </div>
      </div>

      {/* Systemic Examination */}
      <div className="form-row">
        <label>Respiratory System</label>
        <textarea
          rows={2}
          value={details.respiratorySystem || ""}
          onChange={(e) => updateDetail("respiratorySystem", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Cardiovascular System</label>
        <textarea
          rows={2}
          value={details.cardiovascularSystem || ""}
          onChange={(e) => updateDetail("cardiovascularSystem", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Other Findings</label>
        <textarea
          rows={2}
          value={details.otherFindings || ""}
          onChange={(e) => updateDetail("otherFindings", e.target.value)}
        />
      </div>

      {/* Investigations */}
      <div className="form-row">
        <label>Laboratory Investigations</label>
        <textarea
          rows={2}
          value={details.lab || ""}
          onChange={(e) => updateDetail("lab", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Imaging</label>
        <textarea
          rows={2}
          value={details.imaging || ""}
          onChange={(e) => updateDetail("imaging", e.target.value)}
        />
      </div>

      {/* Risk */}
      <div className="form-row">
        <label>Cardio-Respiratory Status</label>

        <div className="radio-group">
          <label>
            <input
              type="radio"
              value="SATISFACTORY"
              checked={details.cardioRespiratoryStatus === "SATISFACTORY"}
              onChange={(e) =>
                updateDetail("cardioRespiratoryStatus", e.target.value)
              }
            />
            Satisfactory
          </label>

          <label>
            <input
              type="radio"
              value="WELL_COMPENSATED"
              checked={details.cardioRespiratoryStatus === "WELL_COMPENSATED"}
              onChange={(e) =>
                updateDetail("cardioRespiratoryStatus", e.target.value)
              }
            />
            Well compensated
          </label>

          <label>
            <input
              type="radio"
              value="DECOMPENSATED"
              checked={details.cardioRespiratoryStatus === "DECOMPENSATED"}
              onChange={(e) =>
                updateDetail("cardioRespiratoryStatus", e.target.value)
              }
            />
            Decompensated
          </label>
        </div>
      </div>

      <div className="form-row">
        <label>Risk Category</label>
        <select
          value={details.riskCategory || ""}
          onChange={(e) => updateDetail("riskCategory", e.target.value)}
        >
          <option value="">Select</option>
          <option value="LOW">LOW</option>
          <option value="MODERATE">MODERATE</option>
          <option value="HIGH">HIGH</option>
        </select>
      </div>

      {/* Remarks */}
      <div className="form-row">
        <label>Remarks</label>
        <textarea
          rows={3}
          value={details.specialRemarks || ""}
          onChange={(e) => updateDetail("specialRemarks", e.target.value)}
        />
      </div>
    </div>
  );
};

export default PreOperativeCertificate;

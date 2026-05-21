import React, { useEffect } from "react";
const FitnessCertificate = ({ details, updateDetail, today }) => {
  console.log("selectedPatient", details);

  // 👇 ADD THIS
  useEffect(() => {
    if (details.fitnessStatus === "UNFIT" && !details.unfitType) {
      updateDetail("unfitType", "REVIEW_AFTER_DAYS");
    }
  }, [details.fitnessStatus]);

  useEffect(() => {
    if (!details.examDate) {
      updateDetail("examDate", today);
    }
  }, []);

  return (
    <div className="section">
      <h4>Fitness Certificate Details</h4>

      <div className="form-row">
        <label>Examination Date</label>
        <input
          type="date"
          value={details.examDate}
          onChange={(e) => updateDetail("examDate", e.target.value)}
        />
      </div>

      <div className="row">
        <div className="form-row">
          <label>Height (cm)</label>
          <input
            value={details.height || ""}
            onChange={(e) => updateDetail("height", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Weight (kg)</label>
          <input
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

      <div className="form-row">
        <label>Fitness Purpose</label>
        <div className="radio-group"></div>
      </div>
      <div className="form-row">
        <label>Clinical Examination Findings</label>
        <textarea
          rows={3}
          placeholder="Enter clinical examination findings"
          value={details.clinicalFindings || ""}
          onChange={(e) => updateDetail("clinicalFindings", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Fitness Purpose</label>
        <div className="radio-group">
          {["employment", "sports", "academic"].map((p) => (
            <label key={p}>
              <input
                type="radio"
                value={p}
                checked={details.fitnessPurpose === p}
                onChange={(e) => updateDetail("fitnessPurpose", e.target.value)}
              />
              {p.toUpperCase()}
            </label>
          ))}
        </div>
      </div>
      <div className="form-row">
        <label>Fitness Status</label>
        <div className="radio-group">
          <label>
            <input
              type="radio"
              value="FIT"
              checked={(details.fitnessStatus || "FIT") === "FIT"}
              onChange={() => updateDetail("fitnessStatus", "FIT")}
            />
            FIT
          </label>

          <label>
            <input
              type="radio"
              value="UNFIT"
              checked={details.fitnessStatus === "UNFIT"}
              onChange={() => updateDetail("fitnessStatus", "UNFIT")}
            />
            UNFIT
          </label>
        </div>
      </div>

      {details.fitnessStatus === "UNFIT" && (
        <>
          <div className="form-row">
            <label>Reason for Unfitness</label>
            <textarea
              rows={2}
              value={details.unfitReason || ""}
              onChange={(e) => updateDetail("unfitReason", e.target.value)}
            />
          </div>

          <div className="form-row">
            <label>Unfit Type</label>
            <select
              value={details.unfitType || "REVIEW_AFTER_DAYS"}
              onChange={(e) => updateDetail("unfitType", e.target.value)}
            >
              <option value="REVIEW_AFTER_DAYS">Review After Days</option>
              <option value="TEMPORARILY_UNFIT">Temporarily Unfit</option>
              <option value="PERMANENTLY_UNFIT">Permanently Unfit</option>
            </select>
          </div>

          {details.unfitType === "REVIEW_AFTER_DAYS" && (
            <div className="form-row">
              <label>Review After (Days)</label>
              <input
                type="number"
                value={details.reviewAfterDays || ""}
                onChange={(e) =>
                  updateDetail("reviewAfterDays", Number(e.target.value))
                }
              />
            </div>
          )}
          <div className="form-row">
            <label>Remarks</label>
            <textarea
              rows={2}
              placeholder="Additional remarks"
              value={details.remarks || ""}
              onChange={(e) => updateDetail("remarks", e.target.value)}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default FitnessCertificate;

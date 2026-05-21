// src/components/prescription/ClinicalHistorySection.jsx
import React from "react";

const ClinicalHistorySection = ({ clinicalHistory, setClinicalHistory }) => {
  const handleChange = (e) => {
    setClinicalHistory({ ...clinicalHistory, [e.target.name]: e.target.value });
  };

  return (
    <div className="card">
      <h2 className="section-title">2. Clinical History</h2>
      <div className="form-grid">
        <div className="form-field">
          <label className="label">Chief Complaint *</label>
          <textarea
            name="chiefComplaint"
            placeholder="e.g., Fever, cough"
            value={clinicalHistory.chiefComplaint}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>
        <div className="form-field">
          <label className="label">History of Present Illness</label>
          <textarea
            name="hpi"
            placeholder="Onset, duration, associated symptoms..."
            value={clinicalHistory.hpi}
            onChange={handleChange}
            className="textarea"
            rows="3"
          />
        </div>
        <div className="form-field">
          <label className="label">Past Medical History</label>
          <textarea
            name="pastMedical"
            placeholder="DM, HTN, etc."
            value={clinicalHistory.pastMedical}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>
        <div className="form-field">
          <label className="label">Past Surgical History</label>
          <textarea
            name="pastSurgical"
            placeholder="Appendectomy, etc."
            value={clinicalHistory.pastSurgical}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>
        <div className="form-field">
          <label className="label">Family History</label>
          <textarea
            name="family"
            placeholder="DM in mother, etc."
            value={clinicalHistory.family}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>
        <div className="form-field">
          <label className="label">Allergies</label>
          <textarea
            name="allergies"
            placeholder="NKDA"
            value={clinicalHistory.allergies}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>
      </div>
      <style jsx>{`
        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-field { display: flex; flex-direction: column; }
        .label { font-weight: 600; color: #186476; margin-bottom: 6px; font-size: 0.95rem; }
        .textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid #3fa3b9;
          border-radius: 8px;
          background: #f8fafc;
          font-size: 1rem;
          resize: vertical;
        }
        .textarea:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29,154,214,.2);
        }
        @media (max-width: 768px) { .form-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};

export default ClinicalHistorySection;
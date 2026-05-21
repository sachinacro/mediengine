// src/components/prescription/ClinicalHistorySection.jsx
import React from "react";

const ClinicalHistorySection = ({ prescription, setPrescription }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;

    setPrescription((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="card">
      <h2 className="section-title">2. Clinical History</h2>

      <div className="form-grid">
        <div className="form-field">
          <label className="label">Chief Complaint</label>
          <textarea
            name="chiefComplaints"
            placeholder="e.g., Fever, cough"
            value={prescription.chiefComplaints}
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
            value={prescription.hpi}
            onChange={handleChange}
            className="textarea"
            rows="3"
          />
        </div>

        <div className="form-field">
          <label className="label">Past Medical History</label>
          <textarea
            name="pastMedicalHistory"
            placeholder="DM, HTN, etc."
            value={prescription.pastMedicalHistory}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>

        <div className="form-field">
          <label className="label">Past Surgical History</label>
          <textarea
            name="pastSurgicalHistory"
            placeholder="Appendectomy, etc."
            value={prescription.pastSurgicalHistory}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>

        <div className="form-field">
          <label className="label">Family History</label>
          <textarea
            name="familyHistory"
            placeholder="DM in mother, etc."
            value={prescription.familyHistory}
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
            value={prescription.allergies}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>
      </div>

      <style jsx>{`
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .form-field {
          display: flex;
          flex-direction: column;
        }
        .label {
          font-weight: 600;
          color: #186476;
          margin-bottom: 6px;
          font-size: 0.95rem;
        }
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
          box-shadow: 0 0 0 3px rgba(29, 154, 214, 0.2);
        }
        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default ClinicalHistorySection;

// src/components/Doctor/TreatmentPlanSection.jsx
import React from "react";

const RedFlag = ({ prescription, setPrescription }) => {
  const redFlags = prescription.redFlags || {
    isPresent: false,
    notes: "",
  };

  const handleChange = (field, value) => {
    setPrescription((prev) => ({
      ...prev,
      redFlags: {
        ...prev.redFlags,
        [field]: value,
      },
    }));
  };

  return (
    <>
      <div className="card">
        <h2 className="section-title">10. Red Flags Noted</h2>

        {/* 🔴 RED FLAG CHECKBOX */}
        <div className="checkbox-row">
          <input
            type="checkbox"
            id="redFlagCheck"
            checked={redFlags.isPresent}
            onChange={(e) => {
              const checked = e.target.checked;
              setPrescription((prev) => ({
                ...prev,
                redFlags: {
                  isPresent: checked,
                  notes: checked ? prev.redFlags?.notes || "" : "",
                },
              }));
            }}
          />
          <label htmlFor="redFlagCheck">
            Red flags present in this patient
          </label>
        </div>

        {/* ✍️ NOTES (SHOW ONLY IF CHECKED) */}
        {redFlags.isPresent && (
          <div className="notes-wrapper">
            <label className="label">Notes</label>
            <textarea
              className="textarea"
              placeholder="Describe red flags, warning signs, emergency symptoms..."
              value={redFlags.notes}
              onChange={(e) =>
                handleChange("notes", e.target.value)
              }
            />
          </div>
        )}
      </div>

      {/* ---------------- STYLES ---------------- */}
      <style jsx>{`
        .card {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 36px 32px;
          max-width: 900px;
          margin: 0 auto 24px;
        }

        .section-title {
          font-size: 1.9rem;
          font-weight: 700;
          color: #025b84;
          margin-bottom: 24px;
          border-bottom: 3px solid #e6f2f7;
          padding-bottom: 8px;
        }

        .checkbox-row {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          font-size: 1.05rem;
          font-weight: 600;
          color: #c0392b;
        }

        .checkbox-row input {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: #e74c3c;
        }

        .notes-wrapper {
          margin-top: 12px;
        }

        .label {
          display: block;
          font-size: 1.05rem;
          font-weight: 600;
          color: #186476;
          margin-bottom: 10px;
        }

        .textarea {
          width: 100%;
          padding: 14px 16px;
          border: 1.5px solid #3fa3b9;
          border-radius: 12px;
          font-size: 1rem;
          background-color: #f8fafc;
          min-height: 110px;
          resize: vertical;
          transition: all 0.3s ease;
        }

        .textarea:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 4px rgba(29, 154, 214, 0.25);
          background: #fff;
        }

        @media (max-width: 768px) {
          .card {
            padding: 28px 20px;
          }

          .section-title {
            font-size: 1.7rem;
          }
        }
      `}</style>
    </>
  );
};

export default RedFlag;

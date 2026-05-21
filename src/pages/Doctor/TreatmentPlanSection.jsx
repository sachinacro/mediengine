// src/components/Doctor/TreatmentPlanSection.jsx
import React from "react";

const TreatmentPlanSection = ({ prescription, setPrescription }) => {
  const treatmentPlan = prescription.treatmentPlan || {
    lifestyleAdvice: "",
    procedures: "",
    referrals: "",
    notes: "",
  };

  const handleChange = (field, value) => {
    setPrescription((prev) => ({
      ...prev,
      treatmentPlan: {
        ...prev.treatmentPlan,
        [field]: value,
      },
    }));
  };

  return (
    <>
      <div className="card">
        <h2 className="section-title">8. Treatment Plan</h2>

        <div className="grid">
          <div>
            <label className="label">Lifestyle / Diet Advice</label>
            <textarea
              className="textarea"
              placeholder="Diet changes, exercise, sleep advice..."
              value={treatmentPlan.lifestyleAdvice}
              onChange={(e) =>
                handleChange("lifestyleAdvice", e.target.value)
              }
            />
          </div>

          <div>
            <label className="label">Procedures (if any)</label>
            <textarea
              className="textarea"
              placeholder="Nebulization, dressing, injections..."
              value={treatmentPlan.procedures}
              onChange={(e) =>
                handleChange("procedures", e.target.value)
              }
            />
          </div>
        </div>

        <div className="grid">
          <div>
            <label className="label">Referrals</label>
            <textarea
              className="textarea"
              placeholder="Refer to cardiologist, orthopedician..."
              value={treatmentPlan.referrals}
              onChange={(e) =>
                handleChange("referrals", e.target.value)
              }
            />
          </div>

          <div>
            <label className="label">Doctor Notes</label>
            <textarea
              className="textarea"
              placeholder="Any additional notes or precautions..."
              value={treatmentPlan.notes}
              onChange={(e) =>
                handleChange("notes", e.target.value)
              }
            />
          </div>
        </div>
      </div>

      {/* ---------------- STYLES (UNCHANGED) ---------------- */}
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
          margin-bottom: 28px;
          border-bottom: 3px solid #e6f2f7;
          padding-bottom: 8px;
        }

        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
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

          .grid {
            grid-template-columns: 1fr;
          }

          .section-title {
            font-size: 1.7rem;
          }
        }
      `}</style>
    </>
  );
};

export default TreatmentPlanSection;

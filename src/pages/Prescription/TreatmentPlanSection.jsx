// src/components/prescription/TreatmentPlanSection.jsx
import React from "react";

const TreatmentPlanSection = ({ treatmentPlan, setTreatmentPlan }) => {
  return (
    <>
      <div className="card">
        <h2 className="section-title">8. Treatment Plan</h2>

        <div className="form-group">
          <div>
            <label className="label">Lifestyle Advice</label>
            <textarea
              className="textarea"
              value={treatmentPlan.lifestyleAdvice}
              onChange={(e) => setTreatmentPlan({ ...treatmentPlan, lifestyleAdvice: e.target.value })}
              placeholder="Diet: Low salt, high fiber; Exercise: 30 min walk daily; Sleep: 7-8 hrs..."
            />
          </div>
          <div>
            <label className="label">Procedures Advised</label>
            <textarea
              className="textarea"
              value={treatmentPlan.procedures}
              onChange={(e) => setTreatmentPlan({ ...treatmentPlan, procedures: e.target.value })}
              placeholder="Colonoscopy, Dental scaling, Physiotherapy..."
            />
          </div>
          <div>
            <label className="label">Referrals</label>
            <textarea
              className="textarea"
              value={treatmentPlan.referrals}
              onChange={(e) => setTreatmentPlan({ ...treatmentPlan, referrals: e.target.value })}
              placeholder="Cardiologist, ENT, Orthopedician..."
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        .card {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 36px 32px;
          transition: all 0.35s ease;
          max-width: 900px;
          margin: 0 auto 24px;
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          height: 5px;
          width: 100%;
          background: linear-gradient(90deg, #1d9ad6, #44c2f5);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s ease;
        }

        .card:hover::before { transform: scaleX(1); }
        .card:hover { transform: translateY(-10px); box-shadow: 0 16px 32px rgba(0, 0, 0, 0.16); }

        .section-title {
          font-size: 1.9rem;
          font-weight: 700;
          color: #025b84;
          border-bottom: 3px solid #e6f2f7;
          padding-bottom: 8px;
          margin-bottom: 28px;
          position: relative;
        }

        .section-title::after {
          content: "";
          position: absolute;
          bottom: -3px;
          left: 0;
          width: 80px;
          height: 3px;
          background: #1d9ad6;
        }

        .form-group {
          display: grid;
          gap: 24px;
          grid-template-columns: repeat(3, 1fr);
          margin-bottom: 20px;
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
          color: #2c3e50;
          background-color: #f8fafc;
          outline: none;
          transition: all 0.3s ease;
          min-height: 100px;
          resize: vertical;
        }

        .textarea:focus {
          border-color: #1d9ad6;
          box-shadow: 0 0 0 4px rgba(29, 154, 214, 0.25);
          background-color: #fff;
        }

        @media (max-width: 992px) {
          .form-group { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .card { padding: 28px 20px; }
        }
      `}</style>
    </>
  );
};

export default TreatmentPlanSection;
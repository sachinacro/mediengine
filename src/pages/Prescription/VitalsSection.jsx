// src/components/prescription/VitalsSection.jsx
import React from "react";

const VitalsSection = ({ vitals, setVitals }) => {
  const handleVitalChange = (field, value) => {
    const updatedVitals = { ...vitals, [field]: value };

    // Auto-calculate BMI
    if ((field === "height" || field === "weight") && updatedVitals.height && updatedVitals.weight) {
      const heightInMeters = updatedVitals.height / 100;
      const bmi = (updatedVitals.weight / (heightInMeters * heightInMeters)).toFixed(2);
      updatedVitals.bmi = bmi;
    }

    setVitals(updatedVitals);
  };

  return (
    <>
      <div className="card">
        <h2 className="section-title">3. Examination / Vitals</h2>
        
        <div className="vitals-grid">
          <div className="vital-item">
            <label className="label">Height (cm)</label>
            <input
              type="number"
              className="input"
              value={vitals.height}
              onChange={(e) => handleVitalChange("height", e.target.value)}
              placeholder="e.g., 170"
            />
          </div>

          <div className="vital-item">
            <label className="label">Weight (kg)</label>
            <input
              type="number"
              className="input"
              value={vitals.weight}
              onChange={(e) => handleVitalChange("weight", e.target.value)}
              placeholder="e.g., 65"
            />
          </div>

          <div className="vital-item bmi-display">
            <label className="label">BMI</label>
            <input
              type="text"
              className="input"
              value={vitals.bmi || ""}
              readOnly
              placeholder="Auto-calculated"
            />
            {vitals.bmi && (
              <div className="bmi-status">
                {parseFloat(vitals.bmi) < 18.5
                  ? "Underweight"
                  : parseFloat(vitals.bmi) < 25
                  ? "Normal"
                  : parseFloat(vitals.bmi) < 30
                  ? "Overweight"
                  : "Obese"}
              </div>
            )}
          </div>

          <div className="vital-item">
            <label className="label">BP (mmHg)</label>
            <input
              type="text"
              className="input"
              value={vitals.bp}
              onChange={(e) => handleVitalChange("bp", e.target.value)}
              placeholder="e.g., 120/80"
            />
          </div>

          <div className="vital-item">
            <label className="label">Pulse (bpm)</label>
            <input
              type="text"
              className="input"
              value={vitals.pulse}
              onChange={(e) => handleVitalChange("pulse", e.target.value)}
              placeholder="60-100"
            />
          </div>

          <div className="vital-item">
            <label className="label">Temperature (°C)</label>
            <input
              type="number"
              step="0.1"
              className="input"
              value={vitals.temp}
              onChange={(e) => handleVitalChange("temp", e.target.value)}
              placeholder="36.5-37.2"
            />
          </div>

          <div className="vital-item">
            <label className="label">Respiration (breaths/min)</label>
            <input
              type="number"
              className="input"
              value={vitals.respiration}
              onChange={(e) => handleVitalChange("respiration", e.target.value)}
              placeholder="12-20"
            />
          </div>

          <div className="vital-item">
            <label className="label">SpO2 (%)</label>
            <input
              type="number"
              className="input"
              value={vitals.spo2}
              onChange={(e) => handleVitalChange("spo2", e.target.value)}
              placeholder="95-100"
            />
          </div>
        </div>

        <div className="findings-container">
          <label className="label">Examination Findings</label>
          <textarea
            className="textarea"
            value={vitals.findings}
            onChange={(e) => handleVitalChange("findings", e.target.value)}
            placeholder="Detailed physical examination findings, observations, and clinical signs..."
            style={{ minHeight: "100px" }}
          />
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

        .card:hover::before {
          transform: scaleX(1);
        }

        .card:hover {
          transform: translateY(-10px);
          box-shadow: 0 16px 32px rgba(0, 0, 0, 0.16);
        }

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

        .vitals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 20px;
          margin-bottom: 28px;
        }

        .vital-item {
          position: relative;
        }

        .label {
          display: block;
          font-size: 1.05rem;
          font-weight: 600;
          color: #186476;
          margin-bottom: 10px;
          position: relative;
        }

        .input,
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
          box-sizing: border-box;
          font-family: inherit;
        }

        .input:focus,
        .textarea:focus {
          border-color: #1d9ad6;
          box-shadow: 0 0 0 4px rgba(29, 154, 214, 0.25);
          background-color: #ffffff;
          transform: translateY(-1px);
        }

        .input::placeholder,
        .textarea::placeholder {
          color: #94a3b8;
          font-style: italic;
        }

        .bmi-display {
          position: relative;
        }

        .bmi-status {
          position: absolute;
          top: 100%;
          left: 0;
          margin-top: 6px;
          font-size: 0.85rem;
          font-weight: 600;
          color: #186476;
          padding: 4px 8px;
          background: #e0f7fa;
          border-radius: 6px;
          border: 1px solid #3fa3b9;
        }

        .findings-container {
          margin-top: 8px;
        }

        .textarea {
          min-height: 110px;
          resize: vertical;
          line-height: 1.6;
        }

        @media (max-width: 768px) {
          .card {
            padding: 28px 20px;
            margin: 0 auto 20px;
          }

          .vitals-grid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .section-title {
            font-size: 1.7rem;
          }

          .input,
          .textarea {
            padding: 12px 14px;
            font-size: 0.95rem;
          }
        }

        @media (max-width: 480px) {
          .card {
            padding: 24px 16px;
          }

          .vitals-grid {
            gap: 16px;
          }
        }
      `}</style>
    </>
  );
};

export default VitalsSection;
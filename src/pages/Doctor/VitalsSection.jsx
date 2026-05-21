// src/components/prescription/VitalsSection.jsx
import React, { useEffect, useState } from "react";

const VitalsSection = ({ prescription, setPrescription }) => {
  
  const vitals = prescription.vitals;
  const [weightInput, setWeightInput] = useState("");

  console.log("vitals", vitals);

  // const lbToKg = (lb) => lb / 2.20462;

  useEffect(() => {
    if (vitals.weightKg === "") {
      setWeightInput("");
    } else if (vitals.weightUnit === "kg") {
      setWeightInput(String(vitals.weightKg));
    } else {
      setWeightInput((vitals.weightKg * 2.20462).toFixed(1));
    }
  }, [vitals.weightKg, vitals.weightUnit]);

  const handleTemperatureChange = (value) => {
    if (value === "") {
      handleVitalChange("temperature", "");
      return;
    }

    if (!/^\d{0,3}(\.\d)?$/.test(value)) return;

    handleVitalChange("temperature", value);
  };

  const handleWeightChange = (value) => {
    // allow empty
    if (value === "") {
      setWeightInput("");
      handleVitalChange("weightKg", "");
      return;
    }

    // allow numbers + decimal
    if (!/^\d*\.?\d*$/.test(value)) return;

    setWeightInput(value); // <-- raw typing only

    const numericValue = parseFloat(value);
    if (isNaN(numericValue)) return;

    // convert ONLY for storage
    const valueInKg =
      vitals.weightUnit === "lb" ? numericValue / 2.20462 : numericValue;

    handleVitalChange("weightKg", valueInKg);
  };

  const toggleWeightUnit = () => {
    setPrescription((prev) => ({
      ...prev,
      vitals: {
        ...prev.vitals,
        weightUnit: prev.vitals.weightUnit === "kg" ? "lb" : "kg",
      },
    }));
  };

  const toggleTemperatureUnit = () => {
    setPrescription((prev) => {
      const vitals = prev.vitals || {};
      const temp = parseFloat(vitals.temperature);

      if (!vitals.temperature) {
        return {
          ...prev,
          vitals: {
            ...vitals,
            temperatureUnit: vitals.temperatureUnit === "C" ? "F" : "C",
          },
        };
      }

      if (isNaN(temp)) return prev;

      const newTemp =
        vitals.temperatureUnit === "C"
          ? ((temp * 9) / 5 + 32).toFixed(1)
          : (((temp - 32) * 5) / 9).toFixed(1);

      return {
        ...prev,
        vitals: {
          ...vitals,
          temperature: newTemp,
          temperatureUnit: vitals.temperatureUnit === "C" ? "F" : "C",
        },
      };
    });
  };

  // const handleSpo2Change = (value) => {
  //   const v = value.trim();

  //   // Allow empty
  //   if (v === "") {
  //     handleVitalChange("spo2", "");
  //     return;
  //   }

  //   // Allow NA / RA / O2
  //   if (/^(na|ra|o2)$/i.test(v)) {
  //     handleVitalChange("spo2", v.toUpperCase());
  //     return;
  //   }

  //   // Allow single number 0–100
  //   if (/^\d{1,3}$/.test(v)) {
  //     const num = Number(v);
  //     if (num >= 0 && num <= 100) {
  //       handleVitalChange("spo2", v);
  //     }
  //     return;
  //   }

  //   // Allow range (95-100)
  //   if (/^\d{1,3}\s*-\s*\d{1,3}$/.test(v)) {
  //     const [min, max] = v.split("-").map(Number);
  //     if (min >= 0 && max <= 100 && min <= max) {
  //       handleVitalChange("spo2", `${min}-${max}`);
  //     }
  //     return;
  //   }

  //   // Allow <90 or >95
  //   if (/^[<>]\s*\d{1,3}$/.test(v)) {
  //     const num = Number(v.replace(/[<>]/g, ""));
  //     if (num >= 0 && num <= 100) {
  //       handleVitalChange("spo2", v.replace(/\s+/g, ""));
  //     }
  //   }
  // };

  const handleSpo2Change = (value) => {
    handleVitalChange("spo2", value);
  };

  // const handleVitalChange = (field, value) => {
  //   setPrescription((prev) => {
  //     const vitals = { ...prev.vitals };

  //     // ✅ FREE TEXT SpO₂
  //     if (field === "spo2") {
  //       vitals.spo2 = value;
  //     } else {
  //       vitals[field] = value;
  //     }

  //     /* ================= Height handling ================= */
  //     /* ================= Height handling ================= */
  //     let heightCm = 0;

  //     if (vitals.heightUnit === "cm") {
  //       heightCm = parseFloat(vitals.heightCm) || 0;
  //     } else {
  //       const ft = parseFloat(vitals.heightFt) || 0;
  //       const inch = parseFloat(vitals.heightIn) || 0;
  //       heightCm = (ft * 12 + inch) * 2.54;

  //       vitals.heightCm = heightCm ? Math.round(heightCm).toString() : "";
  //     }

  //     /* ================= Weight handling ================= */
  //     let weightKg = 0;

  //     if (vitals.weightUnit === "kg") {
  //       weightKg = parseFloat(vitals.weightKg) || 0;
  //     } else {
  //       weightKg = (parseFloat(vitals.weight) || 0) / 2.20462;
  //     }

  //     /* ================= BMI calculation ================= */
  //     if (heightCm > 0 && weightKg > 0) {
  //       const heightM = heightCm / 100;
  //       vitals.bmi = (weightKg / (heightM * heightM)).toFixed(2);
  //     } else {
  //       vitals.bmi = "";
  //     }

  //     return {
  //       ...prev,
  //       vitals,
  //     };
  //   });
  // };

  const handleVitalChange = (field, value) => {
    setPrescription((prev) => {
      const vitals = { ...prev.vitals };

      /* ================= Set field value ================= */
      if (field === "spo2") {
        vitals.spo2 = value; // free text
      } else {
        vitals[field] = value;
      }

      /* ================= Height handling ================= */
      let heightCm = 0;

      if (vitals.heightUnit === "cm") {
        heightCm = parseFloat(vitals.heightCm) || 0;
      } else {
        const ft = parseFloat(vitals.heightFt) || 0;
        const inch = parseFloat(vitals.heightIn) || 0;
        heightCm = (ft * 12 + inch) * 2.54;

        // auto-fill cm for reference
        vitals.heightCm = heightCm ? Math.round(heightCm).toString() : "";
      }

      /* ================= Weight handling ================= */
      // IMPORTANT: app uses only weightKg input
      const weightKg = parseFloat(vitals.weightKg) || 0;

      /* ================= BMI calculation ================= */
      if (heightCm > 0 && weightKg > 0) {
        const heightM = heightCm / 100;
        vitals.bmi = (weightKg / (heightM * heightM)).toFixed(2);
      } else {
        vitals.bmi = "";
      }

      return {
        ...prev,
        vitals,
      };
    });
  };

  return (
    <>
      <div className="card">
        <h2 className="section-title">3. Examination / Vitals</h2>

        <div className="vitals-grid">
          <div className="vital-item">
            <label className="label">Height</label>

            {vitals.heightUnit === "cm" ? (
              <div className="temp-input-wrapper">
                <input
                  type="number"
                  className="input"
                  value={vitals.heightCm}
                  onChange={(e) =>
                    handleVitalChange("heightCm", e.target.value)
                  }
                  placeholder="170"
                />
                <button
                  type="button"
                  className="temp-unit-toggle"
                  onClick={() => handleVitalChange("heightUnit", "ft")}
                >
                  cm
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: "6px" }}>
                <input
                  type="number"
                  className="input"
                  style={{ flex: 1 }}
                  value={vitals.heightFt}
                  onChange={(e) =>
                    handleVitalChange("heightFt", e.target.value)
                  }
                  placeholder="ft"
                />
                <input
                  type="number"
                  className="input"
                  style={{ flex: 1 }}
                  value={vitals.heightIn}
                  onChange={(e) =>
                    handleVitalChange("heightIn", e.target.value)
                  }
                  placeholder="in"
                />
                <button
                  type="button"
                  className="temp-unit-toggle"
                  onClick={() => handleVitalChange("heightUnit", "cm")}
                >
                  ft
                </button>
              </div>
            )}
          </div>

          <div className="vital-item">
            <label className="label">Weight</label>

            <div className="temp-input-wrapper">
              <input
                type="text"
                className="input"
                value={weightInput}
                onChange={(e) => handleWeightChange(e.target.value)}
                placeholder={vitals.weightUnit === "kg" ? "65.0" : "143.3"}
              />

              <button
                type="button"
                className="temp-unit-toggle"
                onClick={toggleWeightUnit}
              >
                {vitals.weightUnit}
              </button>
            </div>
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
            {/* {vitals.bmi && (
              <div className="bmi-status">
                {parseFloat(vitals.bmi) < 18.5
                  ? "Underweight"
                  : parseFloat(vitals.bmi) < 25
                  ? "Normal"
                  : parseFloat(vitals.bmi) < 30
                  ? "Overweight"
                  : "Obese"}
              </div>
            )} */}
          </div>

          <div className="vital-item">
            <label className="label">BP (mmHg)</label>
            <input
              type="text"
              className="input"
              value={vitals.bp}
              onChange={(e) => {
                let value = e.target.value;

                // ✅ allow only digits and "/"
                value = value.replace(/[^0-9/]/g, "");

                // ✅ allow only one "/"
                if ((value.match(/\//g) || []).length > 1) return;

                handleVitalChange("bp", value);
              }}
              placeholder="e.g., 120/80"
            />
          </div>

          <div className="vital-item">
            <label className="label">Pulse</label>

            <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
              <input
                type="text"
                className="input"
                value={vitals.pulse?.split(" ")[0] || ""} // "72" extract karo
                onChange={(e) => {
                  let value = e.target.value;
                  if (!/^[0-9]*$/.test(value)) return;

                  // Current type extract karo (agar hai)
                  const currentType =
                    vitals.pulse?.split("/min ")[1] || "regular";

                  // Combined string banao
                  const combined = value ? `${value} /min ${currentType}` : "";
                  handleVitalChange("pulse", combined);
                }}
                placeholder="e.g. 72"
                style={{ maxWidth: "80px" }}
              />

              <span style={{ fontSize: "14px", color: "#666" }}>/min</span>

              <input
                type="text"
                className="input"
                list="pulse-suggestions"
                value={vitals.pulse?.split("/min ")[1]?.trim() || ""}
                onChange={(e) => {
                  const pulseValue = vitals.pulse?.split(" ")[0] || "";
                  const combined = pulseValue
                    ? `${pulseValue} /min ${e.target.value}`
                    : "";
                  handleVitalChange("pulse", combined);
                }}
                placeholder="regular"
                style={{ maxWidth: "120px" }}
              />

              <datalist id="pulse-suggestions">
                <option value="regular" />
                <option value="irregular" />
                <option value="weak" />
                <option value="bounding" />
                <option value="thready" />
              </datalist>
            </div>
          </div>

          <div className="vital-item">
            <label className="label">Temperature</label>

            <div className="temp-input-wrapper">
              <input
                type="number"
                className="input"
                value={vitals.temperature}
                onChange={(e) => handleTemperatureChange(e.target.value)}
                placeholder={vitals.temperatureUnit === "C" ? "36.5" : "98.6"}
              />

              <button
                type="button"
                className="temp-unit-toggle"
                onClick={toggleTemperatureUnit}
              >
                °{vitals.temperatureUnit}
              </button>
            </div>
          </div>

          <div className="vital-item">
            <label className="label">Respiration (breaths/min)</label>
            <input
              type="text"
              className="input"
              value={vitals.respiration}
              onChange={(e) => handleVitalChange("respiration", e.target.value)}
              placeholder="12-20"
            />
          </div>

          <div className="vital-item">
            <label className="label">SpO₂ (%)</label>

            <input
              type="text"
              className="input"
              value={vitals.spo2 ?? ""}
              onChange={(e) => handleVitalChange("spo2", e.target.value)}
              placeholder="95-100"
            />
          </div>
        </div>

        <div className="findings-container">
          <label className="label">Examination Findings</label>
          <textarea
            className="textarea"
            value={prescription.examinationFindings}
            onChange={(e) =>
              setPrescription((prev) => ({
                ...prev,
                examinationFindings: e.target.value,
              }))
            }
            placeholder="Detailed physical examination findings, observations, and clinical signs..."
            style={{ minHeight: "100px" }}
          />
        </div>
      </div>

      <style jsx>{`
        Examination / Vitals .card {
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
          margin-top: 4px;
          font-size: 0.85rem;
          font-weight: 600;
          color: #186476;
          padding: 0px 6px;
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
        .temp-input-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .temp-unit-toggle {
          background: #0ea5a4;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 6px 10px;
          font-weight: 600;
          cursor: pointer;
          min-width: 45px;
        }

        .temp-unit-toggle:hover {
          background: #0284c7;
        }

        .spo2-status {
          margin-top: 6px;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .spo2-normal {
          color: #16a34a;
        }

        .spo2-warning {
          color: #ca8a04;
        }

        .spo2-danger {
          color: #dc2626;
        }
      `}</style>
    </>
  );
};

export default VitalsSection;

// src/components/certificates/CertificateForm.jsx
import React from "react";

const CertificateForm = ({
  values,
  setValue,
  selectedType,
  setSelectedType,
  onGenerate,
  loading,
}) => {
  const handleChange = (key, value) => setValue(key, value);

  const handleDetailChange = (key, value) => {
    setValue("details", { ...values.details, [key]: value });
  };

  if (!values.details) values.details = {};

  return (
    <div className="certificate-form-container">
      <h3>Generate Medical Certificate</h3>

      {/* Certificate Type */}
      <div className="form-row">
        <label>Certificate Type <span className="req">*</span></label>
        <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
          <option value="">-- Select Type --</option>
          <option value="fitness">Fitness Certificate</option>
          <option value="preoperative_fitness">Pre-Operative Fitness</option>
          <option value="leave">Medical Leave</option>
          <option value="fit_to_resume">Fit to Resume Duty</option>
          <option value="illness">Illness (Student/Employee)</option>
          <option value="maternity">Maternity Certificate</option>
          <option value="surgical">Surgical Fitness</option>
          <option value="hospitalization">Hospitalization</option>
          <option value="covid_fit">COVID Recovery & Fit</option>
          <option value="vaccination">Vaccination Certificate</option>
          <option value="travel">Travel Fitness</option>
          <option value="insurance">Insurance Claim</option>
          <option value="other">Other</option>
        </select>
      </div>

      {/* Dynamic Form Fields */}
      {selectedType && (
        <div className="dynamic-form">

          {/* Father's Name & ID Proof */}
          {["fitness", "preoperative_fitness", "illness", "insurance", "vaccination", "hospitalization", "leave", "surgical", "maternity"].includes(selectedType) && (
            <div className="form-row">
              <label>Father's Name</label>
              <input value={values.fatherName || ""} onChange={(e) => handleChange("fatherName", e.target.value)} placeholder="Enter father's name" />
            </div>
          )}

          {["illness", "insurance", "vaccination", "hospitalization", "leave"].includes(selectedType) && (
            <div className="form-row">
              <label>ID Proof No.</label>
              <input value={values.idProofNo || ""} onChange={(e) => handleChange("idProofNo", e.target.value)} placeholder="Aadhaar / PAN / Roll No." />
            </div>
          )}

          {/* Fitness Certificate */}
          {selectedType === "fitness" && (
            <>
              <div className="form-row"><label>Exam Date</label><input type="date" value={values.details.examDate || ""} onChange={(e) => handleDetailChange("examDate", e.target.value)} /></div>
              <div className="form-row"><label>Height (cm)</label><input type="number" value={values.details.height || ""} onChange={(e) => handleDetailChange("height", e.target.value)} /></div>
              <div className="form-row"><label>Weight (kg)</label><input type="number" value={values.details.weight || ""} onChange={(e) => handleDetailChange("weight", e.target.value)} /></div>
              <div className="form-row"><label>BP</label><input value={values.details.bp || ""} onChange={(e) => handleDetailChange("bp", e.target.value)} placeholder="120/80" /></div>
              <div className="form-row"><label>Pulse</label><input type="number" value={values.details.pulse || ""} onChange={(e) => handleDetailChange("pulse", e.target.value)} /></div>

              <div className="form-row">
                <label>Vision</label>
                <div className="vision-grid">
                  <input placeholder="Left Eye" value={values.details.visionLeft || ""} onChange={(e) => handleDetailChange("visionLeft", e.target.value)} />
                  <input placeholder="Right Eye" value={values.details.visionRight || ""} onChange={(e) => handleDetailChange("visionRight", e.target.value)} />
                </div>
              </div>

              <div className="form-row"><label>Hearing</label><input value={values.details.hearing || ""} onChange={(e) => handleDetailChange("hearing", e.target.value)} placeholder="Normal" /></div>
              <div className="form-row"><label>Chest</label><input value={values.details.chest || ""} onChange={(e) => handleDetailChange("chest", e.target.value)} placeholder="Normal" /></div>
              <div className="form-row"><label>Purpose</label><input value={values.details.purpose || ""} onChange={(e) => handleDetailChange("purpose", e.target.value)} placeholder="Employment / Driving" /></div>

              <div className="form-row">
                <label>Address Details</label>
                <div className="address-grid">
                  <input placeholder="Village" value={values.details.village || ""} onChange={(e) => handleDetailChange("village", e.target.value)} />
                  <input placeholder="Post Office" value={values.details.po || ""} onChange={(e) => handleDetailChange("po", e.target.value)} />
                  <input placeholder="Police Station" value={values.details.ps || ""} onChange={(e) => handleDetailChange("ps", e.target.value)} />
                  <input placeholder="District" value={values.details.district || ""} onChange={(e) => handleDetailChange("district", e.target.value)} />
                  <input placeholder="State" value={values.details.state || ""} onChange={(e) => handleDetailChange("state", e.target.value)} />
                  <input placeholder="PIN" value={values.details.pin || ""} onChange={(e) => handleDetailChange("pin", e.target.value)} />
                </div>
              </div>
            </>
          )}

          {/* Leave / Illness / Fit to Resume */}
          {["leave", "fit_to_resume", "illness"].includes(selectedType) && (
            <>
              <div className="form-row"><label>Diagnosis</label><input value={values.details.diagnosis || ""} onChange={(e) => handleDetailChange("diagnosis", e.target.value)} /></div>
              <div className="form-row"><label>From Date</label><input type="date" value={values.details.fromDate || ""} onChange={(e) => handleDetailChange("fromDate", e.target.value)} /></div>
              <div className="form-row"><label>To Date</label><input type="date" value={values.details.toDate || ""} onChange={(e) => handleDetailChange("toDate", e.target.value)} /></div>
              <div className="form-row"><label>Rest Days</label><input type="number" value={values.details.restDays || ""} onChange={(e) => handleDetailChange("restDays", e.target.value)} /></div>

              {selectedType === "illness" && (
                <>
                  <div className="form-row"><label>Institute / Company</label><input value={values.details.institutionName || ""} onChange={(e) => handleDetailChange("institutionName", e.target.value)} /></div>
                  <div className="form-row"><label>Class / Roll No.</label><input value={values.details.classSection || ""} onChange={(e) => handleDetailChange("classSection", e.target.value)} /></div>
                </>
              )}
            </>
          )}

          {/* Maternity */}
          {selectedType === "maternity" && (
            <>
              <div className="form-row"><label>Pregnancy Weeks</label><input type="number" value={values.details.pregnancyWeeks || ""} onChange={(e) => handleDetailChange("pregnancyWeeks", e.target.value)} /></div>
              <div className="form-row"><label>Expected Delivery</label><input type="date" value={values.details.expectedDeliveryDate || ""} onChange={(e) => handleDetailChange("expectedDeliveryDate", e.target.value)} /></div>
              <div className="form-row"><label>Leave From</label><input type="date" value={values.details.maternityLeaveFrom || ""} onChange={(e) => handleDetailChange("maternityLeaveFrom", e.target.value)} /></div>
              <div className="form-row"><label>Leave To</label><input type="date" value={values.details.maternityLeaveTo || ""} onChange={(e) => handleDetailChange("maternityLeaveTo", e.target.value)} /></div>
            </>
          )}

          {/* COVID Fit */}
          {selectedType === "covid_fit" && (
            <>
              <div className="form-row"><label>Positive Date</label><input type="date" value={values.details.positiveDate || ""} onChange={(e) => handleDetailChange("positiveDate", e.target.value)} /></div>
              <div className="form-row"><label>Negative Date</label><input type="date" value={values.details.negativeDate || ""} onChange={(e) => handleDetailChange("negativeDate", e.target.value)} /></div>
              <div className="form-row"><label>Exam Date</label><input type="date" value={values.details.examinationDate || ""} onChange={(e) => handleDetailChange("examinationDate", e.target.value)} /></div>
              <div className="form-row"><label>Fitness Status</label>
                <select value={values.details.fitnessStatus || ""} onChange={(e) => handleDetailChange("fitnessStatus", e.target.value)}>
                  <option value="FIT">FIT</option>
                  <option value="NOT_FIT">NOT FIT</option>
                </select>
              </div>
              <div className="form-row"><label>Advice</label><textarea rows="3" value={values.details.advice || ""} onChange={(e) => handleDetailChange("advice", e.target.value)} /></div>
            </>
          )}

          {/* Vaccination */}
          {selectedType === "vaccination" && (
            <>
              <div className="form-row"><label>Vaccine Name</label><input value={values.details.vaccineName || ""} onChange={(e) => handleDetailChange("vaccineName", e.target.value)} /></div>
              <div className="form-row"><label>Dose No.</label><input type="number" value={values.details.doseNumber || ""} onChange={(e) => handleDetailChange("doseNumber", e.target.value)} /></div>
              <div className="form-row"><label>Batch No.</label><input value={values.details.batchNumber || ""} onChange={(e) => handleDetailChange("batchNumber", e.target.value)} /></div>
              <div className="form-row"><label>Vaccination Date</label><input type="date" value={values.details.vaccinationDate || ""} onChange={(e) => handleDetailChange("vaccinationDate", e.target.value)} /></div>
              <div className="form-row"><label>Next Dose</label><input type="date" value={values.details.nextDoseDate || ""} onChange={(e) => handleDetailChange("nextDoseDate", e.target.value)} /></div>
            </>
          )}

          {/* Travel */}
          {selectedType === "travel" && (
            <>
              <div className="form-row"><label>Purpose</label><input value={values.details.travelPurpose || ""} onChange={(e) => handleDetailChange("travelPurpose", e.target.value)} /></div>
              <div className="form-row"><label>Travel Date</label><input type="date" value={values.details.travelDate || ""} onChange={(e) => handleDetailChange("travelDate", e.target.value)} /></div>
              <div className="form-row"><label>Precautions</label><textarea rows="2" value={values.details.precautions || ""} onChange={(e) => handleDetailChange("precautions", e.target.value)} /></div>
            </>
          )}

          {/* Common: Place */}
          {["fitness", "leave", "maternity", "covid_fit", "travel", "illness", "hospitalization", "surgical", "preoperative_fitness", "insurance", "fit_to_resume"].includes(selectedType) && (
            <div className="form-row">
              <label>Place of Issue</label>
              <input value={values.details.place || "Indore"} onChange={(e) => handleDetailChange("place", e.target.value)} />
            </div>
          )}
        </div>
      )}

      <div className="btn-center">
        <button onClick={onGenerate} disabled={loading || !selectedType} className="generate-btn">
          {loading ? "Generating..." : "Generate Certificate"}
        </button>
      </div>

      {/* Beautiful Internal CSS */}
      <style jsx>{`
        .certificate-form-container {
          background: white;
          border-radius: 20px;
          padding: 28px;
          box-shadow: 0 10px 30px rgba(5,102,141,0.12);
          border: 1px solid #e3f2fd;
          max-width: 800px;
          margin: 0 auto;
        }

        .certificate-form-container h3 {
          text-align: center;
          color: #05668d;
          font-size: 1.9rem;
          margin-bottom: 24px;
          font-weight: 600;
        }

        .form-row {
          margin-bottom: 16px;
        }

        .form-row label {
          display: block;
          font-weight: 600;
          color: #2d3436;
          margin-bottom: 6px;
          font-size: 0.95rem;
        }

        .req { color: #e74c3c; }

        .form-row input,
        .form-row select,
        .form-row textarea {
          width: 100%;
          padding: 11px 14px;
          border: 2px solid #dfe6e9;
          border-radius: 10px;
          font-size: 0.95rem;
          background: #f8fdff;
          transition: all 0.2s;
        }

        .form-row input:focus,
        .form-row select:focus,
        .form-row textarea:focus {
          outline: none;
          border-color: #05668d;
          box-shadow: 0 0 0 3px rgba(5,102,141,0.18);
        }

        .vision-grid,
        .address-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .address-grid {
          grid-template-columns: repeat(3, 1fr);
        }

        .dynamic-form {
          margin-top: 10px;
        }

        .btn-center {
          text-align: center;
          margin-top: 28px;
        }

        .generate-btn {
          padding: 14px 48px;
          background: linear-gradient(135deg, #05668d, #0299d8);
          color: white;
          border: none;
          border-radius: 50px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 6px 15px rgba(5,102,141,0.3);
          transition: all 0.3s;
        }

        .generate-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(5,102,141,0.4);
        }

        .generate-btn:disabled {
          background: #b2bec3;
          cursor: not-allowed;
          transform: none;
        }

        @media (max-width: 768px) {
          .address-grid, .vision-grid {
            grid-template-columns: 1fr;
          }
          .certificate-form-container {
            padding: 20px;
            border-radius: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default CertificateForm;
import React, { useEffect } from "react";

const HospitalCertificate = ({ details, updateDetail, clinicDetails }) => {
  console.log("Clinic Details in HospitalCertificate 👉", clinicDetails);
  console.log("detailsppppp", details);

  useEffect(() => {
    if (clinicDetails?.clinicName && !details.hospitalName) {
      updateDetail("hospitalName", clinicDetails.clinicName);
    }
  }, [clinicDetails]);
  return (
    <div className="section">
      <h4>Hospital Admission / Discharge Certificate</h4>

      <div className="form-row">
        <label>Hospital Name</label>
        <input
          placeholder="Enter hospital name"
          value={details.hospitalName || ""}
          onChange={(e) => updateDetail("hospitalName", e.target.value)}
        />
      </div>

      <div className="row">
        <div className="form-row">
          <label>Admit Date</label>
          <input
            type="date"
            value={details.admissionDate || ""}
            max={details.dischargeDate || undefined}
            onChange={(e) => updateDetail("admissionDate", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Discharge Date</label>
          <input
            type="date"
            value={details.dischargeDate || ""}
            min={details.admissionDate || ""}
            onChange={(e) => updateDetail("dischargeDate", e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <label>Diagnosis</label>
        <textarea
          rows={2}
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Treatment Details</label>
        <textarea
          rows={3}
          value={details.treatmentDetails || ""}
          onChange={(e) => updateDetail("treatmentDetails", e.target.value)}
        />
      </div>

      <div className="form-row">
        <label>Certificate Purpose</label>
        <select
          value={details.certificatePurpose || ""}
          onChange={(e) => updateDetail("certificatePurpose", e.target.value)}
        >
          <option value="">Select purpose</option>
          <option value="insurance">Insurance</option>
          <option value="employer">Employer</option>
          <option value="legal">Legal</option>
          <option value="personal">Personal</option>
        </select>
      </div>
      <div className="form-row">
        <label>Remarks</label>
        <textarea
          rows={2}
          placeholder="Any additional remarks"
          value={details.remarks || ""}
          onChange={(e) => updateDetail("remarks", e.target.value)}
        />
      </div>
    </div>
  );
};

export default HospitalCertificate;

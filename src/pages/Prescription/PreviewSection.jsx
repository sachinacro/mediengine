// src/components/prescription/PreviewSection.jsx
import React from "react";

const PreviewSection = ({
  selectedPatient,
  clinicalHistory,
  vitals,
  investigations,
  diagnosis,
  prescriptionMedicines,
  writtenPrescription,
  treatmentPlan,
  followUp,
}) => {
  const formatTimings = (m) => {
    const t = [];
    if (m.morning === "1") t.push("Morning");
    if (m.afternoon === "1") t.push("Afternoon");
    if (m.evening === "1") t.push("Evening");
    if (m.night === "1") t.push("Night");
    return t.join(", ") || "—";
  };

  return (
    <div className="print-preview">
      <h1>Prescription</h1>
      <hr />
      <p><strong>Patient:</strong> {selectedPatient.name} ({selectedPatient.uhid})</p>
      <p><strong>Age/Gender:</strong> {selectedPatient.age}/{selectedPatient.gender}</p>
      <p><strong>Date:</strong> {new Date().toLocaleDateString("en-IN")}</p>

      <h3>Chief Complaint</h3>
      <p>{clinicalHistory.chiefComplaint || "—"}</p>

      <h3>Vitals</h3>
      <p>BP: {vitals.bp} | Pulse: {vitals.pulse} | Temp: {vitals.temperature}°F | SpO2: {vitals.spo2}%</p>

      <h3>Diagnosis</h3>
      <p><strong>Provisional:</strong> {diagnosis.provisional || "—"}</p>
      <p><strong>Final:</strong> {diagnosis.final || "—"}</p>

      <h3>Prescription</h3>
      {prescriptionMedicines.length > 0 ? (
        <ul>
          {prescriptionMedicines.map((m, i) => (
            <li key={i}>
              <strong>{m.brandName}</strong> {m.dose} — {formatTimings(m)} × {m.duration} {m.notes ? `(${m.notes})` : ""}
            </li>
          ))}
        </ul>
      ) : (
        <p>{writtenPrescription || "—"}</p>
      )}

      <h3>Treatment Plan</h3>
      <p><strong>Lifestyle:</strong> {treatmentPlan.lifestyleAdvice || "—"}</p>
      <p><strong>Procedures:</strong> {treatmentPlan.procedures || "—"}</p>
      <p><strong>Referrals:</strong> {treatmentPlan.referrals || "—"}</p>

      <h3>Follow Up</h3>
      <p>{followUp.notes || "—"} {followUp.nextAppointmentDate ? `on ${new Date(followUp.nextAppointmentDate).toLocaleDateString("en-IN")}` : ""}</p>

      <style jsx>{`
        .print-preview { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
        h1 { text-align: center; color: #186476; }
        h3 { margin-top: 16px; color: #025b84; border-bottom: 1px solid #eee; padding-bottom: 4px; }
        ul { padding-left: 20px; }
        hr { border: 1px solid #eee; margin: 16px 0; }
        @media print {
          body { margin: 0; }
          .print-preview { padding: 10mm; }
        }
      `}</style>
    </div>
  );
};

export default PreviewSection;
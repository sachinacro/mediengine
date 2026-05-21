// src/components/prescription/OutputSection.jsx
import React from "react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";

const API_BASE_URL = "https://api.mediscript.in/api";

const OutputSection = ({
  selectedPatient,
  clinicalHistory,
  vitals,
  investigations,
  diagnosis,
  prescriptionMedicines,
  writtenPrescription,
  treatmentPlan,
  followUp,
  isCreatingPrescription,
  setIsCreatingPrescription,
  clinicId,
  token,
  prescriptionRef,
}) => {
  const handleSave = async () => {
    if (!clinicId || !token) {
      toast.error("Missing clinic ID or token");
      console.log("Missing clinicId or token:", { clinicId, token });
      return;
    }
    if (!selectedPatient || (!selectedPatient.uhid && !selectedPatient.UHID)) {
      toast.error("No patient selected or missing UHID. Please select a patient.");
      console.log("Invalid selectedPatient:", selectedPatient);
      return;
    }
    if (!prescriptionMedicines.length && !writtenPrescription) {
      toast.error("Please add at least one medicine or a written prescription.");
      console.log("No medicines or written prescription provided");
      return;
    }
    setIsCreatingPrescription(true);
    try {
      const payload = {
        uhid: selectedPatient.uhid || selectedPatient.UHID,
        chiefComplaints: clinicalHistory?.chiefComplaint || "",
        hpi: clinicalHistory?.hpi || "",
        pastMedicalHistory: clinicalHistory?.pastMedical || "",
        pastSurgicalHistory: clinicalHistory?.pastSurgical || "",
        allergies: clinicalHistory?.allergies || "",
        vitals: {
          heightCm: parseFloat(vitals?.heightCm) || null,
          weightKg: parseFloat(vitals?.weightKg) || null,
          bmi: parseFloat(vitals?.bmi) || null,
          bp: vitals?.bp.match(/^\d{2,3}\/\d{2,3}$/) ? vitals?.bp : "120/80", // Default if invalid
          pulse: parseInt(vitals?.pulse) || null,
          temperature: parseFloat(vitals?.temperature) || null,
          respiration: parseInt(vitals?.respiration) || null,
          spo2: parseInt(vitals?.spo2) || null,
        },
        investigations: investigations?.reports || [],
        provisionalDiagnosis: diagnosis?.provisional || "",
        treatmentPlan: {
          prescribedMedicines: prescriptionMedicines.map((m) => ({
            name: m.brandName,
            dosage: m.dose,
            frequency: `${m.morning}-${m.afternoon}-${m.evening}-${m.night}`,
            duration: m.duration,
          })),
          lifestyleAdvice: typeof treatmentPlan?.lifestyleAdvice === "string" ? treatmentPlan.lifestyleAdvice : "",
          procedures: treatmentPlan?.procedures || "",
          referrals: treatmentPlan?.referrals || "",
        },
        followUp: {
          notes: followUp?.notes || "",
          investigations: followUp?.investigations || "",
          procedures: followUp?.procedures || "",
          referrals: followUp?.referrals || "",
          nextAppointmentDate: followUp?.nextAppointmentDate || null,
        },
      };
      console.log("Saving prescription with payload:", JSON.stringify(payload, null, 2));
      const { data } = await axiosInstance.post(
        `${API_BASE_URL}/doctor/prescriptions`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log("Prescription created:", data.data);
      toast.success("Prescription created successfully!");
      setIsCreatingPrescription(false);
    } catch (err) {
      console.error("Error creating prescription:", err.response?.data || err);
      toast.error(
        err.response?.data?.errors?.[0]?.msg || "Failed to create prescription. Check console for details."
      );
      setIsCreatingPrescription(false);
    }
  };

  return (
    <div className="output-section">
      <h2 className="section-title">Output Section</h2>
      <button
        className="btn primary-btn"
        onClick={handleSave}
        disabled={
          isCreatingPrescription ||
          !selectedPatient ||
          (!selectedPatient?.uhid && !selectedPatient?.UHID) ||
          (!prescriptionMedicines.length && !writtenPrescription)
        }
      >
        {isCreatingPrescription ? "Saving..." : "Save Prescription"}
      </button>

      <style jsx>{`
        .output-section {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 32px 28px;
          margin: 20px auto;
          max-width: 900px;
          border: 2px solid #1d9ad6;
          font-family: 'Times New Roman', Times, serif;
          transition: all 0.3s ease;
        }
        .output-section:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
        }
        .section-title {
          font-size: 1.8rem;
          font-weight: bold;
          color: #025b84;
          text-align: center;
          margin: 0 0 20px 0;
          border-bottom: 2px solid #1d9ad6;
          padding-bottom: 10px;
        }
        .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Times New Roman', Times, serif;
        }
        .btn.primary-btn {
          background: #186476;
          color: white;
          box-shadow: 0 4px 12px rgba(24, 100, 118, 0.3);
        }
        .btn.primary-btn:hover:not(:disabled) {
          background: #3fa3b9;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(63, 163, 185, 0.4);
        }
        .btn.primary-btn:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }
        @media print {
          .output-section {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default OutputSection;
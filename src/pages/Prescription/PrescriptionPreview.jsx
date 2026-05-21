// import React, { useState, useEffect } from 'react';
// import { v4 as uuidv4 } from "uuid";

// const PrescriptionPreview = React.forwardRef(
//   (
//     {
//       selectedPatient,
//       clinicalHistory,
//       vitals,
//       diagnosis,
//       prescriptionMedicines,
//       treatmentPlan,
//       followUp,
//       autoReminder,
//       customDays,
//       handlePrint,
//       handleWhatsApp,
//       handleEmail,
//       handleSave,
//     },
//     ref
//   ) => {
//     const prescriptionId = uuidv4().slice(0, 8);
//     const [settings, setSettings] = useState(null);
//     const [loading, setLoading] = useState(true);

//     const timestamp = new Date()
//       .toLocaleString("en-IN", {
//         timeZone: "Asia/Kolkata",
//         day: "2-digit",
//         month: "2-digit",
//         year: "numeric",
//         hour: "2-digit",
//         minute: "2-digit",
//         hour12: false,
//       })
//       .replace(",", "");

//     if (!selectedPatient) {
//       return (
//         <div style={{ textAlign: "center", padding: "20px", color: "#e74c3c" }}>
//           <em>No patient selected</em>
//         </div>
//       );
//     }

//     // ⭐⭐⭐ UPDATED API RESPONSE HERE ⭐⭐⭐
//     useEffect(() => {
//       const fetchPrescriptionSettings = async () => {
//         try {
//           const newResponse = {
//             ok: true,
//             settings: {
//               clinicId: "69204756a7271d3be595b34b",
//               header: {
//                 logo: "https://res.cloudinary.com/duo3aai8r/image/upload/v1763729460/mediscript/clinics/69204756a7271d3be595b34b/logos/logo_1763729458657.png",
//                 clinicName: "Mk clinic",
//                 doctorName: "Muskan",
//                 degree: "MBBS, md",
//                 specialization: "neroulogoy",
//                 regNumber: "nhi546778",
//                 address: "sdfghj",
//                 contact: "56785454678"
//               },
//               footer: {
//                 disclaimer: "This prescription is for medical use only.",
//                 timings: "",
//                 qrPayment: "https://res.cloudinary.com/duo3aai8r/image/upload/v1763729460/mediscript/clinics/69204756a7271d3be595b34b/payment_qr/paymentQR_1763729459599.png",
//                 qrFeedback: "https://res.cloudinary.com/duo3aai8r/image/upload/v1763729460/mediscript/clinics/69204756a7271d3be595b34b/feedback_qr/feedbackQR_1763729459602.png"
//               },
//               layout: {
//                 fontSize: "medium",
//                 language: "en",
//                 spacing: 1,
//                 margin: 10
//               },
//               options: {
//                 showGenericName: true,
//                 showBrandName: false,
//                 autoLifestyleAdvice: false
//               }
//             }
//           };

//           setSettings(newResponse.settings);
//           setLoading(false);
//         } catch (error) {
//           console.error("Error fetching prescription settings:", error);
//           setLoading(false);
//         }
//       };

//       fetchPrescriptionSettings();
//     }, []);
//     // ⭐⭐⭐ END OF UPDATED PART ⭐⭐⭐

//     if (loading) {
//       return (
//         <div style={{ textAlign: "center", padding: "40px" }}>
//           Loading prescription template...
//         </div>
//       );
//     }

//     if (!settings) {
//       return (
//         <div style={{ textAlign: "center", color: "red" }}>
//           Failed to load clinic settings.
//         </div>
//       );
//     }

//     const header = settings.header;
//     const footer = settings.footer;

//     return (
//       <div
//         ref={ref}
//         className="prescription-preview"
//         style={{
//           border: "1px solid #000",
//           padding: "15mm",
//           maxWidth: "210mm",
//           minHeight: "297mm",
//           margin: "10px auto",
//           fontFamily: "'Times New Roman', Times, serif",
//           fontSize: "10pt",
//           background: "#fff",
//           boxShadow: "0 4px 8px rgba(0,0,0,0.15)",
//           position: "relative",
//         }}
//       >

//         <style>{`
//           .prescription-preview {
//             position: relative;
//           }
//           .prescription-preview::before {
//             content: "City Health Clinic";
//             position: absolute;
//             top: 50%;
//             left: 50%;
//             transform: translate(-50%, -50%) rotate(-45deg);
//             font-size: 30pt;
//             color: rgba(0, 0, 0, 0.08);
//             pointer-events: none;
//             z-index: 0;
//           }
//           .prescription-preview h1 {
//             font-size: 16pt;
//             margin: 0 0 5px;
//             color: #1a3c5e;
//             font-weight: bold;
//           }
//           .prescription-preview h3 {
//             font-size: 12pt;
//             margin: 0 0 4px;
//             color: #333;
//             font-weight: bold;
//           }
//           .prescription-preview h4 {
//             font-size: 11pt;
//             margin: 10px 0 5px;
//             border-bottom: 1.5px solid #1a3c5e;
//             padding-bottom: 3px;
//             color: #1a3c5e;
//             font-weight: bold;
//           }
//           .prescription-preview p {
//             margin: 3px 0;
//             line-height: 1.4;
//             font-size: 10pt;
//             color: #333;
//           }
//           .prescription-preview table {
//             width: 100%;
//             border-collapse: collapse;
//             margin: 10px 0;
//             font-size: 9pt;
//           }
//           .prescription-preview th, .prescription-preview td {
//             border: 1px solid #1a3c5e;
//             padding: 6px;
//             text-align: left;
//             vertical-align: top;
//           }
//           .prescription-preview th {
//             background: #e6f0fa;
//             font-weight: bold;
//             color: #1a3c5e;
//           }
//           .prescription-preview .section {
//             margin-bottom: 12px;
//             page-break-inside: avoid;
//             position: relative;
//             z-index: 1;
//           }
//           .prescription-preview .grid {
//             display: grid;
//             grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
//             gap: 6px;
//           }
//           .prescription-preview .action-buttons {
//             display: flex;
//             gap: 8px;
//             flex-wrap: wrap;
//             margin-top: 15px;
//             justify-content: center;
//           }
//           .prescription-preview button {
//             background: #1a3c5e;
//             color: white;
//             border: none;
//             padding: 6px 12px;
//             cursor: pointer;
//             border-radius: 4px;
//             font-size: 9pt;
//             transition: background 0.3s ease;
//           }
//           .prescription-preview button:hover {
//             background: #145a6b;
//           }
//           @media print {
//             .prescription-preview {
//               border: none;
//               margin: 0;
//               padding: 10mm;
//               box-shadow: none;
//               min-height: 0;
//             }
//             .prescription-preview::before {
//               color: rgba(0, 0, 0, 0.05);
//             }
//             .prescription-preview .action-buttons {
//               display: none;
//             }
//             @page {
//               size: A5;
//               margin: 10mm;
//             }
//           }
//         `}</style>

//         {/* ===================== HEADER ===================== */}

//      <div
//   className="prescription-header section"
//   style={{
//     display: "flex",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     borderBottom: "2px solid #1a3c5e",
//     paddingBottom: "16px",
//     marginBottom: "20px",
//     fontFamily: "Arial, sans-serif",
//   }}
// >
//   {/* Left Section: Logo + Clinic Info */}
//   <div
//     style={{
//       display: "flex",
//       gap: "15px",
//       alignItems: "center",
//       flex: 1,
//     }}
//   >
//     {/* Logo */}
//     {header.logo && (
//       <img
//         src={header.logo}
//         alt="Clinic Logo"
//         style={{
//           width: "70px",
//           height: "70px",
//           objectFit: "contain",
//         }}
//       />
//     )}

//     {/* Clinic Info */}
//     <div>
//       <h1
//         style={{
//           margin: "0 0 6px 0",
//           color: "#1a3c5e",
//           fontSize: "26px",
//           fontWeight: "700",
//         }}
//       >
//         {header.clinicName}
//       </h1>

//       <p style={{ margin: "3px 0", fontSize: "14px" }}>{header.address}</p>
//       <p style={{ margin: "3px 0", fontSize: "14px" }}>Contact: +91 {header.contact}</p>
//       <p style={{ margin: "3px 0", fontSize: "13px", color: "#555" }}>
//         GSTIN: {header.gstin || "27AAAAA0000A1Z5"} | License: {header.license || "MH/MED/123456"}
//       </p>
//     </div>
//   </div>

//   {/* Doctor Info (Right Side) */}
//   <div style={{ textAlign: "right", minWidth: "250px" }}>
//     <h3
//       style={{
//         margin: "0 0 6px 0",
//         color: "#1a3c5e",
//         fontSize: "19px",
//         fontWeight: "600",
//       }}
//     >
//       {header.doctorName}, {header.degree}
//     </h3>

//     <p style={{ margin: "4px 0", fontSize: "14px" }}>{header.specialization}</p>
//     <p style={{ margin: "4px 0", fontSize: "14px" }}>Reg. No: {header.regNumber}</p>

//     <p
//       style={{
//         margin: "8px 0 0",
//         fontWeight: "bold",
//         color: "#1a3c5e",
//         fontSize: "15px",
//       }}
//     >
//       Prescription ID: {prescriptionId}
//     </p>
//   </div>
// </div>

//         {/* ================= PATIENT DETAILS ================= */}
//         <div className="patient-details section">
//           <h4>Patient Details</h4>

//           <div
//             className="grid"
//             style={{
//               display: "grid",
//               gridTemplateColumns: "1fr 1fr",
//               gap: "12px",
//             }}
//           >
//             <div>
//               <p><strong>Name:</strong> {selectedPatient.name}</p>
//               <p><strong>Age/Gender:</strong> {selectedPatient.age} / {selectedPatient.gender}</p>
//               <p><strong>UHID:</strong> {selectedPatient.UHID}</p>
//               <p><strong>Contact:</strong> {selectedPatient.contact}</p>
//             </div>

//             <div>
//               <p><strong>Address:</strong> {selectedPatient?.address?.locality}, {selectedPatient?.address?.city}</p>
//               <p><strong>Blood Group:</strong> {selectedPatient.bloodGroup}</p>
//               <p><strong>Allergies:</strong> {selectedPatient.allergies}</p>
//               <p><strong>Date & Time:</strong> {timestamp}</p>
//             </div>
//           </div>
//         </div>

//         {/* ================= CLINICAL HISTORY ================= */}
//         <div className="clinical-history section">
//           <h4>Clinical History</h4>
//           <p><strong>Chief Complaint:</strong> {clinicalHistory.chiefComplaint}</p>
//           <p><strong>Past Medical History:</strong> {clinicalHistory.pastMedicalHistory}</p>
//           <p><strong>Family History:</strong> {clinicalHistory.familyHistory}</p>
//         </div>

//         {/* ================= VITALS ================= */}
//         <div className="vitals section">
//           <h4>Examination / Vitals</h4>

//           <div className="grid">
//             <p><strong>BP:</strong> {vitals.bp}</p>
//             <p><strong>Pulse:</strong> {vitals.pulse} bpm</p>
//             <p><strong>Temp:</strong> {vitals.temp} °C</p>
//             <p><strong>Resp:</strong> {vitals.respiration} breaths/min</p>
//             <p><strong>SpO2:</strong> {vitals.spo2}%</p>
//             <p style={{ gridColumn: "span 2" }}><strong>Findings:</strong> {vitals.findings}</p>
//           </div>
//         </div>

//         {/* ================= DIAGNOSIS ================= */}
//         <div className="diagnosis section">
//           <h4>Diagnosis</h4>
//           <p><strong>Provisional:</strong> {diagnosis.provisional}</p>
//           <p><strong>Final:</strong> {diagnosis.final}</p>
//         </div>

//         {/* ================= PRESCRIPTION ================= */}
//         <div className="prescription section">
//           <h4>Rx (Prescription)</h4>

//           {prescriptionMedicines.length > 0 ? (
//             <table>
//               <thead>
//                 <tr>
//                   <th>#</th>
//                   <th>Brand</th>
//                   <th>Generic</th>
//                   <th>Route</th>
//                   <th>Dose</th>
//                   <th>Timing</th>
//                   <th>Duration</th>
//                   <th>Notes</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {prescriptionMedicines.map((med, i) => (
//                   <tr key={i}>
//                     <td>{i + 1}</td>
//                     <td>{med.brandName}</td>
//                     <td>{med.genericName}</td>
//                     <td>{med.route}</td>
//                     <td>{med.dose}</td>
//                     <td>{med.morning}-{med.afternoon}-{med.evening}-{med.night}</td>
//                     <td>{med.duration}</td>
//                     <td>{med.notes}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           ) : (
//             <p><em>No medicines prescribed</em></p>
//           )}
//         </div>

//         {/* ================= TREATMENT PLAN ================= */}
//         <div className="treatment-plan section">
//           <h4>Treatment Plan</h4>
//           <p><strong>Lifestyle Advice:</strong> {treatmentPlan.lifestyleAdvice}</p>
//           <p><strong>Procedures:</strong> {treatmentPlan.procedures}</p>
//           <p><strong>Referrals:</strong> {treatmentPlan.referrals}</p>
//         </div>

//         {/* ================= FOLLOW UP ================= */}
//         <div className="follow-up section">
//           <h4>Follow-up</h4>
//           <p><strong>Notes:</strong> {followUp.notes}</p>
//           <p><strong>Investigations:</strong> {followUp.investigations}</p>
//           <p><strong>Procedures:</strong> {followUp.procedures}</p>
//           <p><strong>Referrals:</strong> {followUp.referrals}</p>
//           <p><strong>Next Appointment:</strong> {followUp.nextAppointment}</p>
//           <p>
//             <strong>Reminders:</strong>{" "}
//             {autoReminder === "none"
//               ? "None"
//               : autoReminder === "custom"
//               ? `Every ${customDays} days`
//               : `Every ${autoReminder}`}
//           </p>
//         </div>

//         {/* ===================== FOOTER ===================== */}
//         <div
//           className="prescription-footer section"
//           style={{
//             borderTop: "1.5px solid #1a3c5e",
//             paddingTop: "16px",
//             marginTop: "30px",
//             display: "flex",
//             justifyContent: "space-between",
//             alignItems: "flex-end",
//             fontSize: "10pt",
//             color: "#333",
//             fontFamily: "Arial, sans-serif",
//           }}
//         >
//           <div style={{ flex: 1 }}>
//             <p><strong>Disclaimer:</strong> {footer.disclaimer}</p>
//             {footer.timings && (
//               <p><strong>Clinic Timings:</strong> {footer.timings}</p>
//             )}
//           </div>

//           {footer.qrFeedback && (
//             <div style={{ textAlign: "center", margin: "0 20px" }}>
//               <img
//                 src={footer.qrFeedback}
//                 alt="Feedback"
//                 style={{ width: "80px", height: "80px", border: "1px solid #ddd" }}
//               />
//               <p style={{ margin: "6px 0 0", fontSize: "8pt", color: "#666" }}>Scan for Feedback</p>
//             </div>
//           )}

//           <div style={{ textAlign: "right", minWidth: "170px" }}>
//             <p style={{ margin: "0 0 8px 0", fontWeight: "bold", color: "#1a3c5e" }}>
//               {header.doctorName}
//             </p>

//             <div
//               style={{
//                 borderTop: "1px solid #1a3c5e",
//                 width: "160px",
//                 marginLeft: "auto",
//                 paddingTop: "8px",
//               }}
//             ></div>

//             <p style={{ fontSize: "8pt", color: "#666" }}>Doctor's Signature & Seal</p>
//           </div>
//         </div>

//         {/* ================= ACTION BUTTONS ================= */}
//         <div className="action-buttons">
//           <button onClick={handlePrint}>🖨 Print</button>
//           <button onClick={handleWhatsApp}>📱 WhatsApp</button>
//           <button onClick={handleEmail}>📧 Email</button>
//           <button onClick={handleSave}>💾 Save</button>
//         </div>
//       </div>
//     );
//   }
// );

// export default PrescriptionPreview;

import React, { useEffect, useState, forwardRef } from "react";
import { v4 as uuidv4 } from "uuid";
import axiosInstance from "../../utils/axiosInstance"; // adjust path if necessary

const API_BASE_URL = "https://api.mediscript.in/api";

const PrescriptionPreview = forwardRef((props, ref) => {
  const {
    prescriptionId,
    selectedPatient,
    clinicalHistory = {},
    vitals = {},
    diagnosis = {},
    prescriptionMedicines = [],
    writtenPrescription = "",
    treatmentPlan = {},
    followUp = {},
    handlePrint,
    handleWhatsApp,
    handleEmail,
    handleSave,
    token,
    clinicId,
    autoReminder,
    customDays,
  } = props;

  console.log("PrescriptionPreview ID:", prescriptionId);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchPrescriptionSettings = async () => {
      setLoading(true);
      try {
        if (!clinicId || !token) {
          // don't fail loudly; show default placeholder
          if (mounted) {
            setSettings(null);
            setLoading(false);
          }
          return;
        }

        const res = await axiosInstance.get(
          `${API_BASE_URL}/prescription-setting/${clinicId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // API may wrap settings in res.data.settings or res.data.data etc.
        const payload =
          res.data?.settings ?? res.data?.data ?? res.data ?? null;

        if (mounted) {
          setSettings(payload);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to fetch prescription settings:", err);
        if (mounted) {
          setSettings(null);
          setLoading(false);
        }
      }
    };

    fetchPrescriptionSettings();

    return () => {
      mounted = false;
    };
  }, [clinicId, token]);

  // Local timestamp in Asia/Kolkata
  const timestamp = new Date()
    .toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
    .replace(",", "");

  // Helper to safely read deep props with fallback
  const H = settings?.header ?? {};
  const F = settings?.footer ?? {};
  const L = settings?.layout ?? {};
  const O = settings?.options ?? {};

  // When no patient is selected, show gentle message
  if (!selectedPatient) {
    return (
      <div style={{ textAlign: "center", padding: 20, color: "#e74c3c" }}>
        <em>No patient selected</em>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 40 }}>
        Loading prescription template...
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="prescription-preview"
      style={{
        border: "1px solid #000",
        padding: "15mm",
        maxWidth: "210mm",
        minHeight: "297mm",
        margin: "10px auto",
        fontFamily: "'Times New Roman', Times, serif",
        fontSize:
          L?.fontSize === "large"
            ? "12pt"
            : L?.fontSize === "small"
            ? "9pt"
            : "10pt",
        background: "#fff",
        boxShadow: "0 4px 8px rgba(0,0,0,0.15)",
        position: "relative",
      }}
    >
      <style>{`
        .prescription-preview { position: relative; }
        .prescription-preview::before {
          content: "${H?.clinicName ?? ""}";
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-45deg);
          font-size: 30pt;
          color: rgba(0, 0, 0, 0.04);
          pointer-events: none;
          z-index: 0;
        }
        .prescription-preview h1 { font-size: 16pt; margin: 0 0 5px; color: #1a3c5e; font-weight: bold; }
        .prescription-preview h4 { font-size: 11pt; margin: 10px 0 5px; border-bottom: 1.5px solid #1a3c5e; padding-bottom: 3px; color: #1a3c5e; font-weight: bold; }
        .prescription-preview p { margin: 3px 0; line-height: 1.4; font-size: 10pt; color: #333; }
        .prescription-preview table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 9pt; }
        .prescription-preview th, .prescription-preview td { border: 1px solid #1a3c5e; padding: 6px; text-align: left; vertical-align: top; }
        .prescription-preview th { background: #e6f0fa; font-weight: bold; color: #1a3c5e; }
        .prescription-preview .section { margin-bottom: 12px; page-break-inside: avoid; position: relative; z-index: 1; }
        .prescription-preview .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 6px; }
        .prescription-preview .action-buttons { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 15px; justify-content: center; }
        .prescription-preview button { background: #1a3c5e; color: white; border: none; padding: 6px 12px; cursor: pointer; border-radius: 4px; font-size: 9pt; transition: background 0.3s ease; }
        .prescription-preview button:hover { background: #145a6b; }
        @media print {
          .prescription-preview { border: none; margin: 0; padding: 10mm; box-shadow: none; min-height: 0; }
          .prescription-preview::before { color: rgba(0, 0, 0, 0.03); }
          .prescription-preview .action-buttons { display: none; }
          @page { size: A5; margin: 10mm; }
        }
      `}</style>

      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          borderBottom: H ? "2px solid #1a3c5e" : "none",
          paddingBottom: 12,
          marginBottom: 20,
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ flex: 1 }}>
          {H?.logo && (
            <img
              src={H.logo}
              alt="Clinic Logo"
              style={{
                width: 80,
                height: 80,
                objectFit: "contain",
                marginRight: 15,
              }}
            />
          )}
          {H?.clinicName && (
            <h1
              style={{
                margin: "0 0 8px 0",
                color: "#1a3c5e",
                fontSize: "22px",
              }}
            >
              {H.clinicName}
            </h1>
          )}
          {H?.address && (
            <p style={{ margin: "4px 0", fontSize: "14px" }}>{H.address}</p>
          )}
          {H?.contact && (
            <p style={{ margin: "4px 0", fontSize: "14px" }}>
              Contact: {H.contact}
            </p>
          )}
          {H?.additionalInfo && (
            <p style={{ margin: "4px 0", fontSize: "13px", color: "#555" }}>
              {H.additionalInfo}
            </p>
          )}
        </div>

        <div style={{ textAlign: "right" }}>
          {(H?.doctorName || H?.degree) && (
            <h3
              style={{
                margin: "0 0 6px 0",
                color: "#1a3c5e",
                fontSize: "18px",
              }}
            >
              {H?.doctorName}
              {H?.degree ? `, ${H.degree}` : ""}
            </h3>
          )}
          {H?.specialization && (
            <p style={{ margin: "4px 0", fontSize: "14px" }}>
              {H.specialization}
            </p>
          )}
          {H?.regNumber && (
            <p style={{ margin: "4px 0", fontSize: "14px" }}>
              Reg. No: {H.regNumber}
            </p>
          )}
          <p
            style={{
              margin: "8px 0 0",
              fontWeight: "bold",
              color: "#1a3c5e",
              fontSize: "14px",
            }}
          >
            Prescription ID: {prescriptionId || "Draft"}
          </p>
        </div>
      </div>

      {/* PATIENT DETAILS */}
      <div className="patient-details section">
        <h4>Patient Details</h4>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <div>
            {selectedPatient?.name && (
              <p>
                <strong>Name:</strong> {selectedPatient.name}
              </p>
            )}
            {(selectedPatient?.age || selectedPatient?.gender) && (
              <p>
                <strong>Age/Gender:</strong> {selectedPatient.age ?? "—"} /{" "}
                {selectedPatient.gender ?? "—"}
              </p>
            )}
            {selectedPatient?.uhid && (
              <p>
                <strong>UHID:</strong> {selectedPatient.uhid}
              </p>
            )}
            {(selectedPatient?.phone || selectedPatient?.email) && (
              <p>
                <strong>Contact:</strong> {selectedPatient.phone ?? "—"}{" "}
                {selectedPatient.email ? `| ${selectedPatient.email}` : ""}
              </p>
            )}
          </div>
          <div>
            {selectedPatient?.address && (
              <p>
                <strong>Address:</strong>{" "}
                {typeof selectedPatient.address === "string"
                  ? selectedPatient.address
                  : [
                      selectedPatient.address?.locality,
                      selectedPatient.address?.city,
                    ]
                      .filter(Boolean)
                      .join(", ")}
              </p>
            )}
            {selectedPatient?.bloodGroup && (
              <p>
                <strong>Blood Group:</strong> {selectedPatient.bloodGroup}
              </p>
            )}
            {selectedPatient?.allergies && (
              <p>
                <strong>Allergies:</strong> {selectedPatient.allergies}
              </p>
            )}
            <p>
              <strong>Date & Time:</strong> {timestamp}
            </p>
          </div>
        </div>
      </div>

      {/* CLINICAL HISTORY (render only if values present) */}
      {(clinicalHistory?.chiefComplaint ||
        clinicalHistory?.pastMedical ||
        clinicalHistory?.family) && (
        <div className="clinical-history section">
          <h4>Clinical History</h4>
          {clinicalHistory?.chiefComplaint && (
            <p>
              <strong>Chief Complaint:</strong> {clinicalHistory.chiefComplaint}
            </p>
          )}
          {clinicalHistory?.hpi && (
            <p>
              <strong>HPI:</strong> {clinicalHistory.hpi}
            </p>
          )}
          {clinicalHistory?.pastMedical && (
            <p>
              <strong>Past Medical History:</strong>{" "}
              {clinicalHistory.pastMedical}
            </p>
          )}
          {clinicalHistory?.pastSurgical && (
            <p>
              <strong>Past Surgical History:</strong>{" "}
              {clinicalHistory.pastSurgical}
            </p>
          )}
          {clinicalHistory?.family && (
            <p>
              <strong>Family History:</strong> {clinicalHistory.family}
            </p>
          )}
          {clinicalHistory?.allergies && (
            <p>
              <strong>Allergies:</strong> {clinicalHistory.allergies}
            </p>
          )}
        </div>
      )}

      {/* VITALS (render only if any present) */}
      {(vitals?.bp ||
        vitals?.pulse ||
        vitals?.temperature ||
        vitals?.respiration ||
        vitals?.spo2 ||
        vitals?.findings) && (
        <div className="vitals section">
          <h4>Examination / Vitals</h4>
          <div
            className="grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 8,
            }}
          >
            {vitals?.bp && (
              <p>
                <strong>BP:</strong> {vitals.bp}
              </p>
            )}
            {vitals?.pulse !== undefined && (
              <p>
                <strong>Pulse:</strong> {vitals.pulse}{" "}
                {vitals.pulse ? "bpm" : ""}
              </p>
            )}
            {vitals?.temperature && (
              <p>
                <strong>Temp:</strong> {vitals.temperature} °C
              </p>
            )}
            {vitals?.respiration && (
              <p>
                <strong>Resp:</strong> {vitals.respiration} breaths/min
              </p>
            )}
            {vitals?.spo2 && (
              <p>
                <strong>SpO2:</strong> {vitals.spo2}%
              </p>
            )}
            {vitals?.findings && (
              <p style={{ gridColumn: "1 / -1" }}>
                <strong>Findings:</strong> {vitals.findings}
              </p>
            )}
          </div>
        </div>
      )}

      {/* DIAGNOSIS */}
      {(diagnosis?.provisional || diagnosis?.final) && (
        <div className="diagnosis section">
          <h4>Diagnosis</h4>
          {diagnosis?.provisional && (
            <p>
              <strong>Provisional:</strong> {diagnosis.provisional}
            </p>
          )}
          {diagnosis?.final && (
            <p>
              <strong>Final:</strong> {diagnosis.final}
            </p>
          )}
        </div>
      )}

      {/* PRESCRIPTION */}
      <div className="prescription section">
        <h4>Rx (Prescription)</h4>

        {prescriptionMedicines && prescriptionMedicines.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>#</th>
                {O?.showBrandName !== false && <th>Brand</th>}
                {O?.showGenericName !== false && <th>Generic</th>}
                <th>Route</th>
                <th>Dose</th>
                <th>Timing</th>
                <th>Duration</th>
                <th>Notes</th>
              </tr>
            </thead>

            <tbody>
              {prescriptionMedicines.map((med, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  {O?.showBrandName !== false && (
                    <td>{med.brandName || "—"}</td>
                  )}
                  {O?.showGenericName !== false && (
                    <td>{med.genericName || "—"}</td>
                  )}
                  <td>{med.route || "Oral"}</td>
                  <td>{med.dose || "—"}</td>
                  <td>
                    {[med.morning, med.afternoon, med.evening, med.night]
                      .filter(Boolean)
                      .join("-") || "—"}
                  </td>
                  <td>{med.duration || "—"}</td>
                  <td>{med.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : writtenPrescription ? (
          <p>{writtenPrescription}</p>
        ) : (
          <p>
            <em>No medicines prescribed</em>
          </p>
        )}
      </div>

      {/* TREATMENT PLAN */}
      {(treatmentPlan?.lifestyleAdvice ||
        treatmentPlan?.procedures ||
        treatmentPlan?.referrals) && (
        <div className="treatment-plan section">
          <h4>Treatment Plan</h4>
          {treatmentPlan?.lifestyleAdvice && (
            <p>
              <strong>Lifestyle Advice:</strong> {treatmentPlan.lifestyleAdvice}
            </p>
          )}
          {treatmentPlan?.procedures && (
            <p>
              <strong>Procedures:</strong> {treatmentPlan.procedures}
            </p>
          )}
          {treatmentPlan?.referrals && (
            <p>
              <strong>Referrals:</strong> {treatmentPlan.referrals}
            </p>
          )}
        </div>
      )}

      {/* FOLLOW-UP */}
      {(followUp?.notes ||
        followUp?.investigations ||
        followUp?.procedures ||
        followUp?.referrals ||
        followUp?.nextAppointmentDate ||
        followUp?.frequency) && (
        <div className="follow-up section">
          <h4>Follow-up</h4>
          {followUp?.notes && (
            <p>
              <strong>Notes:</strong> {followUp.notes}
            </p>
          )}
          {followUp?.investigations && (
            <p>
              <strong>Investigations:</strong> {followUp.investigations}
            </p>
          )}
          {followUp?.procedures && (
            <p>
              <strong>Procedures:</strong> {followUp.procedures}
            </p>
          )}
          {followUp?.referrals && (
            <p>
              <strong>Referrals:</strong> {followUp.referrals}
            </p>
          )}
          {followUp?.nextAppointmentDate && (
            <p>
              <strong>Next Appointment:</strong> {followUp.nextAppointmentDate}
            </p>
          )}
          {followUp?.frequency && (
            <p>
              <strong>Frequency:</strong> {followUp.frequency}
            </p>
          )}
          <p>
            <strong>Reminders:</strong>{" "}
            {autoReminder === "none"
              ? "None"
              : autoReminder === "custom"
              ? `Every ${customDays} days`
              : autoReminder
              ? `Every ${autoReminder}`
              : "—"}
          </p>
        </div>
      )}

      {/* FOOTER */}
      <div
        style={{
          borderTop: F ? "1.5px solid #1a3c5e" : "none",
          paddingTop: 16,
          marginTop: 30,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          fontSize: "10pt",
          color: "#333",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ flex: 1 }}>
          {F?.disclaimer && (
            <p>
              <strong>Disclaimer:</strong> {F.disclaimer}
            </p>
          )}
          {F?.timings && (
            <p>
              <strong>Clinic Timings:</strong> {F.timings}
            </p>
          )}
          {F?.other && <p>{F.other}</p>}
        </div>

        {F?.qrFeedback && (
          <div style={{ textAlign: "center", margin: "0 20px" }}>
            <img
              src={F.qrFeedback}
              alt="Feedback"
              style={{ width: 80, height: 80, border: "1px solid #ddd" }}
            />
            <p style={{ margin: "6px 0 0", fontSize: "8pt", color: "#666" }}>
              Scan for Feedback
            </p>
          </div>
        )}

        <div style={{ textAlign: "right", minWidth: 170 }}>
          {H?.doctorName && (
            <p
              style={{
                margin: "0 0 8px 0",
                fontWeight: "bold",
                color: "#1a3c5e",
              }}
            >
              {H.doctorName}
            </p>
          )}
          <div
            style={{
              borderTop: "1px solid #1a3c5e",
              width: 160,
              marginLeft: "auto",
              paddingTop: 8,
            }}
          />
          <p style={{ fontSize: "8pt", color: "#666" }}>
            Doctor's Signature & Seal
          </p>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="action-buttons" style={{ marginTop: 12 }}>
        {typeof handlePrint === "function" && (
          <button onClick={handlePrint}>🖨️ Print</button>
        )}
        {typeof handleWhatsApp === "function" && (
          <button onClick={handleWhatsApp}>📱 WhatsApp</button>
        )}
        {typeof handleEmail === "function" && (
          <button onClick={handleEmail}>📧 Email</button>
        )}
        {typeof handleSave === "function" && (
          <button onClick={handleSave}>💾 Save</button>
        )}
      </div>
    </div>
  );
});

export default PrescriptionPreview;

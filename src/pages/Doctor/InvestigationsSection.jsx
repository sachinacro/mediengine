// // src/components/prescription/InvestigationsSection.jsx
// import React, { useEffect, useState } from "react";
// import axiosInstance from "../../utils/axiosInstance";
// import { useParams, useSearchParams } from "react-router-dom";
// import { toast } from "react-toastify";

// const InvestigationsSection = ({ prescription, setPrescription }) => {
//   const [labsText, setLabsText] = useState("");
//   const [imagingText, setImagingText] = useState("");
//   const [searchParams] = useSearchParams();
//   const patientId = searchParams.get("patientId");
//   const clinicId = localStorage.getItem("selectedClinicId");
//   const token = localStorage.getItem("token");

//   console.log(
//     "FULL prescription object:",
//     JSON.parse(JSON.stringify(prescription)),
//   );
//   // text → investigations array
//   const buildInvestigations = (labs, imaging) => {
//     const labsArr = labs
//       .split(",")
//       .map((v) => v.trim())
//       .filter(Boolean)
//       .map((name) => ({
//         type: "Lab",
//         name,
//         result: "",
//         recommendation: "",
//       }));

//     const imagingArr = imaging
//       .split(",")
//       .map((v) => v.trim())
//       .filter(Boolean)
//       .map((name) => ({
//         type: "Imaging",
//         name,
//         result: "",
//         recommendation: "",
//       }));

//     return [...labsArr, ...imagingArr];
//   };

//   useEffect(() => {
//     if (!prescription?.investigations?.length) {
//       setLabsText("");
//       setImagingText("");
//       return;
//     }

//     const labs = prescription.investigations
//       .filter((i) => i.type === "Lab")
//       .map((i) => i.name)
//       .join(", ");

//     const imaging = prescription.investigations
//       .filter((i) => i.type === "Imaging")
//       .map((i) => i.name)
//       .join(", ");

//     setLabsText(labs);
//     setImagingText(imaging);
//   }, [prescription.investigations]);

//   console.log("Investigations (parent):", prescription.investigations);

//   console.log("labsText", labsText);

//   return (
//     <>
//       <div className="card">
//         <h2 className="section-title">4. Investigations</h2>

//         <div className="form-group">
//           <div>
//             <label className="label">Labs Advised</label>
//             <textarea
//               className="textarea"
//               value={labsText}
//               onChange={(e) => setLabsText(e.target.value)}
//               onBlur={() =>
//                 setPrescription((prev) => ({
//                   ...prev,
//                   investigations: buildInvestigations(labsText, imagingText),
//                 }))
//               }
//               placeholder="HbA1c, CBC, LFT, KFT"
//             />
//           </div>

//           <div>
//             <label className="label">Imaging Advised</label>
//             <textarea
//               className="textarea"
//               value={imagingText}
//               onChange={(e) => setImagingText(e.target.value)}
//               placeholder="X-ray Chest, MRI Brain"
//             />
//           </div>
//         </div>

//         {prescription.investigations?.length > 0 && (
//           <div className="reports-list">
//             <h3 className="sub-section-title">Investigations Advised</h3>
//             <ul>
//               {prescription.investigations.map((inv, i) => (
//                 <li key={i}>
//                   <strong>{inv.type}</strong> {inv.name}
//                 </li>
//               ))}
//             </ul>
//           </div>
//         )}

//         <button className="btn-1" onClick={handlePending}>
//           Report Pending
//         </button>
//       </div>

//       <style jsx>{`
//         .card {
//           background: #fff;
//           border-radius: 18px;
//           padding: 30px;
//           box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
//         }
//         .btn-1 {
//           background: linear-gradient(135deg, #0d6efd, #0aa2c0);
//           color: #ffffff;
//           border: none;
//           padding: 12px 22px;
//           border-radius: 12px;
//           margin-top: 10px;
//           font-size: 15px;
//           font-weight: 600;
//           cursor: pointer;
//           box-shadow: 0 6px 16px rgba(13, 110, 253, 0.35);
//           transition: all 0.25s ease;
//           display: inline-flex;
//           align-items: center;
//           gap: 8px;
//         }

//         /* Hover */
//         .btn-1:hover {
//           background: linear-gradient(135deg, #0b5ed7, #0891b2);
//           transform: translateY(-2px);
//           box-shadow: 0 10px 22px rgba(13, 110, 253, 0.45);
//         }

//         /* Active (click) */
//         .btn-1:active {
//           transform: translateY(0);
//           box-shadow: 0 4px 10px rgba(13, 110, 253, 0.35);
//         }

//         /* Disabled state */
//         .btn-1:disabled {
//           background: #b6d4fe;
//           color: #f1f5f9;
//           cursor: not-allowed;
//           box-shadow: none;
//           transform: none;
//         }
//         .button-wrapper {
//           display: flex;
//           justify-content: flex-end;
//         }
//       `}</style>
//     </>
//   );
// };

// export default InvestigationsSection;

// src/components/prescription/InvestigationsSection.jsx

import axiosInstance from "../../utils/axiosInstance";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";

const InvestigationsSection = ({
  prescription,
  setPrescription,
  handleFileUpload,
  handleDropboxUpload,
}) => {
  const [searchParams] = useSearchParams();
  const patientId = searchParams.get("patientId");
  const clinicId = localStorage.getItem("selectedClinicId");
  const token = localStorage.getItem("token");
  const getValue = (type) => {
    console.log("type", type);
    const inv = prescription.investigations?.[0]?.name;
    if (!inv || typeof inv !== "object") return "";

    if (type === "Lab") {
      return inv.lab || "";
    }

    if (type === "Imaging") {
      return inv.imaging || "";
    }

    return "";
  };

  const updateInvestigation = (type, value) => {
    setPrescription((prev) => {
      const existing = prev.investigations?.[0]?.name || {};

      const updatedName = {
        ...existing,
        ...(type === "Lab" ? { lab: value } : { imaging: value }),
      };

      return {
        ...prev,
        investigations: [
          {
            name: updatedName,
          },
        ],
      };
    });
  };

  const handlePending = async () => {
    try {
      const res = await axiosInstance.patch(
        `/api/reception/${patientId}/mark-pending-reports?clinicId=${clinicId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`, // ya jo bhi token hai
          },
        },
      );
      toast.info("Patient report has been pending");
    } catch (error) {
      console.log("Error", error);
      toast.error("No active consultation found for this patient");
    }
  };

  return (
    <div className="card">
      <h2 className="section-title">4. Investigations</h2>

      <div className="form-group">
        <div>
          <label className="label">Labs Advised</label>
          <textarea
            className="textarea"
            value={getValue("Lab")}
            onChange={(e) => updateInvestigation("Lab", e.target.value)}
            placeholder="HbA1c, FBS/PPBS, Lipid profile, CBC, LFT, KFT, TSH..."
          />
        </div>

        <div>
          <label className="label">Imaging Advised</label>
          <textarea
            className="textarea"
            value={getValue("Imaging")}
            onChange={(e) => updateInvestigation("Imaging", e.target.value)}
            placeholder="X-ray Chest, USG Abdomen, 2D Echo, ECG, MRI Brain..."
          />
        </div>
      </div>

      {/* Upload section same rahega */}
      {/* <div className="upload-section">
        <label className="label">Upload Reports (PDF/Image)</label>
        <input
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          className="file-input"
          onChange={handleFileUpload}
        />

        <button
          className="dropbox-button"
          onClick={() =>
            window.Dropbox.choose({
              success: handleDropboxUpload,
              cancel: () => {},
              linkType: "direct",
              multiselect: true,
              extensions: [".pdf", ".jpg", ".jpeg", ".png"],
            })
          }
        >
          Upload from Dropbox
        </button>
      </div> */}

      <button className="btn-1" onClick={handlePending}>
        Report Pending
      </button>
    </div>
  );
};

export default InvestigationsSection;

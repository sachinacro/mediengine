// // src/pages/ClinicPage.jsx
// import React, { useState, useEffect } from "react";
// import { FaBars } from "react-icons/fa";
// import { useSelector, useDispatch } from "react-redux";
// import { useLocation, useParams, useNavigate } from "react-router-dom";

// import DoctorSidebar from "./DoctorSidebar";
// import ClinicProfile from "./Tabs/ClinicProfile";
// import DoctorDetails from "./Tabs/DoctorDetails";
// import LicensesCompliance from "./Tabs/LicensesCompliance";
// import PrescriptionCertificates from "./Tabs/PrescriptionCertificates";
// import BillingCommunication from "./Tabs/BillingCommunication";
// import StaffManagement from "./Tabs/StaffManagement";
// import ClinicExpenseManagement from "./Tabs/ClinicExpenseManagement";
// import ClinicEmergencyDirectory from "./Tabs/ClinicEmergencyDirectory";

// import {
//   fetchClinicById,
//   updateClinic,
//   clearMessage,
// } from "../redux/Slices/clinicSlice";
// import { setStaffList } from "../redux/Slices/staffSlice";

// import DialogModal from "../components/DialogModal.jsx"; // .js required in Vite
// import FeedbackQRDisplay from "./Tabs/FeedbackQRDisplay.jsx";
// import PrescriptionSettings from "./Tabs/PrescriptionCertificates";

// const ClinicPage = () => {
//   const [activeTab, setActiveTab] = useState("clinic");
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);

//   // Dialog State
//   const [modal, setModal] = useState({
//     isOpen: false,
//     title: "",
//     message: "",
//     type: "info", // success, error, warning, info
//   });

//   const showDialog = (title, message, type = "info") => {
//     setModal({ isOpen: true, title, message, type });
//   };

//   const closeDialog = () => {
//     setModal((prev) => ({ ...prev, isOpen: false }));
//   };

//   const params = useParams();
//   const dispatch = useDispatch();
//   const location = useLocation();
//   const navigate = useNavigate();

//   const {
//     currentClinic,
//     loading: clinicLoading,
//     error: clinicError,
//     message: clinicMessage,
//   } = useSelector((state) => state.clinic);
//   const {
//     staffList,
//     loading: staffLoading,
//     error: staffError,
//     message: staffMessage,
//   } = useSelector((state) => state.staff);
//   const { accessToken } = useSelector((state) => state.auth);

//   const storedToken =
//     accessToken || localStorage.getItem("accessToken") || null;

//   const query = new URLSearchParams(location.search);
//   const clinicIdFromQuery = query.get("clinicId") || null;
//   const clinicIdFromParams = params.clinicId || null;
//   const clinicIdFromLocal = localStorage.getItem("selectedClinicId") || null;
//   const clinicId = clinicIdFromQuery || clinicIdFromParams || clinicIdFromLocal;

//   useEffect(() => {
//     if (!storedToken) {
//       showDialog(
//         "Authentication Required",
//         "No token found. Please sign in.",
//         "error"
//       );
//       navigate("/signin");
//       return;
//     }

//     if (!clinicId) {
//       showDialog(
//         "Clinic Not Selected",
//         "Please select a clinic from Clinic Management.",
//         "warning"
//       );
//       navigate("/clinic-management");
//       return;
//     }

//     dispatch(clearMessage());
//     dispatch(fetchClinicById(clinicId))
//       .unwrap()
//       .then((response) => {
//         localStorage.setItem("selectedClinicId", clinicId);
//         dispatch(setStaffList([]));
//       })
//       .catch((err) => {
//         showDialog("Load Failed", `Failed to load clinic: ${err}`, "error");
//       });
//   }, [clinicId, storedToken, dispatch, navigate]);

//   const toggleSidebar = () => {
//     setIsSidebarOpen(!isSidebarOpen);
//   };

//   const handleSave = (updatedClinicData) => {
//     if (!clinicId || !updatedClinicData) {
//       showDialog("Save Failed", "No clinic selected or data missing.", "error");
//       return;
//     }

//     const formData = new FormData();

//     for (const key in updatedClinicData) {
//       const value = updatedClinicData[key];

//       if (key === "consultingHours") {
//         value.forEach((hour, index) => {
//           formData.append(`consultingHours[${index}][day]`, hour.day || "");
//           formData.append(`consultingHours[${index}][hours]`, hour.hours || "");
//         });
//       } else if (
//         key === "qrCodes" &&
//         typeof value === "object" &&
//         value !== null
//       ) {
//         for (const qrKey in value) {
//           const qrValue = value[qrKey];
//           if (qrValue instanceof File) {
//             formData.append(`${qrKey}QR`, qrValue);
//           } else if (typeof qrValue === "string") {
//             formData.append(`qrCodes[${qrKey}]`, qrValue);
//           }
//         }
//       } else if (value instanceof File) {
//         formData.append(key, value);
//       } else if (typeof value === "object" && value !== null) {
//         formData.append(key, JSON.stringify(value));
//       } else {
//         formData.append(key, value);
//       }
//     }

//     dispatch(updateClinic({ clinicId, clinicData: formData }))
//       .unwrap()
//       .then(() => {
//         showDialog("Success", "All Clinic Data Saved!", "success");
//         dispatch(fetchClinicById(clinicId));
//       })
//       .catch((err) => {
//         showDialog("Update Failed", `Error: ${err}`, "error");
//       });
//   };

//   const addStaff = () => {
//     if (!currentClinic?._id) {
//       showDialog("Error", "No clinic selected.", "error");
//       return;
//     }
//     const newStaff = {
//       id: `${Date.now()}`,
//       name: "",
//       username: "",
//       phone: "",
//       role: "receptionist",
//       permissions: {
//         viewPatients: false,
//         editBills: false,
//         issueCertificates: false,
//       },
//       clinicId: currentClinic._id,
//     };
//     dispatch(setStaffList([...staffList, newStaff]));

//     // NEW – toast when staff is added
//     showDialog("Staff Added", "A new staff member has been added.", "success");
//   };
//   const updateStaff = (id, field, value) => {
//     dispatch(
//       setStaffList(
//         staffList.map((staff) =>
//           staff.id === id ? { ...staff, [field]: value } : staff
//         )
//       )
//     );
//   };
//   const updateStaffPermission = (id, permission, value) => {
//     dispatch(
//       setStaffList(
//         staffList.map((staff) =>
//           staff.id === id
//             ? {
//                 ...staff,
//                 permissions: { ...staff.permissions, [permission]: value },
//               }
//             : staff
//         )
//       )
//     );
//   };

//   const resetStaffPassword = (id) => {
//     dispatch(
//       setStaffList(
//         staffList.map((staff) =>
//           staff.id === id ? { ...staff, password: "********" } : staff
//         )
//       )
//     );
//     showDialog("Password Reset", `Staff ID: ${id}`, "success");
//   };

//   if (clinicLoading && !currentClinic) {
//     return <div className="loading">Loading clinic data...</div>;
//   }

//   if (clinicError) {
//     return (
//       <div className="error">
//         Error: {clinicError}
//         <button onClick={() => navigate("/clinic-management")}>
//           Return to Clinic Management
//         </button>
//       </div>
//     );
//   }

//   if (!currentClinic) {
//     return (
//       <div className="no-data">
//         No clinic data available. Please select a clinic.
//         <button onClick={() => navigate("/clinic-management")}>
//           Select Clinic
//         </button>
//       </div>
//     );
//   }

//   return (
//     <>
//       <div className="layout">
//         {isSidebarOpen && <DoctorSidebar />}
//         <main className="page" aria-label="Clinic Admin Dashboard">
//           <button
//             className="toggle-button"
//             type="button"
//             onClick={toggleSidebar}
//             aria-label="Toggle Sidebar"
//           >
//             <FaBars size={16} />
//           </button>
//           <h1>Clinic Admin Dashboard</h1>

//           <div className="status-messages">
//             {clinicMessage && (
//               <p style={{ color: "green", textAlign: "center" }}>
//                 {clinicMessage}
//               </p>
//             )}
//             {clinicError && (
//               <p style={{ color: "red", textAlign: "center" }}>{clinicError}</p>
//             )}
//             {staffMessage && (
//               <p style={{ color: "green", textAlign: "center" }}>
//                 {staffMessage}
//               </p>
//             )}
//             {staffError && (
//               <p style={{ color: "red", textAlign: "center" }}>{staffError}</p>
//             )}
//           </div>

//           <div className="tab-container">
//             {[
//               { id: "clinic", label: "Clinic Profile" },
//               { id: "doctor", label: "Doctor Details" },
//               { id: "staff", label: "Staff Management" },
//               { id: "licenses", label: "Licenses & Compliance" },
//               { id: "prescription", label: "Prescription & Certificates" },
//               { id: "feedback", label: "Patient Feedback" },
//               { id: "billing", label: "Billing & Communication" },
//               { id: "expense", label: "Expense Management" },
//               { id: "emergency", label: "Emergency Directory" },
//               // { id: "prescription-settings", label: "Prescription Template" },
//             ].map((tab) => (
//               <button
//                 key={tab.id}
//                 type="button"
//                 className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
//                 onClick={() => setActiveTab(tab.id)}
//               >
//                 {tab.label}
//               </button>
//             ))}
//           </div>

//           <div className="card">
//             {activeTab === "clinic" && (
//               <ClinicProfile clinicData={currentClinic} onSave={handleSave} />
//             )}
//             {activeTab === "doctor" && (
//               <DoctorDetails
//                 clinicData={currentClinic}
//                 onSave={handleSave}
//                 onSuccess={(title, msg) => showDialog(title, msg, "success")}
//                 onError={(title, msg) => showDialog(title, msg, "error")}
//               />
//             )}
//             {activeTab === "licenses" && (
//               <LicensesCompliance
//                 licenses={currentClinic?.licenses || {}}
//                 onSave={handleSave}
//               />
//             )}
//             {activeTab === "prescription" && (
//               <PrescriptionCertificates
//                 clinicData={currentClinic}
//                 onSave={handleSave}
//               />
//             )}
//             {activeTab === "feedback" && <FeedbackQRDisplay />}
//             {activeTab === "billing" && (
//               <BillingCommunication
//                 clinicData={currentClinic}
//                 onSave={handleSave}
//               />
//             )}
//             {activeTab === "expense" && (
//               <ClinicExpenseManagement
//                 clinicData={currentClinic}
//                 onSave={handleSave}
//               />
//             )}
//             {activeTab === "emergency" && (
//               <ClinicEmergencyDirectory
//                 clinicData={currentClinic}
//                 onSave={handleSave}
//               />
//             )}
//             {activeTab === "staff" && (
//               <StaffManagement
//                 clinicId={currentClinic._id}
//                 staffList={staffList}
//                 addStaff={addStaff}
//                 updateStaff={updateStaff}
//                 updateStaffPermission={updateStaffPermission}
//                 // resetStaffPassword={resetStaffPassword}  ← DELETE THIS LINE
//                 onSuccess={(title, msg) => showDialog(title, msg, "success")}
//                 onError={(title, msg) => showDialog(title, msg, "error")}
//               />
//             )}


//           </div>
//         </main>
//       </div>

//       {/* Bottom-Right Dialog */}
//       <DialogModal
//         isOpen={modal.isOpen}
//         title={modal.title}
//         message={modal.message}
//         type={modal.type}
//         onClose={closeDialog}
//       />

//       {/* Page Styles */}
//       <style>{`
//         .layout {
//           display: flex;
//           min-height: 100vh;
//           overflow: hidden;
//         }
//         .page {
//           padding: 40px 24px;
//           font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
//           background: linear-gradient(to right, #f8fbfd, #eef6fa);
//           color: #2c3e50;
//           min-height: 90vh;
//           transition: margin-left 0.3s ease;
//           margin-left: ${isSidebarOpen ? "250px" : "0"};
//           width: 100%;
//         }
//         .toggle-button {
//           position: fixed;
//           top: 20px;
//           right: 20px;
//           background: #186476;
//           color: white;
//           border: none;
//           border-radius: 8px;
//           padding: 10px;
//           cursor: pointer;
//           z-index: 1000;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
//         }
//         .toggle-button:hover {
//           background: #3fa3b9;
//         }
//         h1 {
//           font-size: 2.5rem;
//           font-weight: 700;
//           text-align: center;
//           margin-bottom: 60px;
//           color: #03678f;
//           letter-spacing: 0.03em;
//           text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.08);
//         }
//         .status-messages {
//           margin-bottom: 20px;
//         }
//         .tab-container {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 12px;
//           justify-content: center;
//           margin-bottom: 40px;
//         }
//         .tab-button {
//           padding: 12px 24px;
//           background: #e6f7fa;
//           color: #186476;
//           border: none;
//           border-radius: 8px;
//           font-size: 1rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: background-color 0.3s, transform 0.2s;
//           display: flex;
//           align-items: center;
//           gap: 8px;
//         }
//         .tab-button.active {
//           background: #186476;
//           color: white;
//         }
//         .tab-button:hover {
//           background: #3fa3b9;
//           color: white;
//           transform: translateY(-2px);
//         }
//         .card {
//           background: white;
//           border-radius: 18px;
//           box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
//           padding: 32px 28px;
//           max-width: 800px;
//           margin: 0 auto;
//           position: relative;
//           overflow: hidden;
//         }
//         .loading, .error, .no-data {
//           text-align: center;
//           padding: 20px;
//           font-size: 1.2rem;
//           color: #186476;
//         }
//         .error { color: red; }
//         .error button, .no-data button {
//           margin-top: 10px;
//           padding: 10px 20px;
//           background: #186476;
//           color: white;
//           border: none;
//           border-radius: 8px;
//           cursor: pointer;
//         }
//         .error button:hover, .no-data button:hover {
//           background: #3fa3b9;
//         }
//         @media (max-width: 768px) {
//           .page { margin-left: 0; padding: 24px 16px; }
//           h1 { font-size: 2.2rem; margin-bottom: 40px; }
//           .toggle-button { left: 10px; top: 10px; }
//           .tab-container { flex-direction: column; align-items: center; }
//           .tab-button { width: 100%; text-align: center; }
//           .card { padding: 24px 16px; }
//         }
//       `}</style>
//     </>
//   );
// };

// export default ClinicPage;






// src/pages/ClinicPage.jsx
import React, { useState, useEffect } from "react";
import { FaBars } from "react-icons/fa";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useParams, useNavigate } from "react-router-dom";

import DoctorSidebar from "./DoctorSidebar";
import ClinicProfile from "./Tabs/ClinicProfile";
import DoctorDetails from "./Tabs/DoctorDetails";
import LicensesCompliance from "./Tabs/LicensesCompliance";
import PrescriptionCertificates from "./Tabs/PrescriptionCertificates";
import BillingCommunication from "./Tabs/BillingCommunication";
import StaffManagement from "./Tabs/StaffManagement";
import ClinicExpenseManagement from "./Tabs/ClinicExpenseManagement";
import ClinicEmergencyDirectory from "./Tabs/ClinicEmergencyDirectory";
import FeedbackQRDisplay from "./Tabs/FeedbackQRDisplay";
import { FaHospital } from "react-icons/fa";
import {
  fetchClinicById,
  updateClinic,
  clearMessage,
} from "../redux/Slices/clinicSlice";
import { setStaffList } from "../redux/Slices/staffSlice";

import DialogModal from "../components/DialogModal.jsx";

const ClinicPage = () => {
  // const [activeTab, setActiveTab] = useState("clinic");
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);


  const query = new URLSearchParams(location.search);
  const tabFromQuery = query.get("tab")
  const [activeTab, setActiveTab] = useState(tabFromQuery || "clinic")

  const handleTabChange = (tabId) => {
    setActiveTab(tabId)
    navigate(`?clinicId=${clinicId}&tab=${tabId}`, { replace: true });
  }

  useEffect(() => {
  if (tabFromQuery && tabFromQuery !== activeTab) {
    setActiveTab(tabFromQuery);
  }
}, [tabFromQuery]);




  // Dialog State
  const [modal, setModal] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const showDialog = (title, message, type = "info") => {
    setModal({ isOpen: true, title, message, type });
  };

  const closeDialog = () => {
    setModal((prev) => ({ ...prev, isOpen: false }));
  };

  const params = useParams();
  const dispatch = useDispatch();
  
  const navigate = useNavigate();

  const {
    currentClinic,
    loading: clinicLoading,
    error: clinicError,
    message: clinicMessage,
  } = useSelector((state) => state.clinic);
  const {
    staffList,
    loading: staffLoading,
    error: staffError,
    message: staffMessage,
  } = useSelector((state) => state.staff);
  const { accessToken } = useSelector((state) => state.auth);

  const storedToken = accessToken || localStorage.getItem("accessToken") || null;

  // const query = new URLSearchParams(location.search);
  const clinicIdFromQuery = query.get("clinicId") || null;
  const clinicIdFromParams = params.clinicId || null;
  const clinicIdFromLocal = localStorage.getItem("selectedClinicId") || null;
  const clinicId = clinicIdFromQuery || clinicIdFromParams || clinicIdFromLocal;

  useEffect(() => {
    if (!storedToken) {
      showDialog("Authentication Required", "No token found. Please sign in.", "error");
      navigate("/signin");
      return;
    }

    if (!clinicId) {
      showDialog("Clinic Not Selected", "Please select a clinic from Clinic Management.", "warning");
      navigate("/clinic-management");
      return;
    }

    dispatch(clearMessage());
    dispatch(fetchClinicById(clinicId))
      .unwrap()
      .then(() => {
        localStorage.setItem("selectedClinicId", clinicId);
        dispatch(setStaffList([]));
      })
      .catch((err) => {
        showDialog("Load Failed", `Failed to load clinic: ${err}`, "error");
      });
  }, [clinicId, storedToken, dispatch, navigate]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleSave = (updatedClinicData) => {
    if (!clinicId || !updatedClinicData) {
      showDialog("Save Failed", "No clinic selected or data missing.", "error");
      return;
    }

    const formData = new FormData();
    for (const key in updatedClinicData) {
      const value = updatedClinicData[key];

      if (key === "consultingHours") {
        value.forEach((hour, index) => {
          formData.append(`consultingHours[${index}][day]`, hour.day || "");
          formData.append(`consultingHours[${index}][hours]`, hour.hours || "");
        });
      } else if (key === "qrCodes" && typeof value === "object" && value !== null) {
        for (const qrKey in value) {
          const qrValue = value[qrKey];
          if (qrValue instanceof File) {
            formData.append(`${qrKey}QR`, qrValue);
          } else if (typeof qrValue === "string") {
            formData.append(`qrCodes[${qrKey}]`, qrValue);
          }
        }
      } else if (value instanceof File) {
        formData.append(key, value);
      } else if (typeof value === "object" && value !== null) {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, value);
      }
    }

    dispatch(updateClinic({ clinicId, clinicData: formData }))
      .unwrap()
      .then(() => {
        // showDialog("Success", "All Clinic Data Saved!", "success");
        dispatch(fetchClinicById(clinicId));
      })
      .catch((err) => {
        showDialog("Update Failed", `Error: ${err}`, "error");
      });
  };

  const addStaff = () => {
    if (!currentClinic?._id) return;
    const newStaff = {
      id: `${Date.now()}`,
      name: "",
      username: "",
      phone: "",
      role: "receptionist",
      permissions: { viewPatients: false, editBills: false, issueCertificates: false },
      clinicId: currentClinic._id,
    };
    dispatch(setStaffList([...staffList, newStaff]));
    showDialog("Staff Added", "A new staff member has been added.", "success");
  };

  const updateStaff = (id, field, value) => {
    dispatch(setStaffList(staffList.map(s => s.id === id ? { ...s, [field]: value } : s)));
  };

  const updateStaffPermission = (id, permission, value) => {
    dispatch(setStaffList(staffList.map(s =>
      s.id === id ? { ...s, permissions: { ...s.permissions, [permission]: value } } : s
    )));
  };

  if (clinicLoading && !currentClinic) return <div className="loading">Loading clinic data...</div>;
  if (clinicError) return <div className="error">Error: {clinicError}</div>;
  if (!currentClinic) return <div className="no-data">No clinic selected.</div>;

  return (
    <>
      <style jsx>{`
        .layout {
          display: flex;
          min-height: 100vh;
          background: linear-gradient(135deg, #f0f7fb 0%, #e6f0fa 100%);
          font-family: "Segoe UI", sans-serif;
        }
          .back-btn {
  background: #ffffff;
  color: #025b84;
  border: 1px solid #d0e3f0;
  padding: 10px 18px;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.25s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
}

/* Hover */
.back-btn:hover {
  background: #eaf6fb;
  border-color: #3fa3b9;
  transform: translateX(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

/* Active */
.back-btn:active {
  transform: translateX(0);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.08);
}

/* Focus (outline remove) */
.back-btn:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(63, 163, 185, 0.25);
}


        /* Sidebar - Fixed & Slides In */
        .sidebar-wrapper {
          position: fixed;
          top: 0;
          left: 0;
          height: 100%;
          width: 250px;
          z-index: 999;
          transition: transform 0.35s ease-in-out;
          transform: translateX(${isSidebarOpen ? "0" : "-250px"});
        }

        /* Main Content - Shifts when sidebar opens */
        .main-content {
          flex: 1;
          transition: margin-left 0.35s ease-in-out;
          margin-left: ${isSidebarOpen ? "250px" : "0"};
          min-height: 100vh;
        }

        /* Top Bar with Toggle Button */
        .top-bar {
          position: fixed;
          top: 0;
          left: ${isSidebarOpen ? "250px" : "0"};
          right: 0;
          height: 70px;
          z-index: 998;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 0 2rem;
          transition: left 0.35s ease-in-out;
        }

        .toggle-btn {
          background: #186476;
          color: white;
          border: none;
          border-radius: 20%;
          width: 40px;
          height: 40px;
          cursor: pointer;
          display: grid;
          place-items: center;
          box-shadow: 0 4px 15px rgba(24, 100, 118, 0.4);
          transition: all 0.3s ease;
        }

        .toggle-btn:hover {
          background: #3fa3b9;
          transform: scale(1.1);
        }

        /* Page Content */
        .page-container {
          padding: 100px 40px 60px;
          max-width: 1100px;
          margin: 0 auto;
        }

        h1 {
          font-size: 2.8rem;
          font-weight: 700;
          text-align: center;
          color: #186476;
          margin-bottom: 3rem;
          text-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .tab-container {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          justify-content: center;
          margin-bottom: 40px;
        }

        .tab-button {
          padding: 14px 28px;
          background: white;
          color: #186476;
          border: 2px solid #186476;
          border-radius: 50px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 15px rgba(24,100,118,0.1);
        }

        .tab-button.active {
          background: #186476;
          color: white;
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(24,100,118,0.3);
        }

        .tab-button:hover:not(.active) {
          background: #e6f7fa;
          transform: translateY(-2px);
        }

        .content-card {
          background: white;
          border-radius: 20px;
          padding: 40px;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
          min-height: 60vh;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .main-content { margin-left: 0 !important; }
          .top-bar { left: 0 !important; padding: 0 1rem; }
          .page-container { padding: 90px 20px 40px; }
          h1 { font-size: 2.4rem; }
          .tab-container { flex-direction: column; align-items: center; }
          .tab-button { width: 90%; text-align: center; }
          .content-card { padding: 24px; }
        }
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <div className="sidebar-wrapper">
          <DoctorSidebar />
        </div>

        {/* Top Bar with Toggle */}
        <div className="top-bar">
          <button className="toggle-btn" onClick={toggleSidebar} aria-label="Toggle sidebar">
            <FaBars size={22} />
          </button>
        </div>

        {/* Main Content */}
        <div className="main-content">
          <div className="page-container">
            {/* <div className="back-btn-wrapper">
            <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
            </div> */}
           <h1
  style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
  }}
>
  <FaHospital
    style={{
      color: "#186476",
      fontSize: "2.6rem",
      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.15))",
    }}
  />
  My Clinic
</h1>


            <div className="tab-container">
              {[
                { id: "clinic", label: "Clinic Profile" },
                { id: "doctor", label: "Doctor Profile" },
                { id: "staff", label: "Staff Directory" },
                { id: "licenses", label: "Licenses & Compliance" },
                { id: "prescription", label: "Prescription Settings" },
                { id: "feedback", label: "Patient Feedback" },
                { id: "billing", label: "Billing" },
                { id: "expense", label: "Expense Management" },
                { id: "emergency", label: "Emergency Directory" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => handleTabChange(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="content-card">
              {activeTab === "clinic" && <ClinicProfile clinicData={currentClinic} onSave={handleSave} />}
              {activeTab === "doctor" && <DoctorDetails clinicData={currentClinic} onSave={handleSave} onSuccess={showDialog} onError={showDialog} />}
              {activeTab === "staff" && <StaffManagement clinicId={currentClinic._id} staffList={staffList} addStaff={addStaff} updateStaff={updateStaff} updateStaffPermission={updateStaffPermission} onSuccess={showDialog} onError={showDialog} />}
              {activeTab === "licenses" && <LicensesCompliance licenses={currentClinic?.licenses || {}} onSave={handleSave} />}
              {activeTab === "prescription" && <PrescriptionCertificates clinicData={currentClinic} onSave={handleSave} />}
              {activeTab === "feedback" && <FeedbackQRDisplay />}
              {activeTab === "billing" && <BillingCommunication clinicData={currentClinic} onSave={handleSave} />}
              {activeTab === "expense" && <ClinicExpenseManagement clinicData={currentClinic} onSave={handleSave} />}
              {activeTab === "emergency" && <ClinicEmergencyDirectory clinicData={currentClinic} onSave={handleSave} />}
            </div>
          </div>
        </div>
      </div>

      <DialogModal isOpen={modal.isOpen} title={modal.title} message={modal.message} type={modal.type} onClose={closeDialog} />
    </>
  );
};

export default ClinicPage;
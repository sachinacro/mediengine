import React, { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
// import WelcomeMessage from "../components/WelcomeMessage";
import WelcomeMessage from "../components/WelcomeMessage.jsx";
import StateCitySelect from "../components/StateCitySelect";
import {
  FaBars,
  FaClinicMedical,
  FaPlus,
  FaCheckCircle,
  FaExclamationCircle,
  FaTrashAlt,
} from "react-icons/fa";
import DoctorSidebar from "./DoctorSidebar";
import DialogModal from "../components/DialogModal.jsx";

import "react-phone-number-input/style.css";
import PhoneInput from "react-phone-number-input";

import { setToken, setUser, fetchUserProfile } from "../redux/Slices/authSlice";
import {
  fetchClinics,
  addClinic,
  clearMessage,
  setCurrentClinic,
  deleteClinic,
} from "../redux/Slices/clinicSlice";

import { fetchDoctorProfile } from "../redux/Slices/doctorDetailSlice";

import { confirmAlert } from "react-confirm-alert";

const IndianPhoneInput = React.forwardRef((props, ref) => {
  return (
    <input
      {...props}
      ref={ref}
      maxLength={16} // +91XXXXXXXXXX
      onInput={(e) => {
        const digits = e.target.value.replace(/\D/g, "");

        // hard stop: 91 + 10 digits
        if (digits.length > 12) {
          e.target.value = "+91" + digits.slice(2, 12);
        }
      }}
      onPaste={(e) => {
        e.preventDefault();

        const pasted = e.clipboardData.getData("text");
        const digits = pasted.replace(/\D/g, "");

        if (digits.length >= 12) {
          e.target.value = "+91" + digits.slice(2, 12);
        }
      }}
    />
  );
});

const ClinicManagementPage = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { accessToken, user } = useSelector((state) => state.auth);
  const { doctorProfile } = useSelector((state) => state.doctorDetail);

  const [contactTouched, setContactTouched] = useState(false);

  const registryFullName =
    doctorProfile?.doctorDegrees?.[0]?.registryInfo?.full_name;

  const displayDoctorName = registryFullName || doctorProfile?.name || "Doctor";

  const [newClinic, setNewClinic] = useState({
    clinicName: "",
    address: "",
    city: "",
    state: "",
    village: "",
    contactNumber: "",
    secondryNumber: "",
    email: "",
    whatsappLink: "",
    code: "",
  });

  // show welcome modal state
  const [showWelcome, setShowWelcome] = useState(false);

  // inside component:
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  // validation errors state
  const [errors, setErrors] = useState({
    clinicName: "",
    contactNumber: "",
    secondryNumber: "",
    email: "",
    address: "",
    city: "",
    state: "",
    village: "",
  });

  // refs to focus invalid fields
  const clinicNameRef = useRef(null);
  const emailRef = useRef(null);

  const [showForm, setShowForm] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const [dialog, setDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const validateClinicName = (name) => {
    const trimmed = (name || "").trim();

    if (!trimmed) {
      return "Clinic name is required.";
    }
    // if (trimmed.length < 3) {
    //   return "Clinic name must be at least 3 characters.";
    // }
    if (trimmed.length > 80) {
      return "Clinic name cannot be more than 80 characters.";
    }

    // Only letters and spaces (no digits). Allow basic punctuation if you want, e.g. & . -
    const pattern = /^[A-Za-z\s]+$/;
    if (!pattern.test(trimmed)) {
      return "Clinic name can only contain letters and spaces (no numbers).";
    }

    return "";
  };

  const formatIndianNumber = (number) => {
    if (!number) return "";
    // +91XXXXXXXXXX → +91 XXXXXXXXXX
    return number.replace(/^(\+91)(\d{10})$/, "$1 $2");
  };

  const validateAddress = (address) => {
    const value = (address || "").trim();

    if (!value) {
      return "Address is required.";
    }

    // if (value.length < 10) {
    //   return "Address must be at least 10 characters.";
    // }

    if (value.length > 300) {
      return "Address cannot exceed 300 characters.";
    }

    return "";
  };

  const validateContactNumber = (value) => {
    if (!value) return "Contact number is required.";

    const digits = value.replace(/\D/g, "");

    if (digits.length !== 12) {
      return "Contact number must be exactly 10 digits.";
    }

    if (!digits.startsWith("91")) {
      return "Invalid country code.";
    }

    if (!["6", "7", "8", "9"].includes(digits.charAt(2))) {
      return "Mobile number must start with 6, 7, 8, or 9.";
    }

    return "";
  };

  const validateSecondaryContactNumber = (value) => {
    if (!value) return ""; // optional

    const digits = value.replace(/\D/g, "");

    if (digits.length !== 12) {
      return "Secondary number must be exactly 10 digits.";
    }

    if (!digits.startsWith("91")) {
      return "Invalid country code.";
    }

    if (!["6", "7", "8", "9"].includes(digits.charAt(2))) {
      return "Mobile number must start with 6, 7, 8, or 9.";
    }

    return "";
  };

  const validateEmail = (email) => {
    const value = (email || "").trim();
    if (!value) return ""; // optional field — empty is allowed
    // basic RFC-ish email check (good for client-side)
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(value)
      ? ""
      : "Please enter a valid email address.";
  };

  const toMessageString = (msg) => {
    if (msg == null) return "";
    if (typeof msg === "string") return msg;
    if (msg instanceof Error) return msg.message || String(msg);
    try {
      if (typeof msg === "object") {
        if (typeof msg.message === "string") return msg.message;
        return JSON.stringify(msg);
      }
      return String(msg);
    } catch (e) {
      return "An error occurred";
    }
  };

  const showDialog = (title, message, type = "success") => {
    setDialog({
      isOpen: true,
      title,
      message: toMessageString(message),
      type,
    });
    setTimeout(() => {
      setDialog({
        isOpen: true,
        title,
        message: toMessageString(message),
        type,
      });
    }, 10); // 10ms delay ensures React registers the reset
  };
  const closeDialog = () => setDialog((prev) => ({ ...prev, isOpen: false }));

  const {
    clinics = [],
    loading,
    error,
    message,
  } = useSelector((state) => state.clinic);

  useEffect(() => {
    console.log("DOCTOR PROFILE OBJECT 👉", doctorProfile);
  }, [doctorProfile]);
  useEffect(() => {
    dispatch(fetchDoctorProfile());
  }, [dispatch]);

  useEffect(() => {
    console.log("Clinics from backend:", clinics);
  }, [clinics]);

  useEffect(() => {
    if (message) {
      showDialog("Success", message, "success");
      dispatch(clearMessage()); // ✅ clear after showing
    }
    if (error) {
      showDialog("Error", error, "error");
      dispatch(clearMessage());
    }
  }, [message, error, dispatch]);

  /* ---------- Auth & Data Fetching ---------- */
  useEffect(() => {
    const tokenFromStorage = localStorage.getItem("token");
    if (accessToken && user) {
      setIsReady(true);
      dispatch(fetchClinics());
    } else if (tokenFromStorage && !user) {
      dispatch(setToken(tokenFromStorage));
      dispatch(fetchUserProfile()).then((result) => {
        if (fetchUserProfile.fulfilled.match(result)) {
          setIsReady(true);
          dispatch(fetchClinics());
        } else {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/signin");
        }
      });
    } else {
      navigate("/signin");
    }
  }, [accessToken, user, dispatch, navigate]);

  useEffect(() => {
    // run after clinics loaded and user is available
    if (!user) return;

    // if doctor already has clinics, don't show
    if (Array.isArray(clinics) && clinics.length > 0) {
      setShowWelcome(false);
      return;
    }

    // if user closed this session (top-right X), don't reopen this tab session
    const closedSession =
      sessionStorage.getItem("welcomeClosedThisSession") === "1";
    if (closedSession) {
      setShowWelcome(false);
      return;
    }

    // show welcome if no clinics
    setShowWelcome(true);
  }, [user, clinics]);

  /* ---------- Auto-generate clinic code ---------- */
  useEffect(() => {
    if (newClinic.clinicName) {
      const code = newClinic.clinicName
        .trim()
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase())
        .join("")
        .slice(0, 3);
      setNewClinic((prev) => ({ ...prev, code: code || "" }));
    } else {
      setNewClinic((prev) => ({ ...prev, code: "" }));
    }
  }, [newClinic.clinicName]);
  const validateCity = (value) => {
    const v = (value || "").trim();
    if (!v) return "City is required.";
    return "";
  };

  const validateState = (value) => {
    if (!value) return "State is required.";
    return "";
  };

  const handleAddClinic = async (e) => {
    e.preventDefault();
    setAttemptedSubmit(true);

    const clinicNameError = validateClinicName(newClinic.clinicName);
    const contactError = validateContactNumber(newClinic.contactNumber);
    const addressError = validateAddress(newClinic.address);
    const villageError = newClinic.village
      ? validateAddress(newClinic.village)
      : "";
    const cityError = validateCity(newClinic.city);
    const stateError = validateState(newClinic.state);

    const emailVal = (newClinic.email || "").trim();
    const emailError = emailVal
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)
        ? ""
        : "Please enter a valid email address."
      : "";
    const secondryError = validateSecondaryContactNumber(
      newClinic.secondryNumber,
    );

    setErrors({
      clinicName: clinicNameError,
      contactNumber: contactError,
      secondryNumber: secondryError,
      email: emailError,
      address: addressError,
      city: cityError,
      village: villageError,
      state: stateError,
    });

    if (
      clinicNameError ||
      contactError ||
      secondryError ||
      emailError ||
      addressError ||
      cityError ||
      stateError
    ) {
      return;
    }

    // all valid -> submit
    try {
      await dispatch(addClinic(newClinic)).unwrap();
      showDialog("Success", "Clinic added successfully!", "success");
      setNewClinic({
        clinicName: "",
        address: "",
        contactNumber: "",
        secondryNumber: "", // ✅ reset
        email: "",
        whatsappLink: "",
        code: "",
        city: "",
        state: "",
        village: "",
      });
      setErrors({
        clinicName: "",
        contactNumber: "",
        email: "",
        secondryNumber: "",
      });
      setAttemptedSubmit(false);
      setShowForm(false);
    } catch (err) {
      showDialog("Error", toMessageString(err), "error");
    }
  };

  const handleCancel = () => {
    setNewClinic({
      clinicName: "",
      address: "",
      contactNumber: "",
      secondryNumber: "",
      email: "",
      whatsappLink: "",
      code: "",
      city: "",
      state: "",
      village: "",
    });
    setErrors({
      clinicName: "",
      contactNumber: "",
    });
    setShowForm(false);
    dispatch(clearMessage());
  };

  const handleShowForm = () => {
    setShowForm(true);
    dispatch(clearMessage());
  };

  const handleSelectClinic = (clinic) => {
    const clinicId = clinic.id || clinic._id;
    localStorage.setItem("selectedClinicId", clinicId);
    dispatch(setCurrentClinic(clinic));
    navigate(`/doctor-dashboard?clinicId=${clinicId}`);
  };

  const handleDeleteClinic = (clinic) => {
    const clinicId = clinic.id || clinic._id;

    confirmAlert({
      customUI: ({ onClose }) => {
        return (
          <div className="custom-overlay">
            <div className="modal-card">
              <h2>Confirm Delete</h2>
              <p>
                Are you sure you want to delete "
                <strong>{clinic.clinicName || clinic.name}</strong>"? This
                action cannot be undone.
              </p>
              <div className="modal-buttons">
                <button
                  className="btn btn-danger"
                  onClick={async () => {
                    try {
                      await dispatch(deleteClinic(clinicId)).unwrap();
                      showDialog(
                        "Deleted",
                        "Clinic deleted successfully",
                        "success",
                      );
                    } catch (err) {
                      const errMsg = toMessageString(err);
                      showDialog(
                        "Error",
                        errMsg || "Failed to delete clinic",
                        "error",
                      );
                    } finally {
                      onClose();
                    }
                  }}
                >
                  Yes, Delete
                </button>
                <button className="btn btn-secondary" onClick={onClose}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        );
      },
    });
  };

  if (!isReady) {
    return (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          height: "100vh",
          background: "#f0f4f8",
        }}
      >
        <div style={{ fontSize: "1.5rem", color: "#186476" }}>
          Loading your clinics...
        </div>
      </div>
    );
  }

  return (
    <>
      <style jsx>{`
        .layout {
          display: flex;
          min-height: 100vh;
          background: linear-gradient(135deg, #f0f7fb 0%, #e6f0fa 100%);
          font-family: "Segoe UI", sans-serif;
        }
        .sidebar-wrapper {
          position: fixed;
          top: 0;
          left: 0;
          height: 100%;
          width: 250px;
          z-index: 999;
          transition: transform 0.3s ease-in-out;
          transform: translateX(${isSidebarOpen ? "0" : "-250px"});
        }
        .main-content {
          flex: 1;
          transition: margin-left 0.3s ease-in-out;
          margin-left: ${isSidebarOpen ? "250px" : "0"};
          padding: 2rem;
        }
        .top-bar {
          position: fixed;
          top: 0;
          left: ${isSidebarOpen ? "250px" : "0"};
          right: 0;
          height: 70px;
          background-color: white;

          z-index: 998;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          transition: left 0.3s ease-in-out;
        }
        .toggle-btn {
          background: #186476;
          color: white;
          border: none;
          border-radius: 20%;
          width: 30px;
          height: 30px;
          cursor: pointer;
          display: grid;
          place-items: center;
          box-shadow: 0 4px 15px rgba(24, 100, 118, 0.3);
          transition: all 0.3s;
        }
        .toggle-btn:hover {
          background: #3fa3b9;
          transform: scale(1.1);
        }
        .page-container {
          max-width: 1300px;
          margin: 90px auto 2rem;
          padding: 0 1rem;
        }
        .card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
        }
        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12);
        }
        .clinic-card {
          border-left: 6px solid #5ac5d8;
        }
        .btn-primary {
          background: #5ac5d8;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        .btn-primary:hover {
          background: #3fa3b9;
          transform: translateY(-2px);
        }
        /* --- GLOBAL FORM CONTAINER --- */
        form {
          width: 100%;
          max-width: 520px;
          margin: auto;
        }

        /* --- INPUT GROUP WRAPPER --- */
        .input-group {
          margin-bottom: 1.5rem;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }

        .input-group label {
          font-weight: 600;
          margin-bottom: 6px;
          color: #374151;
        }

        /* --- INPUT FIELDS --- */
        .input-group input,
        .phone-wrapper input,
        .country-select {
          width: 100%;
          padding: 12px 14px;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 1rem;
          transition: 0.3s ease;
          background: white;
        }

        .input-group input:focus,
        .phone-wrapper input:focus,
        .country-select:focus {
          border-color: #5ac5d8;
          box-shadow: 0 0 0 4px rgba(90, 197, 216, 0.2);
          outline: none;
        }

        /* --- PHONE INPUT GROUP FIX --- */
        .phone-wrapper {
          display: flex;
          gap: 10px;
          align-items: center;
          width: 100%;
        }

        .country-select {
          width: 140px;
          padding: 12px 10px;
          border-radius: 12px;
          background: #f9fafb;
          cursor: pointer;
        }

        /* Right-side ✓ icon positioning */
        .input-valid-icon {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #16a34a;
          font-weight: 700;
        }

        /* --- HELPER & ERROR TEXT --- */
        .error-text {
          margin-top: 4px;
          color: #dc2626;
          font-size: 0.85rem;
        }

        .helper-text {
          margin-top: 4px;
          color: #065f46;
          font-size: 0.85rem;
        }

        /* --- BUTTONS --- */
        .btn-primary {
          background: #5ac5d8;
          border: none;
          padding: 12px 28px;
          border-radius: 12px;
          color: white;
          cursor: pointer;
          font-weight: 600;
          transition: 0.2s ease;
        }

        .btn-primary:hover {
          background: #46b8cd;
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .main-content {
            margin-left: 0 !important;
            padding: 1rem;
          }
          .top-bar {
            left: 0 !important;
            padding: 0 1rem;
            justify-content: flex-start;
          }
          .top-bar > div:first-child {
            margin-left: 1rem;
          }
          .toggle-btn {
            margin-left: auto;
          }
          .page-container {
            margin-top: 100px;
          }
        }
        .phone-row {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        /* Country dropdown width thodi kam */
        .phone-row select {
          width: 40%;
        }

        /* Number input remaining space le */
        .phone-row input {
          flex: 1;
        }

        .phone-wrapper {
          display: flex;
          gap: 0.75rem;
          align-items: center;
        }

        /* Country dropdown small and neat */
        .country-select {
          min-width: 160px;
          padding: 10px;
          border: 2px solid #e5e7eb;
          border-radius: 10px;
          font-size: 0.9rem;
          background: #ffffff;
          cursor: pointer;
          white-space: nowrap; /* flag + text cut na ho */
        }

        /* Large input box */
        .phone-input {
          flex: 1;
          padding: 12px 16px;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 1rem;
        }

        .phone-input:focus,
        .country-select:focus {
          outline: none;
          border-color: #5ac5d8;
          box-shadow: 0 0 0 4px rgba(90, 197, 216, 0.2);
        }

        /* Mobile responsive: neeche stack ho jaye */
        @media (max-width: 600px) {
          .phone-wrapper {
            flex-direction: column;
            align-items: stretch;
          }

          .country-select {
            width: 100%;
          }

          .phone-input {
            width: 100%;
          }
        }

        .error-text {
          color: #b91c1c;
          font-size: 0.85rem;
          margin-top: 0.25rem;
        }
        .helper-text {
          color: #065f46;
          font-size: 0.85rem;
          margin-top: 0.25rem;
        }

        /* make sure the ✓ icon doesn't overlap on small screens */
        @media (max-width: 480px) {
          .phone-input,
          .input-group input {
            padding-right: 40px;
          }
        }
        .PhoneInput {
          display: flex;
          gap: 10px;
        }

        .input-group input,
        .input-group select,
        .input-group textarea,
        .PhoneInputInput {
          width: 100%;
          height: 48px; /* 👈 key */
          padding: 12px 14px;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 1rem;
          box-sizing: border-box;
        }

        .PhoneInputInput {
          width: 100%;
          padding: 12px 14px;
          border: 2px solid #e5e7eb;
          border-radius: 12px;
          font-size: 1rem;
        }

        .PhoneInputInput:focus {
          border-color: #5ac5d8;
          outline: none;
          box-shadow: 0 0 0 4px rgba(90, 197, 216, 0.2);
        }
        .PhoneInputCountry {
          display: none;
        }

        textarea {
          font-family: "Segoe UI", sans-serif;
          line-height: 1.5;
        }

        .address {
          color: #6b7280;
          line-height: 1.4;
        }
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <div className="sidebar-wrapper">
          <DoctorSidebar />
        </div>

        {/* Top Bar */}
        <div className="top-bar">
          <div style={{ fontWeight: 500, color: "#374151" }}>
            Welcome, Dr. {displayDoctorName}
          </div>

          <button
            className="toggle-btn"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <FaBars size={20} />
          </button>
        </div>

        {/* Main Content */}
        <div className="main-content">
          <div className="page-container">
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "3rem" }}>
              <h1
                style={{
                  fontSize: "2.8rem",
                  color: "#186476",
                  marginBottom: "0.5rem",
                  fontWeight: 700,
                }}
              >
                <FaClinicMedical
                  style={{ marginRight: "1rem", color: "#5ac5d8" }}
                />
                Clinic Management
              </h1>
              <p style={{ color: "#6b7280", fontSize: "1.1rem" }}>
                Manage and access all your registered clinics
              </p>
            </div>

            {/* Messages */}
            {message && (
              <div
                style={{
                  padding: "1rem",
                  background: "#d1fae5",
                  color: "#065f46",
                  borderRadius: "12px",
                  textAlign: "center",
                  marginBottom: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                }}
              >
                <FaCheckCircle /> {toMessageString(message)}
              </div>
            )}
            {error && (
              <div
                style={{
                  padding: "1rem",
                  background: "#fee2e2",
                  color: "#991b1b",
                  borderRadius: "12px",
                  textAlign: "center",
                  marginBottom: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.5rem",
                }}
              >
                <FaExclamationCircle /> {toMessageString(error)}
              </div>
            )}

            {/* Add Clinic Button */}
            {!showForm && (
              <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
                <button
                  onClick={handleShowForm}
                  className="btn-primary"
                  style={{ fontSize: "1.1rem", padding: "14px 32px" }}
                >
                  <FaPlus style={{ marginRight: "8px" }} /> Add New Clinic
                </button>
              </div>
            )}

            {/* Add Clinic Form */}
            {showForm && (
              <div
                className="card"
                style={{
                  padding: "2rem",
                  maxWidth: "600px",
                  margin: "0 auto 3rem",
                }}
              >
                <h2
                  style={{
                    textAlign: "center",
                    color: "#186476",
                    marginBottom: "1.5rem",
                  }}
                >
                  Register New Clinic
                </h2>
                <form onSubmit={handleAddClinic}>
                  <div className="input-group">
                    <label htmlFor="clinicName">Clinic Name *</label>

                    <input
                      id="clinicName"
                      ref={clinicNameRef}
                      type="text"
                      value={newClinic.clinicName}
                      onBlur={(e) => {
                        const err = validateClinicName(e.target.value);
                        setErrors((prev) => ({ ...prev, clinicName: err }));
                      }}
                      onChange={(e) => {
                        const sanitized = e.target.value.replace(/[0-9]/g, "");
                        setNewClinic((prev) => ({
                          ...prev,
                          clinicName: sanitized,
                        }));

                        // Optional: clear error while typing
                        if (errors.clinicName) {
                          setErrors((prev) => ({
                            ...prev,
                            clinicName: "",
                          }));
                        }
                      }}
                      placeholder="e.g. Harmony Health Clinic"
                      style={{
                        borderColor: errors.clinicName ? "#f87171" : "#e5e7eb",
                      }}
                    />

                    {errors.clinicName && (
                      <p className="error-text">{errors.clinicName}</p>
                    )}
                  </div>

                  <div className="input-group">
                    <label>Address 1*</label>

                    <input
                      rows={3}
                      value={newClinic.address}
                      onBlur={(e) => {
                        const err = validateAddress(e.target.value);
                        setErrors((prev) => ({ ...prev, address: err }));
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewClinic((prev) => ({ ...prev, address: val }));

                        if (errors.address) {
                          setErrors((prev) => ({
                            ...prev,
                            address: "",
                          }));
                        }
                      }}
                      placeholder="Street / Road name, Landmark"
                      style={{
                        resize: "vertical",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: errors.address
                          ? "2px solid #f87171"
                          : "2px solid #e5e7eb",
                        fontSize: "1rem",
                      }}
                    />

                    {errors.address && (
                      <p className="error-text">{errors.address}</p>
                    )}
                  </div>
                  {/* <div className="input-group">
                    <label>Address *</label>

                    <textarea
                      rows={3}
                      value={newClinic.address}
                      onBlur={(e) => {
                        const err = validateAddress(e.target.value);
                        setErrors((prev) => ({ ...prev, address: err }));
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewClinic((prev) => ({ ...prev, address: val }));

                        if (attemptedSubmit) {
                          setErrors((prev) => ({
                            ...prev,
                            address: validateAddress(val),
                          }));
                        }
                      }}
                      placeholder="Enter full clinic address"
                      style={{
                        resize: "vertical",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: errors.address
                          ? "2px solid #f87171"
                          : "2px solid #e5e7eb",
                        fontSize: "1rem",
                      }}
                    />

                    {errors.address && (
                      <p className="error-text">{errors.address}</p>
                    )}
                  </div> */}
                  <div className="input-group">
                    <label>Address 2</label>

                    <input
                      value={newClinic.village}
                      onBlur={(e) => {
                        const err = validateAddress(e.target.value);
                        setErrors((prev) => ({ ...prev, address: err }));
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewClinic((prev) => ({ ...prev, village: val }));

                        if (attemptedSubmit) {
                          setErrors((prev) => ({
                            ...prev,
                            village: validateAddress(val),
                          }));
                        }
                      }}
                      placeholder="Apartment / Building / Area / Colony"
                      style={{
                        resize: "vertical",
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: errors.address
                          ? "2px solid #f87171"
                          : "2px solid #e5e7eb",
                        fontSize: "1rem",
                      }}
                    />

                    {errors.village && (
                      <p className="error-text">{errors.village}</p>
                    )}
                  </div>
                  {/* <div className="input-group">
                    <label>City *</label>

                    <input
                      value={newClinic.city}
                      onBlur={(e) => {
                        const err = validateCity(e.target.value);
                        setErrors((prev) => ({ ...prev, city: err }));
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewClinic((prev) => ({ ...prev, city: val }));

                        if (attemptedSubmit) {
                          setErrors((prev) => ({
                            ...prev,
                            city: validateCity(val),
                          }));
                        }
                      }}
                      placeholder="Enter city"
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: errors.city
                          ? "2px solid #f87171"
                          : "2px solid #e5e7eb",
                        fontSize: "1rem",
                      }}
                    />

                    {errors.city && <p className="error-text">{errors.city}</p>}
                  </div>
                  <div className="input-group">
                    <label>State *</label>

                    <input
                      value={newClinic.state}
                      onBlur={(e) => {
                        const err = validateState(e.target.value);
                        setErrors((prev) => ({ ...prev, state: err }));
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewClinic((prev) => ({ ...prev, state: val }));

                        if (attemptedSubmit) {
                          setErrors((prev) => ({
                            ...prev,
                            state: validateState(val),
                          }));
                        }
                      }}
                      placeholder="Enter state"
                      style={{
                        padding: "12px 14px",
                        borderRadius: "12px",
                        border: errors.state
                          ? "2px solid #f87171"
                          : "2px solid #e5e7eb",
                        fontSize: "1rem",
                      }}
                    />

                    {errors.state && (
                      <p className="error-text">{errors.state}</p>
                    )}
                  </div> */}

                  <StateCitySelect
                    stateValue={newClinic.state}
                    cityValue={newClinic.city}
                    errors={errors}
                    onStateChange={(stateCode) => {
                      setNewClinic((prev) => ({
                        ...prev,
                        state: stateCode,
                        city: "", // state change hone par city reset
                      }));

                      if (attemptedSubmit) {
                        setErrors((prev) => ({
                          ...prev,
                          state: validateState(stateCode),
                          city: "City is required.",
                        }));
                      }
                    }}
                    onCityChange={(cityName) => {
                      setNewClinic((prev) => ({
                        ...prev,
                        city: cityName,
                      }));

                      if (attemptedSubmit) {
                        setErrors((prev) => ({
                          ...prev,
                          city: validateCity(cityName),
                        }));
                      }
                    }}
                  />

                  <div className="input-group">
                    <label>Contact Number *</label>

                    <PhoneInput
                      defaultCountry="IN"
                      countries={["IN"]}
                      international
                      withCountryCallingCode
                      countryCallingCodeEditable={false}
                      inputComponent={IndianPhoneInput}
                      value={newClinic.contactNumber}
                      onChange={(value) => {
                        if (!value) {
                          setNewClinic((prev) => ({
                            ...prev,
                            contactNumber: "",
                            whatsappLink: "",
                          }));

                          setErrors((prev) => ({
                            ...prev,
                            // contactNumber: validateContactNumber(""),
                          }));
                          return;
                        }

                        const digits = value.replace(/\D/g, "");

                        // state update
                        setNewClinic((prev) => ({
                          ...prev,
                          contactNumber: value,
                          whatsappLink: `https://wa.me/${digits}`,
                        }));

                        // 🔑 THIS IS THE KEY LINE
                        const errorMsg = validateContactNumber(value);

                        setErrors((prev) => ({
                          ...prev,
                          contactNumber: errorMsg,
                        }));
                      }}
                    />

                    {errors.contactNumber && (
                      <p className="error-text">{errors.contactNumber}</p>
                    )}
                  </div>

                  <div className="input-group">
                    <label>Secondary Contact Number (optional)</label>

                    <PhoneInput
                      defaultCountry="IN"
                      countries={["IN"]}
                      international
                      withCountryCallingCode
                      countryCallingCodeEditable={false}
                      inputComponent={IndianPhoneInput}
                      value={newClinic.secondryNumber}
                      onChange={(value) => {
                        if (!value) {
                          setNewClinic((prev) => ({
                            ...prev,
                            secondryNumber: "",
                          }));
                          return;
                        }

                        const digits = value.replace(/\D/g, "");

                        if (digits.length !== 12) {
                          setErrors((prev) => ({
                            ...prev,
                            secondryNumber: "Invalid secondary number",
                          }));
                        } else {
                          setErrors((prev) => ({
                            ...prev,
                            secondryNumber: "",
                          }));
                        }

                        setNewClinic((prev) => ({
                          ...prev,
                          secondryNumber: value,
                        }));
                      }}
                    />

                    {errors.secondryNumber && (
                      <p className="error-text">{errors.secondryNumber}</p>
                    )}
                  </div>

                  <div className="input-group">
                    <label htmlFor="email">Email</label>
                    <div style={{ position: "relative" }}>
                      <input
                        id="email"
                        ref={emailRef}
                        type="email"
                        value={newClinic.email}
                        onBlur={(e) => {
                          setErrors((prev) => ({
                            ...prev,
                            email: validateEmail(e.target.value),
                          }));
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewClinic({ ...newClinic, email: val });
                          if (attemptedSubmit) {
                            const err = val
                              ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
                                ? ""
                                : "Please enter a valid email address."
                              : "";
                            setErrors((prev) => ({ ...prev, email: err }));
                          }
                        }}
                        placeholder="clinic@example.com"
                        aria-invalid={!!errors.email}
                        aria-describedby="emailError"
                        style={{
                          paddingRight: "36px",
                          borderColor: errors.email ? "#f87171" : undefined,
                        }}
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>WhatsApp Link (optional)</label>
                    <input
                      type="url"
                      value={newClinic.whatsappLink}
                      style={{ paddingRight: "36px" }}
                      onChange={(e) =>
                        setNewClinic({
                          ...newClinic,
                          whatsappLink: e.target.value,
                        })
                      }
                      placeholder="https://wa.me/1234567890"
                    />
                  </div>

                  <div className="input-group">
                    <label>Clinic Code (Auto-generated)</label>
                    <input
                      type="text"
                      value={newClinic.code}
                      disabled
                      style={{
                        background: "#f3f4f6",
                        color: "#6b7280",
                        paddingRight: "36px",
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "1rem",
                      justifyContent: "center",
                      marginTop: "2rem",
                    }}
                  >
                    <button
                      type="submit"
                      className="btn-primary"
                      disabled={loading}
                    >
                      {loading ? "Adding Clinic..." : "Add Clinic"}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      style={{
                        background: "#6b7280",
                        padding: "12px 24px",
                        borderRadius: "12px",
                        color: "white",
                        border: "none",
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Clinics Grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: "2rem",
              }}
            >
              {clinics.length === 0 ? (
                <div
                  style={{
                    gridColumn: "1 / -1",
                    textAlign: "center",
                    padding: "4rem",
                    color: "#9ca3af",
                  }}
                >
                  <FaClinicMedical
                    size={64}
                    style={{ marginBottom: "1rem", opacity: 0.5 }}
                  />
                  <p style={{ fontSize: "1.3rem" }}>
                    No clinics found. Add your first clinic to get started!
                  </p>
                </div>
              ) : (
                clinics.map((clinic) => (
                  <div
                    key={clinic.id || clinic._id}
                    className="card clinic-card"
                    style={{ padding: "1.8rem" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "1rem",
                      }}
                    >
                      <h3
                        style={{
                          fontSize: "1.5rem",
                          color: "#186476",
                          margin: 0,
                        }}
                      >
                        {clinic.clinicName || clinic.name}
                      </h3>

                      <div
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          alignItems: "center",
                        }}
                      >
                        <span
                          style={{
                            background: "#ecfdf5",
                            color: "#065f46",
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "0.85rem",
                            fontWeight: 600,
                          }}
                        >
                          {clinic.code}
                        </span>

                        <button
                          onClick={() => handleDeleteClinic(clinic)}
                          disabled={loading}
                          title="Delete clinic"
                          style={{
                            background: "transparent",
                            border: "none",
                            padding: "8px",
                            borderRadius: "8px",
                            cursor: loading ? "not-allowed" : "pointer",
                            display: "grid",
                            placeItems: "center",
                            boxShadow: "none",
                          }}
                        >
                          <FaTrashAlt style={{ color: "#ef4444" }} />
                        </button>
                      </div>
                    </div>

                    <div style={{ color: "#6b7280", lineHeight: "1.8" }}>
                      {(clinic.address ||
                        clinic.village ||
                        clinic.city ||
                        clinic.state) && (
                        <p>
                          <strong>Address:</strong>{" "}
                          {[
                            clinic.address,
                            clinic.village,
                            clinic.city,
                            clinic.state,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}

                      {clinic.contactNumber && (
                        <p>
                          <strong>Phone:</strong>{" "}
                          {formatIndianNumber(clinic.contactNumber)}
                        </p>
                      )}
                      {clinic.secondryNumber && (
                        <p>
                          <strong>Secondary Phone:</strong>{" "}
                          {formatIndianNumber(clinic.secondryNumber)}
                        </p>
                      )}
                      {clinic.email && (
                        <p>
                          <strong>Email:</strong> {clinic.email}
                        </p>
                      )}
                      {clinic.whatsappLink && (
                        <p>
                          <strong>WhatsApp:</strong>{" "}
                          <a
                            href={clinic.whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#25d366" }}
                          >
                            Open Chat
                          </a>
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => handleSelectClinic(clinic)}
                      className="btn-primary"
                      style={{
                        width: "100%",
                        marginTop: "1.5rem",
                        fontSize: "1.1rem",
                        padding: "14px",
                      }}
                    >
                      Enter Clinic Dashboard
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <DialogModal
        isOpen={dialog.isOpen}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onClose={closeDialog}
      />
      <WelcomeMessage
        isOpen={showWelcome}
        onClose={() => setShowWelcome(false)}
        userName={displayDoctorName}
        onAddClinicClicked={handleShowForm}
      />
    </>
  );
};

export default ClinicManagementPage;

import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";
import DialogModal from "../components/DialogModal";
import {
  registerUser,
  verifySignupOTP,
  resetError,
  resendSignupOTP,
  checkUserExists,
  generateAadhaarOtp,
  submitAadhaarOtp,
} from "../redux/Slices/authSlice";
import TermsModal from "../components/TermsModal";

const OtpInput = ({ length = 6, value = "", onChange }) => {
  const inputsRef = useRef([]);

  const getArr = () => {
    const arr = (value || "").split("");
    while (arr.length < length) arr.push("");
    return arr;
  };

  useEffect(() => {
    // autofocus first input when component mounts
    if (inputsRef.current[0]) inputsRef.current[0].focus();
  }, []);

  const handleChange = (index, e) => {
    const raw = e.target.value.replace(/\D/g, "");
    const char = raw ? raw.slice(-1) : "";
    const arr = getArr();
    arr[index] = char;
    const next = arr.join("");
    onChange(next);

    if (char && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    const arr = getArr();

    if (e.key === "Backspace") {
      e.preventDefault();
      if (arr[index]) {
        arr[index] = "";
        onChange(arr.join(""));
      } else if (index > 0) {
        inputsRef.current[index - 1]?.focus();
        arr[index - 1] = "";
        onChange(arr.join(""));
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index, e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);
    if (!pasted) return;

    const arr = getArr();
    for (let i = 0; i < pasted.length && index + i < length; i++) {
      arr[index + i] = pasted[i];
    }
    onChange(arr.join(""));

    const last = Math.min(length - 1, index + pasted.length - 1);
    inputsRef.current[last]?.focus();
  };

  const arr = getArr();

  return (
    <div className="otp-container">
      {Array.from({ length }).map((_, i) => (
        <div key={i} className="otp-box">
          <input
            ref={(el) => (inputsRef.current[i] = el)}
            className="otp-digit"
            type="number"
            inputMode="numeric"
            maxLength={1}
            value={arr[i] || ""}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={(e) => handlePaste(i, e)}
            aria-label={`OTP digit ${i + 1}`}
          />
        </div>
      ))}
    </div>
  );
};

export { OtpInput };

const SignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, signupOtpRequested, signupOtpVerified } = useSelector(
    (state) => state.auth,
  );

  // Steps
  const [step, setStep] = useState(1);
  const [resendTimer, setResendTimer] = useState(0);
  const [isVerifyingAadhaar, setIsVerifyingAadhaar] = useState(false);

  const [aadhaarStage, setAadhaarStage] = useState("input");
  // "input" | "otp" | "verified"

  // Form Data
  const [basic, setBasic] = useState({ name: "", email: "", phone: "" });
  // const [role, setRole] = useState("doctor");
  const [role, setRole] = useState("doctor");

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  // Doctor Specific
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [aadhaarFile, setAadhaarFile] = useState(null);

  // const [showAadhaarOtpBox, setShowAadhaarOtpBox] = useState(false);

  const [verificationId, setVerificationId] = useState(null);

  const [aadhaarVerified, setAadhaarVerified] = useState(false);

  // Multiple Degrees
  const [degrees, setDegrees] = useState([
    {
      degree: "",
      specialization: "",
      registrationNumber: "",

      certificate: null,
    },
  ]);

  // Optional Documents
  const [optionalDocs, setOptionalDocs] = useState({
    registrationProof: null,
    provisionalCertificate: null,
    internshipCertificate: null,
    clinicCard: null,
  });

  const [otp, setOtp] = useState("");

  // Dialog Modal
  const [dialog, setDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info", // info, success, error
  });

  const [aadhaarTxnId, setAadhaarTxnId] = useState(null);
  const [aadhaarOtp, setAadhaarOtp] = useState("");

  const showDialog = (title, message, type = "info") => {
    setDialog({ isOpen: true, title, message, type });
  };

  const closeDialog = () => setDialog({ ...dialog, isOpen: false });

  // Auto redirect after OTP success
  // useEffect(() => {
  //   if (signupOtpVerified) {
  //     navigate("/subscription");
  //   }
  // }, [signupOtpVerified, navigate]);

  // Resend OTP Timer
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Cleanup error on unmount
  useEffect(() => {
    return () => dispatch(resetError());
  }, [dispatch]);

  // Handlers
  const handleBasicChange = (e) => {
    let { name, value } = e.target;

    if (name === "name") {
      // Only alphabets + space allowed
      value = value.replace(/[^a-zA-Z ]/g, "");

      // Remove extra spaces
      value = value.replace(/\s+/g, " ");

      // Auto-Capitalize each word
      value = value
        .split(" ")
        .map((word) =>
          word
            ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            : "",
        )
        .join(" ");
    }

    if (name === "email") {
      // No uppercase allowed
      value = value.toLowerCase();

      // Remove spaces
      value = value.replace(/\s/g, "");

      // Allow only valid email characters
      value = value.replace(/[^a-z0-9@._-]/g, "");
    }

    if (name === "phone") {
      // allow only digits
      if (!/^\d*$/.test(value)) return;

      // limit to 10 digits
      if (value.length > 10) return;

      // strict Indian mobile format:
      // must start with 6,7,8,9
      if (value.length > 0 && !/^[6-9]/.test(value)) return;
    }

    setBasic((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addDegree = () => {
    setDegrees([
      ...degrees,
      {
        degree: "",
        specialization: "",
        registrationNumber: "",
        // registrationYear: "",
        certificate: null,
      },
    ]);
  };

  const removeDegree = (index) => {
    if (degrees.length > 1) {
      setDegrees(degrees.filter((_, i) => i !== index));
    }
  };

  const updateDegree = (index, field, value) => {
    const updated = [...degrees];
    updated[index][field] = value;
    setDegrees(updated);
  };

  const handleDegreeFile = (index, file) => {
    const updated = [...degrees];
    updated[index].certificate = file;
    setDegrees(updated);
  };

  const handleOptionalFile = (key, file) => {
    setOptionalDocs((prev) => ({ ...prev, [key]: file }));
  };

  // Validation
  const validateBasic = () => {
    if (!basic.name.trim()) return "Full name is required";

    if (!/^\S+@\S+\.\S+$/.test(basic.email)) return "Valid email is required";

    // Indian 10-digit mobile regex
    if (!/^[6-9]\d{9}$/.test(basic.phone))
      return "Enter a valid 10-digit Indian mobile number";

    return null;
  };

  const validateDoctor = () => {
    if (aadhaarNumber.length !== 12)
      return "Valid 12-digit Aadhaar number required";
    if (!aadhaarFile) return "Aadhaar document is required";

    for (let i = 0; i < degrees.length; i++) {
      const d = degrees[i];
      if (!d.degree.trim()) return `Degree ${i + 1}: Name is required`;
      if (!d.specialization.trim())
        return `Degree ${i + 1}: Specialization is required`;
      if (!d.registrationNumber.trim())
        return `Degree ${i + 1}: Registration number required`;
      if (!d.certificate) return `Degree ${i + 1}: Certificate required`;
      if (!d.registrationYear)
        return `Degree ${i + 1}: Registration Year required`;
    }
    return null;
  };

  const handleGenerateAadhaarOtp = async () => {
    if (aadhaarNumber.length !== 12)
      return showDialog(
        "Invalid",
        "Enter valid 12-digit Aadhaar number",
        "error",
      );

    setIsVerifyingAadhaar(true);

    try {
      const res = await dispatch(
        generateAadhaarOtp({ aadhaarNumber }),
      ).unwrap();

      setIsVerifyingAadhaar(false);

      // 🔥 CASE 1: Aadhaar already verified
      if (res.alreadyVerified) {
        setVerificationId(res.verificationId);
        setAadhaarVerified(true);
        setAadhaarStage("verified");
        // setShowAadhaarOtpBox(false);

        showDialog(
          "Already Verified",
          res.message || "Aadhaar already verified",
          "success",
        );
        return;
      }

      // 🔥 CASE 2: OTP freshly sent
      setAadhaarTxnId(res.txnId);
      // setShowAadhaarOtpBox(true);
      setAadhaarStage("otp");
      showDialog(
        "OTP Sent",
        "Aadhaar OTP sent to your registered mobile",
        "success",
      );
      localStorage.removeItem("rzp_device_id");
      localStorage.removeItem("rzp_checkout_anon_id");
    } catch (error) {
      setIsVerifyingAadhaar(false);
      showDialog("Failed", error || "Unable to generate Aadhaar OTP", "error");
    }
  };

  // Fake Aadhaar Verification

  const FilePreview = ({ file }) => {
    const [showPreview, setShowPreview] = useState(false);

    if (!file) return null;

    const fileURL = URL.createObjectURL(file);
    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";

    // Close on ESC key
    useEffect(() => {
      const handleEsc = (e) => {
        if (e.key === "Escape") setShowPreview(false);
      };
      window.addEventListener("keydown", handleEsc);
      return () => window.removeEventListener("keydown", handleEsc);
    }, []);

    return (
      <div style={{ marginTop: "6px" }}>
        {/* CLICKABLE FILE NAME */}
        <span
          style={{
            color: "#155b6c",
            textDecoration: "underline",
            cursor: "pointer",
            fontWeight: 600,
          }}
          onClick={() => setShowPreview(true)}
        >
          📄 {file.name}
        </span>

        {/* PREVIEW MODAL */}
        {showPreview && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 5000,
            }}
            onClick={() => setShowPreview(false)} // close on background click
          >
            <div
              onClick={(e) => e.stopPropagation()} // prevent closing inner
              style={{
                background: "white",
                padding: "20px",
                borderRadius: "12px",
                maxWidth: "90%",
                maxHeight: "90%",
                position: "relative",
                boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
              }}
            >
              {/* CLOSE BUTTON */}
              <button
                onClick={() => setShowPreview(false)}
                style={{
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  background: "#e63946",
                  color: "white",
                  border: "none",
                  borderRadius: "50%",
                  width: "32px",
                  height: "32px",
                  fontSize: "18px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>

              {/* IMAGE PREVIEW */}
              {isImage && (
                <img
                  src={fileURL}
                  alt="Preview"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "80vh",
                    borderRadius: "8px",
                  }}
                />
              )}

              {/* PDF PREVIEW */}
              {isPdf && (
                <a
                  href={fileURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: "18px",
                    color: "#155b6c",
                    textDecoration: "underline",
                  }}
                >
                  Open PDF in new tab
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleSubmitAadhaarOtp = async () => {
    if (aadhaarOtp.length !== 6)
      return showDialog("Invalid OTP", "Enter 6-digit Aadhaar OTP", "error");

    try {
      const res = await dispatch(
        submitAadhaarOtp({
          txnId: aadhaarTxnId,
          otp: aadhaarOtp,
        }),
      ).unwrap();

      setVerificationId(res?.verificationId);
      setAadhaarVerified(true); // ✅ Mark Aadhaar Verified
      // setShowAadhaarOtpBox(false); // 🔥 HIDE OTP UI COMPLETELY

      setAadhaarStage("verified");
      showDialog("Success", "Aadhaar verified successfully!", "success");
      // setShowAadhaarOtpBox(false);

      // ❌ DO NOT REGISTER HERE
      // submitRegistration();
    } catch (err) {
      showDialog("Failed", err || "Wrong Aadhaar OTP", "error");
    }
  };

  const goToNextStep = async () => {
    const err = validateBasic();
    if (err) return showDialog("Invalid Input", err, "error");

    try {
      // 1️⃣ API — Check if user already exists
      const existsRes = await dispatch(
        checkUserExists({ email: basic.email, phone: basic.phone }),
      ).unwrap();

      // 2️⃣ If exists → Stop user
      if (existsRes.exists) {
        return showDialog(
          "User Already Exists",
          `Account already exists with this ${
            existsRes.data?.email ? "email" : "phone"
          }.\nRole: ${existsRes.role}`,
          "error",
        );
      }

      // 3️⃣ If not exists → Continue normal flow
      if (role === "doctor") {
        setStep(2);
      } else {
        submitRegistration();
      }
    } catch (err) {
      showDialog("Error", err || "Unable to check user", "error");
    }
  };

  const submitRegistration = async () => {
    try {
      const payload = {
        name: basic.name.trim(),
        email: basic.email.toLowerCase().trim(),
        phone: basic.phone.trim(),
        role,
        verificationId, // 🔥 Required
      };

      if (role === "doctor") {
        payload.aadhaarNumber = aadhaarNumber;
        payload.aadhaarFile = aadhaarFile;

        // Doctor Degrees JSON (backend expects doctorDegrees)
        payload.degrees = degrees.map((d) => ({
          degree: d.degree.trim(),
          specialization: d.specialization.trim(),
          registrationNumber: d.registrationNumber.trim(),

          registrationYear: d.registrationYear.trim(),

          // registrationYear: d.registrationYear || "" // optional
        }));

        // Degree Certificates => degreeCertificate_0, degreeCertificate_1 ...
        payload.degreeCertificates = degrees.map((d) => d.certificate);

        // Optional Docs
        payload.registrationProof = optionalDocs.registrationProof || null;
        payload.provisionalCertificate =
          optionalDocs.provisionalCertificate || null;
        payload.internshipCertificate =
          optionalDocs.internshipCertificate || null;
        payload.clinicCard = optionalDocs.clinicCard || null;
      }

      await dispatch(registerUser(payload)).unwrap();

      setStep(3);
      setResendTimer(30);
      showDialog(
        "OTP Sent",
        `Verification code sent to ${basic.email}`,
        "success",
      );
    } catch (err) {
      const msg = err || "Registration failed. Please try again.";
      showDialog("Registration Failed", msg, "error");
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6)
      return showDialog("Invalid OTP", "Please enter 6-digit code", "error");

    try {
      const res = await dispatch(
        verifySignupOTP({ otpData: { contact: basic.email, code: otp } }),
      ).unwrap();

      // ✅ STORE DOCTOR ID IN LOCALSTORAGE
      if (res?.user?.id) {
        localStorage.setItem("doctorId", res.user.id);
        console.log("Doctor ID Stored After Registration:", res.user.id);
      }

      showDialog(
        "Verified!",
        "Account created successfully! Redirecting...",
        "success",
      );

      console.log("SUBSCRIPTION REDIREACTION");

      localStorage.removeItem("rzp_device_id");
      localStorage.removeItem("rzp_checkout_anon_id");
      navigate("/subscription", { replace: true });
    } catch (err) {
      showDialog("Invalid OTP", err || "Wrong OTP. Try again.", "error");
    }
  };

  const handleResend = async () => {
    try {
      if (resendTimer > 0) return;

      setResendTimer(30); // restart timer

      const res = await dispatch(
        resendSignupOTP({ contact: basic.email, role }),
      ).unwrap();

      showDialog("OTP Sent", res.message, "success");

      // Optional → autofill OTP during development
      console.log("Resent OTP:", res.otp);
    } catch (err) {
      showDialog("Failed", err || "Unable to resend OTP", "error");
    }
  };

  return (
    <>
      {/* Dialog Modal */}
      <DialogModal
        isOpen={dialog.isOpen}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onClose={closeDialog}
      />

      <div className="signup-page">
        <div className="signup-card">
          <div className="card-header">
            <img src={logo} alt="MediScript" className="logo" />
            <h2>Verify Your Email</h2>
          </div>

          {error && <div className="global-error">{error}</div>}

          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="step">
              <input
                type="text"
                name="name"
                placeholder="Full Name *"
                value={basic.name}
                onChange={handleBasicChange}
                disabled={loading}
                className="input-field"
              />

              <input
                type="email"
                name="email"
                placeholder="Email Address *"
                value={basic.email}
                onChange={handleBasicChange}
                disabled={loading}
                className="input-field"
              />
              <input
                type="text"
                name="phone"
                placeholder="Phone Number (10 digits) *"
                value={`+91 ${basic.phone}`}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, ""); // only digits
                  if (value.startsWith("91")) {
                    const phone = value.slice(2); // remove 91
                    if (phone.length <= 10) {
                      setBasic((prev) => ({ ...prev, phone }));
                    }
                  }
                }}
                maxLength={14} // +91 + space + 10 digits
                disabled={loading}
                className="input-field"
              />

              <input type="hidden" name="role" value="Doctor" />

              <button
                onClick={goToNextStep}
                disabled={loading}
                className="btn-primary"
              >
                {loading ? "Please wait..." : "Continue"}
              </button>
            </div>
          )}

          {/* Step 2: Doctor Details */}
          {step === 2 && (
            <div className="step">
              <h3 className="section-title">Aadhaar Verification*</h3>

              <div className="aadhaar-section">
                <div
                  className={`aadhaar-container ${
                    aadhaarStage === "verified" ? "verified" : ""
                  }`}
                >
                  {/* ===== STAGE 1: AADHAAR NUMBER ===== */}
                  {aadhaarStage === "input" && (
                    <>
                      <input
                        type="text"
                        placeholder="Aadhaar Number (12 digits)"
                        value={aadhaarNumber}
                        onChange={(e) =>
                          setAadhaarNumber(
                            e.target.value.replace(/\D/g, "").slice(0, 12),
                          )
                        }
                        maxLength={12}
                        className="aadhaar-input"
                      />

                      <button
                        onClick={handleGenerateAadhaarOtp}
                        disabled={
                          isVerifyingAadhaar || aadhaarNumber.length !== 12
                        }
                        className="aadhaar-btn"
                      >
                        {isVerifyingAadhaar ? "Sending..." : "Send OTP"}
                      </button>
                    </>
                  )}

                  {/* ===== STAGE 2: OTP (SAME INPUT BOX) ===== */}
                  {aadhaarStage === "otp" && (
                    <>
                      <input
                        type="text"
                        placeholder="Enter 6-digit Aadhaar OTP"
                        value={aadhaarOtp}
                        onChange={(e) =>
                          setAadhaarOtp(
                            e.target.value.replace(/\D/g, "").slice(0, 6),
                          )
                        }
                        maxLength={6}
                        className="aadhaar-input"
                      />

                      <button
                        onClick={handleSubmitAadhaarOtp}
                        className="aadhaar-btn"
                      >
                        Verify OTP
                      </button>
                    </>
                  )}

                  {/* ===== STAGE 3: VERIFIED ===== */}
                  {aadhaarStage === "verified" && (
                    <div className="aadhaar-verified-badge">
                      ✔ Aadhaar Verified
                    </div>
                  )}
                </div>
              </div>

              {/* {showAadhaarOtpBox && !aadhaarVerified && (
                <div className="aadhaar-otp-section">
                  <p className="otp-text">Enter Aadhaar OTP</p>

                  <OtpInput
                    length={6}
                    value={aadhaarOtp}
                    onChange={setAadhaarOtp}
                  />

                  <button
                    onClick={handleSubmitAadhaarOtp}
                    className="btn-primary"
                  >
                    Verify Aadhaar OTP
                  </button>
                </div>
              )} */}

              <div className="file-upload">
                <label>Aadhaar Document *</label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setAadhaarFile(e.target.files[0])}
                  className="file-input"
                />
                {aadhaarFile && (
                  <>
                    <span className="filename">{aadhaarFile.name}</span>
                    <FilePreview file={aadhaarFile} />
                  </>
                )}
              </div>

              <h4 className="section-title">Qualifications</h4>

              {degrees.map((deg, idx) => (
                <div key={idx} className="degree-card">
                  {degrees.length > 1 && (
                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeDegree(idx)}
                    >
                      ×
                    </button>
                  )}
                  <input
                    placeholder={`Degree ${idx + 1} (e.g. MBBS) *`}
                    value={deg.degree}
                    onChange={(e) =>
                      updateDegree(idx, "degree", e.target.value)
                    }
                    className="input-field"
                  />
                  {/* <input
                    placeholder="Specialization"
                    value={deg.specialization}
                    onChange={(e) =>
                      updateDegree(idx, "specialization", e.target.value)
                    }
                    className="input-field"
                  /> */}
                  <input
                    placeholder="Registration Number *"
                    value={deg.registrationNumber}
                    onChange={(e) =>
                      updateDegree(idx, "registrationNumber", e.target.value)
                    }
                    className="input-field"
                  />
                  <input
                    placeholder="Year of Registration (e.g. 2013) *"
                    value={deg.registrationYear}
                    onChange={(e) =>
                      updateDegree(
                        idx,
                        "registrationYear",
                        e.target.value.replace(/\D/g, ""),
                      )
                    }
                    maxLength={4}
                    className="input-field"
                  />

                  <div className="file-upload">
                    <label>Certificate {idx + 1} *</label>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => handleDegreeFile(idx, e.target.files[0])}
                      className="file-input"
                    />
                    {deg.certificate && (
                      <>
                        <span className="filename">{deg.certificate.name}</span>
                        <FilePreview file={deg.certificate} />
                      </>
                    )}
                  </div>
                </div>
              ))}

              {/* <button type="button" onClick={addDegree} className="btn-add">
                + Add Another Degree
              </button> */}

              {/* Optional Documents */}
              <h4 className="section-title">Additional Documents (Optional)</h4>
              {Object.keys(optionalDocs).map((key) => (
                <div key={key} className="file-upload">
                  <label>
                    {key === "registrationProof" && "Registration Proof"}
                    {key === "provisionalCertificate" &&
                      "Provisional Certificate"}
                    {key === "internshipCertificate" &&
                      "Internship Certificate"}
                    {key === "clinicCard" && "Clinic Establishment Certificate"}
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleOptionalFile(key, e.target.files[0])}
                    className="file-input"
                  />
                  {optionalDocs[key] && (
                    <FilePreview file={optionalDocs[key]} />
                  )}
                </div>
              ))}

              <div className="terms-box">
                <label className="terms-label">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                  />

                  <span>
                    I agree to the{" "}
                    <button
                      type="button"
                      className="terms-link"
                      onClick={() => setTermsOpen(true)}
                    >
                      Terms & Conditions
                    </button>{" "}
                    and confirm all uploaded documents are valid.
                  </span>
                </label>
              </div>

              <div className="btn-group">
                <button onClick={() => setStep(1)} className="btn-back">
                  Back
                </button>

                <button
                  onClick={submitRegistration}
                  disabled={!aadhaarVerified || loading}
                  className="btn-main"
                >
                  {loading ? "Registering..." : "Verify & Register"}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: OTP */}
          {step === 3 && (
            <div className="step">
              <p className="otp-text">
                We've sent a 6-digit code to <strong>{basic.email}</strong>
              </p>
              <OtpInput
                length={6}
                value={otp}
                onChange={(val) => setOtp(val)}
              />

              <div className="otp-resend-wrapper">
                <p className="otp-help">Didn’t receive the code?</p>

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendTimer > 0 || loading}
                  className="resend-link"
                >
                  {resendTimer > 0
                    ? `Resend OTP in ${resendTimer}s`
                    : "Resend OTP"}
                </button>
              </div>

              <div className="btn-group">
                <button
                  onClick={() => setStep(role === "doctor" ? 2 : 1)}
                  className="btn-secondary"
                >
                  Back
                </button>
                <button
                  onClick={handleVerifyOtp}
                  disabled={loading || otp.length !== 6}
                  className="btn-primary"
                >
                  {loading ? "Verifying..." : "Verify OTP"}
                </button>
              </div>
            </div>
          )}

          <p className="login-text">
            Already have an account? <a href="/signin">Sign In</a>
          </p>
        </div>
      </div>
      <TermsModal isOpen={termsOpen} onClose={() => setTermsOpen(false)} />

      {/* Internal CSS */}
      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .aadhaar-input {
          flex: 1;

          -webkit-appearance: none;
          -moz-appearance: none;
          appearance: none;

          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          background: transparent;

          padding: 14px 16px;
          font-size: 16px;
        }
        .aadhaar-input:focus,
        .aadhaar-input:focus-visible,
        .aadhaar-input:active {
          outline: none !important;
          box-shadow: none !important;
        }

        .aadhaar-input:-webkit-autofill,
        .aadhaar-input:-webkit-autofill:focus {
          -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
          box-shadow: 0 0 0 1000px transparent inset !important;
          -webkit-text-fill-color: #000;
        }
        .aadhaar-container:focus-within {
          border-color: #7fc6d8;
          box-shadow: none !important;
        }

        .signup-card,
        .step,
        .degree-card,
        .file-upload {
          width: 100%;
          max-width: 100%;
          overflow-x: hidden;
        }
        /* ================= PAGE ================= */
        .signup-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #dff3ff, #b7daf5);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 24px;
          font-family: "Inter", "Segoe UI", sans-serif;
        }

        /* ================= CARD ================= */
        .signup-card {
          background: #ffffff;
          padding: 40px 38px;
          border-radius: 22px;
          width: 100%;
          max-width: 620px;
          box-shadow: 0 18px 35px rgba(0, 0, 0, 0.12);
          border: 1px solid #e8f3f8;
        }

        .card-header {
          text-align: center;
          margin-bottom: 28px;
        }

        .logo {
          height: 85px;
          filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.15));
        }

        .card-header h2 {
          margin-top: 14px;
          color: #155b6c;
          font-size: 30px;
          font-weight: 700;
        }

        /* ================= INPUTS ================= */
        .input-field {
          width: 100%;
          padding: 15px 16px;
          margin-bottom: 18px;
          border: 1px solid #81c5d7;
          border-radius: 12px;
          font-size: 16px;
          background: #fff;
          transition: 0.25s;
        }

        .input-field:focus {
          border-color: #155b6c;
          box-shadow: 0 0 0 4px rgba(21, 91, 108, 0.18);
        }

        .section-title {
          margin: 28px 0 12px;
          color: #155b6c;
          font-size: 20px;
          font-weight: 700;
        }

        /* ================= FILE UPLOAD ================= */
        .file-upload {
          margin-bottom: 22px;
        }

        .file-upload label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
        }

        .file-input {
          width: 100%;
          max-width: 100%;
          padding: 10px;
          border: 2px dashed #76bdd5;
          border-radius: 10px;
          background: #f5fbfe;
          font-size: 14px;
        }

        .filename {
          font-size: 14px;
          color: #155b6c;
          margin-top: 6px;
        }

        /* ================= DEGREE CARD ================= */
        .degree-card {
          background: #f5fbfe;
          border: 1px dashed #7dc2d9;
          padding: 22px;
          border-radius: 12px;
          margin-bottom: 18px;
          position: relative;
        }

        .remove-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          background: #e63946;
          color: white;
          border: none;
          width: 30px;
          height: 30px;
          border-radius: 50%;
          font-size: 20px;
          cursor: pointer;
        }

        /* ================= BUTTONS ================= */
        .btn-primary {
          width: 100%;
          background: #155b6c;
          color: #fff;
          padding: 15px;
          font-weight: 700;
          font-size: 17px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          margin-top: 8px;
          transition: 0.25s;
        }

        .btn-primary:hover:not(:disabled) {
          background: #0e3f4c;
        }

        .btn-primary:disabled {
          opacity: 0.6;
        }

        .btn-secondary {
          width: 48%;
          background: #6c7a86;
          color: #fff;
          padding: 15px;
          border-radius: 12px;
          border: none;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-group {
          display: flex;
          gap: 14px;
          margin-top: 28px;
        }

        .btn-add {
          background: #17738a;
          color: #fff;
          border: none;
          padding: 12px 20px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
        }

        .btn-add:hover {
          background: #125a6c;
        }

        /* ================= OTP ================= */
        .otp-text {
          text-align: center;
          margin-bottom: 16px;
          color: #445;
          font-weight: 600;
        }

        .otp-container {
          display: flex;
          justify-content: center;
          gap: 14px;
          margin-bottom: 22px;
        }

        .otp-box {
          width: 62px;
          height: 72px;
          border-radius: 14px;
          border: 2px solid #7fc6d8;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .otp-digit {
          width: 100%;
          height: 100%;
          border: none;
          text-align: center;
          font-size: 2rem;
          font-weight: 700;
          background: transparent;
          color: #155b6c;
        }

        .otp-digit:focus {
          box-shadow: 0 0 0 4px rgba(21, 91, 108, 0.2);
          border-radius: 10px;
        }

        /* ================= AADHAAR ================= */
        .aadhaar-section {
          margin-bottom: 24px;
        }

        .aadhaar-container {
          display: flex;
          align-items: center;
          border: 2px solid #7fc6d8;
          border-radius: 14px;
          padding: 6px;
          background: #fff;
          transition: 0.25s;
        }

        .aadhaar-btn {
          background: #4fa3b8;
          color: #fff;
          border: none;
          border-radius: 10px;
          padding: 12px 18px;
          font-weight: 700;
          cursor: pointer;
        }

        .aadhaar-btn:hover:not(:disabled) {
          background: #155b6c;
        }

        .aadhaar-btn:disabled {
          opacity: 0.6;
        }

        /* ===== VERIFIED BADGE ===== */
        .aadhaar-container.verified {
          border-color: #28a745;
          background: #f4fff7;
        }

        .aadhaar-verified-badge {
          background: #28a745;
          color: #fff;
          padding: 10px 14px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
        }

        /* ================= TERMS ================= */
        .terms-box {
          margin-top: 20px;
          padding: 14px;
          background: #eef7fa;
          border-radius: 10px;
        }

        .terms-label {
          display: flex;
          gap: 12px;
        }

        .terms-link {
          background: none;
          border: none;
          color: #155b6c;
          font-weight: 700;
          cursor: pointer;
          text-decoration: underline;
        }

        /* ================= FOOTER ================= */
        .login-text {
          text-align: center;
          margin-top: 24px;
        }

        .login-text a {
          color: #17738a;
          font-weight: 700;
        }

        /* ================= MOBILE ================= */
        @media (max-width: 480px) {
          .signup-card {
            padding: 26px 20px;
          }

          .otp-box {
            width: 48px;
            height: 56px;
          }

          .aadhaar-container {
            flex-direction: column;
            gap: 10px;
          }

          .aadhaar-btn,
          .aadhaar-verified-badge {
            width: 100%;
            text-align: center;
          }
        }

        /* ================= RESPONSIVE ENHANCEMENTS ================= */

        /* ---------- Small Mobile (≤360px) ---------- */
        @media (max-width: 360px) {
          .signup-card {
            padding: 20px 16px;
            border-radius: 16px;
          }

          .logo {
            height: 60px;
          }

          .card-header h2 {
            font-size: 22px;
          }

          .input-field,
          .aadhaar-input {
            font-size: 14px;
            padding: 12px;
          }

          .btn-primary,
          .btn-secondary {
            font-size: 14px;
            padding: 12px;
          }
        }

        /* ---------- Mobile (≤480px) ---------- */
        @media (max-width: 480px) {
          .signup-page {
            padding: 12px;
          }

          .signup-card {
            padding: 24px 18px;
          }

          /* Aadhaar row stacks vertically */
          .aadhaar-container {
            flex-direction: column;
            gap: 12px;
            padding: 10px;
          }

          .aadhaar-btn,
          .aadhaar-verified-badge {
            width: 100%;
            text-align: center;
          }

          /* OTP */
          .otp-container {
            gap: 8px;
          }

          .otp-box {
            width: 44px;
            height: 52px;
          }

          .otp-digit {
            font-size: 1.4rem;
          }

          /* Buttons stack */
          .btn-group {
            flex-direction: column;
            gap: 12px;
          }

          .btn-secondary,
          .btn-primary {
            width: 100%;
          }

          /* Degree remove button */
          .remove-btn {
            width: 26px;
            height: 26px;
            font-size: 16px;
          }
        }

        /* ---------- Tablet (481px – 768px) ---------- */
        @media (min-width: 481px) and (max-width: 768px) {
          .signup-card {
            max-width: 560px;
            padding: 32px 28px;
          }

          .card-header h2 {
            font-size: 26px;
          }

          .input-field {
            font-size: 15px;
          }

          .otp-box {
            width: 56px;
            height: 64px;
          }
        }

        /* ---------- Laptop (769px – 1024px) ---------- */
        @media (min-width: 769px) and (max-width: 1024px) {
          .signup-card {
            max-width: 600px;
          }
        }

        /* ---------- Large Screens (≥1200px) ---------- */
        @media (min-width: 1200px) {
          .signup-card {
            max-width: 640px;
          }
        }

        @media (max-width: 480px) {
          .file-input {
            font-size: 13px;
            padding: 8px;
          }
        }

        .degree-card {
          width: 100%;
          max-width: 100%;
        }

        @media (max-width: 480px) {
          .degree-card {
            padding: 16px;
          }
        }

        @media (max-width: 480px) {
          .btn-group {
            flex-direction: column;
            gap: 12px;
          }

          .btn-group button {
            width: 100%;
          }
        }

        .btn-add {
          width: 100%;
          margin-top: 12px;
          text-align: center;
        }

        @media (max-width: 480px) {
          .aadhaar-container {
            width: 100%;
          }

          .aadhaar-input {
            width: 100%;
          }
        }

        .btn-back {
          flex: 0.9;
          background: #6f7f8a;
          color: #fff;
          padding: 14px 0;
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .btn-back:hover {
          background: #5e6c76;
        }

        .btn-main {
          flex: 1.6;
          background: #17738a;
          color: #ffffff;
          padding: 16px 0;
          border: none;
          border-radius: 18px;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .btn-main:hover:not(:disabled) {
          background: #5e8f98;
        }

        .btn-main:disabled {
          background: #b7cfd4;
          cursor: not-allowed;
        }

        @media (max-width: 480px) {
          .btn-group {
            flex-direction: column;
            gap: 12px;
          }

          .btn-back,
          .btn-main {
            width: 100%;
            border-radius: 14px;
          }
        }
        .resend-text {
          font-size: 13px;
          color: #7a9aa3;
          margin-bottom: 4px;
          text-align: center;
        }

        .otp-resend-wrapper {
          margin-top: 14px;
          text-align: center;
        }

        .otp-help {
          font-size: 13px;
          color: #6b7280;
          margin-bottom: 4px;
        }

        .resend-link {
          background: none;
          border: none;
          padding: 0;
          font-size: 14px;
          font-weight: 600;
          color: #17738a;
          cursor: pointer;
          text-decoration: underline;
        }

       

        /* 🔥 IMPORTANT FIX */
        .resend-link:focus,
        .resend-link:active {
          outline: none;
          background: transparent !important;
          box-shadow: none !important;
        }

        /* Disabled state */
        .resend-link:disabled {
          color: #9ca3af;
          cursor: not-allowed;
          text-decoration: none;
        }
        .resend-link:hover:not(:disabled) {
          color: #0e4f5f;
        }
      `}</style>
    </>
  );
};

export default SignUp;

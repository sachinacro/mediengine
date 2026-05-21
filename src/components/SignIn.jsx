import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
//This is a Signin Page
import {
  resetError,
  googleLogin,
  logout,
  fetchUserProfile,
  setToken,
  setUser,
  requestLoginOTP,
  verifyLoginOTP,
  resendSignupOTP,
} from "../redux/Slices/authSlice";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import logo from "../assets/logo.png";
import { setAuthHeader } from "../utils/axiosInstance";
import doctorImg from "../assets/portrait-smiling-handsome-male-doctor-man.jpg";
import receptionistImg from "../assets/5053643.jpg";
import googleLogo from "../assets/png-transparent-google-icon.png"; // Add Google logo
import { FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const OtpInput = ({ value, valueLength = 6, onChange }) => {
  const inputsRef = useRef([]);

  const valueArray = (value || "").split("");
  while (valueArray.length < valueLength) valueArray.push("");

  const setCharAt = (str, index, char) => {
    const arr = str.split("");
    arr[index] = char;
    return arr.join("");
  };

  const handleChange = (index, e) => {
    const raw = e.target.value;
    const digit = raw.replace(/\D/g, ""); // only numbers

    if (!digit) {
      // clear this box
      const newValue = setCharAt(value, index, "");
      onChange(newValue);
      return;
    }

    let newValue = value || "".padEnd(valueLength, " ");
    let currentIndex = index;

    // support typing/pasting multiple digits in one box
    for (let i = 0; i < digit.length && currentIndex < valueLength; i++) {
      newValue = setCharAt(newValue, currentIndex, digit[i]);
      currentIndex++;
    }

    newValue = newValue.replace(/ /g, ""); // clean up
    onChange(newValue);

    // move focus to next empty input
    const nextIndex = Math.min(index + digit.length, valueLength - 1);
    if (inputsRef.current[nextIndex]) {
      inputsRef.current[nextIndex].focus();
      inputsRef.current[nextIndex].select();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      if (valueArray[index]) {
        // clear current box only
        const newValue = setCharAt(value, index, "");
        onChange(newValue.replace(/ /g, ""));
      } else if (index > 0 && inputsRef.current[index - 1]) {
        // go to previous
        inputsRef.current[index - 1].focus();
      }
    }

    if (e.key === "ArrowLeft" && index > 0 && inputsRef.current[index - 1]) {
      e.preventDefault();
      inputsRef.current[index - 1].focus();
    }

    if (
      e.key === "ArrowRight" &&
      index < valueLength - 1 &&
      inputsRef.current[index + 1]
    ) {
      e.preventDefault();
      inputsRef.current[index + 1].focus();
    }
  };

  const handlePaste = (index, e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasteData) return;

    let newValue = value || "".padEnd(valueLength, " ");
    let currentIndex = index;

    for (let i = 0; i < pasteData.length && currentIndex < valueLength; i++) {
      newValue = setCharAt(newValue, currentIndex, pasteData[i]);
      currentIndex++;
    }

    newValue = newValue.replace(/ /g, "");
    onChange(newValue);

    // focus last filled input
    const lastIndex = Math.min(index + pasteData.length - 1, valueLength - 1);
    if (inputsRef.current[lastIndex]) {
      inputsRef.current[lastIndex].focus();
      inputsRef.current[lastIndex].select();
    }
  };

  return (
    <div style={styles.otpContainer}>
      {valueArray.map((digit, index) => (
        <input
          key={index}
          ref={(el) => (inputsRef.current[index] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          style={{
            ...styles.otpBox,
            textAlign: "center",
            fontSize: "2rem",
            fontWeight: "700",
            color: "#186476",
            lineHeight: "65px",
            background: "#fff",
            border: "2px solid #3fa3b9",
            outline: "none",
          }}
        />
      ))}
    </div>
  );
};

const SignIn = () => {
  const [selectedRole, setSelectedRole] = useState(null);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");

  // Doctor Email OTP States
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [showOtpPopup, setShowOtpPopup] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, user } = useSelector((state) => state.auth);
  const profileFetchRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => dispatch(resetError());
  }, [dispatch]);

  useEffect(() => {
    if (!user || !selectedRole) return;

    if (selectedRole === "doctor") {
      const isSubscribed =
        user?.subscription?.status === "active" ||
        user?.hasActiveSubscription === true;

      if (isSubscribed) {
        navigate("/clinic-management");
      } else {
        navigate("/subscription");
      }
    } else if (selectedRole === "receptionist") {
      // RECEPTIONIST KE LIYE SIRF clinicId CHECK KARO
      // PROFILE FETCH KARNE KI ZARURAT NAHI!
      const savedClinicId =
        localStorage.getItem("clinicId") ||
        localStorage.getItem("selectedClinicId");

      if (savedClinicId) {
        navigate("/receptionist-dashboard");
      } else {
        // Agar clinicId nahi mila → direct error dikhao (profile fetch mat karo)
        setFormError("Clinic not assigned. Please contact admin.");
      }
    }
  }, [user, selectedRole, navigate]);
  useEffect(() => {
    if (otpSent && resendTimer > 0) {
      timerRef.current = setTimeout(
        () => setResendTimer(resendTimer - 1),
        1000,
      );
    } else {
      clearTimeout(timerRef.current);
    }
    return () => clearTimeout(timerRef.current);
  }, [otpSent, resendTimer]);

  const handleGoogleLogin = async () => {
    setFormError("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();

      // LOGIN CALL
      const loginData = await dispatch(
        googleLogin({ token: idToken, role: "doctor" }),
      ).unwrap();

      // ✅ STORE DOCTOR ID IN LOCALSTORAGE
      if (loginData?.doctor?._id) {
        localStorage.setItem("doctorId", loginData.doctor._id);
        console.log("Doctor ID stored:", loginData.doctor._id);
      }
    } catch (err) {
      setFormError(err?.message || "Google login failed");
    }
  };

  // Send OTP
  const handleSendOtp = async () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email)) {
      toast.error("Please enter a valid email");
      return;
    }
    setOtpLoading(true);
    setFormError("");
    try {
      await dispatch(
        requestLoginOTP({ contact: email, role: "doctor" }),
      ).unwrap();

      setOtpSent(true);
      setResendTimer(30);

      // ✅ SHOW POPUP
      setShowOtpPopup(true);

      // ✅ Auto close after 2 sec
      setTimeout(() => setShowOtpPopup(false), 2000);
    } catch (err) {
      setFormError(err || "Failed to send OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email) return setFormError("Email missing.");

    try {
      setOtpLoading(true);
      setFormError("");

      await dispatch(
        resendSignupOTP({ contact: email.trim(), role: "doctor" }),
      ).unwrap();

      setResendTimer(30); // reset timer
    } catch (err) {
      setFormError(err || "Failed to resend OTP");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) return setFormError("Enter 6-digit OTP");

    setVerifyLoading(true);
    setFormError("");

    try {
      // Step 1: OTP verify - backend may return accessToken / user directly
      const verifyRes = await dispatch(
        verifyLoginOTP({
          contact: email.trim(),
          code: otp,
          role: "doctor",
        }),
      ).unwrap();

      // If verifyRes contains token, persist & set header
      const accessToken =
        verifyRes?.accessToken ||
        verifyRes?.token ||
        verifyRes?.data?.accessToken ||
        null;
      if (accessToken) {
        dispatch(setToken(accessToken));
        setAuthHeader(accessToken);
        localStorage.setItem("role", verifyRes.user.role);
        localStorage.setItem("token", accessToken);
      }

      // Step 2: fetch profile (preferred)
      const profileResponse = await dispatch(fetchUserProfile()).unwrap();
      const profileUser =
        profileResponse.user || profileResponse.doctor || profileResponse;

      if (profileUser) {
        dispatch(setUser(profileUser));
        const docId = profileUser._id || profileUser.id;
        if (docId) localStorage.setItem("doctorId", String(docId));
        const clinicId =
          profileUser?.clinicId ||
          profileUser?.clinic?.id ||
          profileUser?.clinic?._id;
        if (clinicId) {
          localStorage.setItem("clinicId", String(clinicId));
          localStorage.setItem("selectedClinicId", String(clinicId));
        }
      }

      // Step 3: redirection based on subscription
      const isSubscribed =
        profileResponse?.user?.subscription?.status === "active" ||
        profileResponse?.subscription?.status === "active" ||
        profileResponse?.user?.hasActiveSubscription;

      if (isSubscribed) {
        navigate("/clinic-management");
      } else {
        navigate("/subscription");
      }
    } catch (err) {
      console.error("Login failed:", err);
      setFormError(err?.message || "Invalid or expired OTP");
    } finally {
      setVerifyLoading(false);
    }
  };

  // Receptionist Login
  const handleReceptionistLogin = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!identifier.trim()) return setFormError("Please enter ID or Email");
    if (!password || password.length < 4)
      return setFormError("Password too short");

    try {
      const res = await fetch("https://api.mediscript.in/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
    if (!res.ok) {
  throw new Error(data.error || data.message || "Invalid credentials");
}
      const { user: apiUser, accessToken } = data;
      const clinicId =
        apiUser?.clinicId || apiUser?.clinic?.id || apiUser?.clinic?._id;
      console.log("Clinicc_ID", clinicId);
      if (!clinicId) return setFormError("Clinic not assigned");

      dispatch(setToken(accessToken));
      dispatch(setUser(apiUser));
      setAuthHeader(accessToken);
      localStorage.setItem("role", apiUser.role);
      localStorage.setItem("clinicId", String(clinicId));
      navigate("/receptionist-dashboard");
    } catch (err) {
      setFormError(err.message || "Invalid credentials");
    }
  };

  const handleBack = () => {
    setSelectedRole(null);
    setIdentifier("");
    setPassword("");
    setEmail("");
    setOtp("");
    setOtpSent(false);
    setResendTimer(30);
    setFormError("");
    dispatch(logout());
  };

  const handleSignupRedirect = () => navigate("/signup");

  // Role Selection
  if (!selectedRole) {
    return (
      <div style={styles.container}>
        <div style={styles.formContainer}>
          <div style={styles.header}>
            <img src={logo} alt="MediScript Logo" style={styles.logo} />
            {/* <h2 style={styles.title}>MediScript Login</h2> */}
          </div>
          <h3 style={styles.roleSelectionTitle}>Select Your Role</h3>
          {/* <h3>Select Your Role</h3> */}

          <div style={styles.roleCardContainer}>
            <div
              style={styles.roleCard}
              onClick={() => setSelectedRole("doctor")}
            >
              <img src={doctorImg} alt="Doctor" style={styles.roleImg} />
              <h4>Doctor</h4>
            </div>

            <div
              style={styles.roleCard}
              onClick={() => setSelectedRole("receptionist")}
            >
              <img
                src={receptionistImg}
                alt="Receptionist"
                style={styles.roleImg}
              />
              <h4>Receptionist</h4>
            </div>
          </div>

          {/* 👉 Yahan click ke baad section open hoga */}
          {selectedRole === "doctor" && (
            <div style={styles.openBox}>
              <h2>Doctor Panel</h2>
              <p>Doctor ka content yahan show hoga.</p>
            </div>
          )}

          {selectedRole === "receptionist" && (
            <div style={styles.openBox}>
              <h2>Receptionist Panel</h2>
              <p>Receptionist ka content yahan show hoga.</p>
            </div>
          )}

          <div style={styles.signupContainer}>
            <p style={styles.signupText}>Don't have an account?</p>
            <button onClick={handleSignupRedirect} style={styles.signupButton}>
              Sign Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Doctor Login Screen - Google Button Email ke neeche
  if (selectedRole === "doctor") {
    return (
      <div style={styles.container}>
        <div style={styles.formContainer}>
          <div style={styles.header}>
            <img src={logo} alt="MediScript Logo" style={styles.logo} />
            <h2 style={styles.title}>Doctor Login</h2>
          </div>

          {(error || formError) && (
            <div style={styles.errorContainer}>
              <p style={styles.error}>{error || formError}</p>
            </div>
          )}

          {/* Email Field */}
          {!otpSent ? (
            <>
              <div style={styles.formGroup}>
                <label style={styles.label}>Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  disabled={otpLoading}
                />
              </div>

              {/* Google Button - Email ke just neeche */}
              <div style={{ margin: "1rem 0", textAlign: "center" }}>
                <button
                  onClick={handleGoogleLogin}
                  disabled={loading || otpLoading}
                  style={styles.googleButton}
                >
                  <img
                    src={googleLogo}
                    alt="Google"
                    style={styles.googleIcon}
                  />
                  <span>
                    {loading ? "Logging in..." : "Continue with Google"}
                  </span>
                </button>
              </div>

              <button
                onClick={handleSendOtp}
                disabled={otpLoading || !email}
                style={{
                  ...styles.button,
                  borderRadius: "999px", // 🔵 FULL ROUND
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  opacity: otpLoading || !email ? 0.6 : 1,
                }}
              >
                {otpLoading ? (
                  <>
                    <span style={styles.loader}></span>
                    Sending OTP...
                  </>
                ) : (
                  "Send OTP"
                )}
              </button>
            </>
          ) : (
            // OTP Screen
            <form onSubmit={handleVerifyOtp}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Enter OTP</label>
                <p
                  style={{
                    fontSize: "0.9rem",
                    color: "#555",
                    marginBottom: "0.5rem",
                  }}
                >
                  Sent to <strong>{email}</strong>
                </p>
                {/* <input
                  type="text"
                  maxLength="6"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  style={styles.input}
                  autoFocus
                />*/}
                <OtpInput
                  length={6}
                  value={otp}
                  onChange={(val) => setOtp(val)}
                />
              </div>

              <div style={{ textAlign: "center", margin: "0.5rem 0" }}>
                {resendTimer > 0 ? (
                  <span style={{ color: "#666" }}>
                    Resend in {resendTimer}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={otpLoading}
                    style={{
                      ...styles.signupButton,
                      opacity: otpLoading ? 0.6 : 1,
                    }}
                  >
                    {otpLoading ? "Resending..." : "Resend OTP"}
                  </button>
                )}
              </div>

              <div style={styles.buttonContainer}>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtp("");
                    setResendTimer(30);
                  }}
                  style={{ ...styles.button, background: "#6b7280" }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={verifyLoading || otp.length !== 6}
                  style={styles.button}
                >
                  {verifyLoading ? "Verifying..." : "Verify & Login"}
                </button>
              </div>
            </form>
          )}

          <div style={styles.buttonContainer}>
            <button
              type="button"
              onClick={handleBack}
              style={{ ...styles.button, background: "#6b7280" }}
            >
              Back to Roles
            </button>
          </div>

          <div style={styles.signupContainer}>
            <p style={styles.signupText}>Don't have an account?</p>
            <button onClick={handleSignupRedirect} style={styles.signupButton}>
              Sign Up
            </button>
          </div>
        </div>
        {showOtpPopup && (
          <div style={styles.popupOverlay}>
            <div style={styles.popupBox}>
              <FaCheckCircle size={48} color="#16a34a" />
              <h3 style={{ marginTop: "0.75rem", color: "#186476" }}>
                OTP Sent Successfully
              </h3>
              <p style={{ fontSize: "0.9rem", color: "#555" }}>
                Please check your email
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Receptionist Login (unchanged)
  return (
    <div style={styles.container}>
      <div style={styles.formContainer}>
        <div style={styles.header}>
          <img src={logo} alt="MediScript Logo" style={styles.logo} />
          <h2 style={styles.title}>Receptionist Login</h2>
        </div>

        {(error || formError) && (
          <div style={styles.errorContainer}>
            <p style={styles.error}>{error || formError}</p>
          </div>
        )}

        <form onSubmit={handleReceptionistLogin} style={{ width: "100%" }}>
         <div style={styles.formGroup}>
  <label style={styles.label}>Mobile Number</label>
  <input
    type="tel"
    placeholder="Enter 10-digit mobile number"
    value={identifier}
    onChange={(e) => {
      let value = e.target.value;

      // 🔒 only digits
      value = value.replace(/\D/g, "");

      // 🔒 max 10 digits
      if (value.length > 10) return;

      setIdentifier(value);
    }}
    style={styles.input}
    disabled={loading}
    required
  />

  {/* ❌ Invalid number message */}
  {identifier &&
    identifier.length === 10 &&
    !/^[6-9]\d{9}$/.test(identifier) && (
      <span style={{ color: "red", fontSize: "12px" }}>
        Enter a valid Indian mobile number
      </span>
    )}
</div>


          <div style={styles.formGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              disabled={loading}
              required
            />
          </div>

          <div style={styles.buttonContainer}>
            <button
              type="button"
              onClick={handleBack}
              style={{ ...styles.button, background: "#6b7280" }}
              disabled={loading}
            >
              Back
            </button>
            <button type="submit" style={styles.button} disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>
        </form>

        <div style={styles.signupContainer}>
          <p style={styles.signupText}>Don't have an account?</p>
          <button onClick={handleSignupRedirect} style={styles.signupButton}>
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #e3f2fd, #a3dfe49f)",
  },
  formContainer: {
    background: "#fff",
    padding: "2rem",
    borderRadius: "16px",
    width: "100%",
    maxWidth: "400px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  },
  popupOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
  },

  popupBox: {
    background: "#fff",
    padding: "2rem",
    borderRadius: "16px",
    textAlign: "center",
    width: "90%",
    maxWidth: "320px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
  },

  roleSelectionTitle: { textAlign: "center", marginBottom: "1rem" },
  header: { textAlign: "center", marginBottom: "1rem" },
  logo: { height: "80px" },
  title: { color: "#186476", fontSize: "1.75rem", fontWeight: "700" },
  formGroup: { marginBottom: "1rem" },
  label: { display: "block", color: "#186476", marginBottom: "0.5rem" },
  input: {
    width: "100%",
    padding: "0.85rem",
    borderRadius: "8px",
    border: "1px solid #3fa3b9",
    fontSize: "1rem",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "0.85rem",
    border: "none",
    borderRadius: "8px",
    background: "#186476",
    color: "#fff",
    fontWeight: "600",
    cursor: "pointer",
  },
  buttonContainer: { display: "flex", gap: "0.75rem", marginTop: "1rem" },
  errorContainer: {
    background: "#fef2f2",
    color: "#dc2626",
    padding: "0.75rem",
    borderRadius: "8px",
    marginBottom: "1rem",
    textAlign: "center",
  },
  signupContainer: { textAlign: "center", marginTop: "1rem" },
  signupText: { color: "#186476" },
  signupButton: {
    background: "none",
    border: "none",
    color: "#186476",
    textDecoration: "underline",
    cursor: "pointer",
    fontWeight: "600",
  },
  otpContainer: {
    display: "flex",
    justifyContent: "center",
    gap: "0.75rem",
    marginTop: "0.5rem",
    marginBottom: "0.5rem",
  },
  otpBox: {
    width: "55px",
    height: "65px",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#fff",
  },
  otpInput: {
    width: "100%",
    height: "100%",
    border: "none",
    outline: "none",
    textAlign: "center", // centers horizontally
    lineHeight: "65px", // centers vertically
    fontSize: "2rem",
    fontWeight: "700",
    color: "#186476",
    background: "transparent",
  },
  roleCardContainer: {
    display: "flex",
    justifyContent: "space-between",
    gap: "1rem",
    margin: "1.5rem 0",
  },

  roleCard: {
    width: "48%",
    padding: "1rem",
    borderRadius: "12px",
    background: "#ffffff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    cursor: "pointer",
    textAlign: "center",
    transition: "0.2s",
  },
  roleCardHover: {
    transform: "scale(1.05)",
  },

  roleImg: {
    width: "80px",
    height: "80px",
    objectFit: "contain",
    marginBottom: "0.5rem",
  },

  googleButton: {
    width: "100%",
    padding: "0.85rem",
    border: "1px solid #dadce0",
    borderRadius: "8px",
    background: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.75rem",
    fontSize: "1rem",
    cursor: "pointer",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
  },

  googleIcon: {
    width: "22px",
    height: "22px",
  },
};

export default SignIn;

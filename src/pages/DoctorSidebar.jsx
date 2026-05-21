import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FaUserMd, FaSignOutAlt } from "react-icons/fa";
import logoImage from "../assets/logo.png";
import { getDoctorProfile } from "../redux/Slices/backupSlice";
import { logout } from "../redux/Slices/authSlice";
import { toast } from "react-toastify";

const DoctorSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { doctorProfile, loading } = useSelector((state) => state.backup);
  const { loading: authLoading } = useSelector((state) => state.auth || {});

  useEffect(() => {
    dispatch(getDoctorProfile());
  }, [dispatch]);

  const doctor = doctorProfile;

  const registryName = doctor?.doctorDegrees?.find(
    (d) => d?.registrationVerified && d?.registryInfo?.full_name,
  )?.registryInfo?.full_name;

  const primaryDegree =
    doctor?.doctorDegrees?.find((d) => d?.registrationVerified) ||
    doctor?.doctorDegrees?.[0];

  // Fallback image if no profile photo
  const profileImageUrl =
    doctor?.profilePhotoUrl || "https://via.placeholder.com/150?text=Dr";

  // Handle logout
  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      navigate("/login");
    } catch (err) {
      toast.error(err || "Logout failed. Please try again.");
    }
  };

  return (
    <div style={styles.layout}>
      <div style={styles.sidebar}>
        {/* ===== LOGO ===== */}
        <div style={styles.logoSection}>
          <img src={logoImage} alt="Hospital Logo" style={styles.logo} />
        </div>

        {/* ===== DOCTOR PROFILE ===== */}
        <div style={styles.profileCard}>
          <div style={styles.imageWrapper}>
            {loading ? (
              <div style={styles.skeletonImage}></div>
            ) : (
              <img
                src={profileImageUrl}
                alt="Doctor Profile"
                style={styles.profileImage}
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/150?text=Dr";
                }}
              />
            )}
          </div>

          {loading ? (
            <div style={{ textAlign: "center" }}>
              <div style={styles.skeletonText}></div>
              <div
                style={{
                  ...styles.skeletonText,
                  width: "80%",
                  margin: "8px auto",
                }}
              ></div>
              <div
                style={{
                  ...styles.skeletonText,
                  width: "60%",
                  margin: "8px auto",
                }}
              ></div>
            </div>
          ) : doctor ? (
            <>
              <h3 style={styles.profileName}>Dr. {registryName || ""}</h3>
              <p style={styles.profileDetail}>{doctor.email || "No email"}</p>
              <p style={styles.profileSub}>
                {primaryDegree?.degree || "MBBS"}
                {primaryDegree?.specialization
                  ? ` • ${primaryDegree.specialization}`
                  : ""}
              </p>
              <p style={{ fontSize: "0.8rem", opacity: 0.7, marginTop: "8px" }}>
                {doctor.subscription?.status === "active"
                  ? `Active till ${new Date(doctor.subscription.endDate).toLocaleDateString()}`
                  : "No active plan"}
              </p>
            </>
          ) : (
            <p style={{ opacity: 0.8 }}>No profile data</p>
          )}
        </div>

        {/* ===== MENU ===== */}
        <div style={styles.bottomMenu}>
          <button
            style={styles.navButton}
            onClick={() => navigate("/doctor-profile")}
          >
            <FaUserMd style={styles.icon} /> Profile
          </button>

          <button
            style={{ ...styles.navButton, ...styles.logout }}
            onClick={handleLogout}
            disabled={authLoading}
          >
            <FaSignOutAlt style={styles.icon} />{" "}
            {authLoading ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  layout: { display: "flex", minHeight: "100vh" },
  sidebar: {
    width: "210px",
    background: "linear-gradient(135deg, #186476, #3fa3b9)",
    padding: "1.5rem",
    color: "white",
    boxShadow: "2px 0 20px rgba(0, 0, 0, 0.15)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    position: "fixed",
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 1000,
  },
  logoSection: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: "0.75rem",
    borderRadius: "8px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
    marginBottom: "1.5rem",
  },
  logo: { width: "150px", height: "50px", objectFit: "contain" },
  profileCard: { textAlign: "center", marginBottom: "1.5rem" },
  imageWrapper: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    border: "4px solid #ffffff",
    padding: "3px",
    background: "#bbdefb",
    margin: "0 auto 0.75rem auto",
    boxShadow: "0 6px 15px rgba(0, 0, 0, 0.25)",
    overflow: "hidden",
  },
  profileImage: {
    width: "100%",
    height: "100%",
    borderRadius: "50%",
    objectFit: "cover",
    backgroundColor: "#fff",
  },
  skeletonImage: {
    width: "100%",
    height: "100%",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    animation: "pulse 1.5s ease-in-out infinite",
  },
  skeletonText: {
    height: "12px",
    background: "rgba(255,255,255,0.2)",
    borderRadius: "4px",
    margin: "8px auto",
    width: "70%",
    animation: "pulse 1.5s ease-in-out infinite",
  },
  profileName: {
    fontSize: "1.25rem",
    fontWeight: "600",
    marginBottom: "0.5rem",
  },
  profileDetail: { fontSize: "0.9rem", opacity: 0.95, marginBottom: "0.25rem" },
  profileSub: { fontSize: "0.85rem", opacity: 0.85, fontStyle: "italic" },
  bottomMenu: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  navButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: "0.5rem",
    background: "#ffffff",
    color: "#186476",
    fontWeight: "600",
    fontSize: "0.9rem",
    padding: "0.75rem 1rem",
    borderRadius: "8px",
    cursor: "pointer",
    border: "none",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
    transition: "all 0.3s ease",
  },
  logout: { background: "#e74c3c", color: "white" },
  icon: { fontSize: "1rem" },
};

// Hover effect + pulse animation for skeleton
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  button:hover:not(:disabled) { 
    transform: translateY(-2px); 
    background-color: #3fa3b9 !important; 
    color: #ffffff !important; 
    box-shadow: 0 8px 20px rgba(0,0,0,0.2);
  }
  button:disabled { opacity: 0.6; cursor: not-allowed; }
  @keyframes pulse {
    0% { opacity: 0.6; }
    50% { opacity: 1; }
    100% { opacity: 0.6; }
  }
`;
document.head.appendChild(styleSheet);

export default DoctorSidebar;

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  FaHospital,
  FaUserMd,
  FaUserFriends,
  FaUsers,
  FaFileAlt,
  FaCreditCard,
  FaPills,
  FaChartLine,
} from "react-icons/fa";
import logo from "../assets/logo.png";

import {
  FaBell,
  FaEnvelope,
  // FaUserCircle,
  FaSearch,
  FaComments,
} from "react-icons/fa";

// IMPORT APIs
import {
  fetchNotifications,
  searchPatients,
} from "../redux/Slices/notificationSlice";
import axiosInstance from "../utils/axiosInstance";
import { setPatients } from "../redux/Slices/receptionSlice";
import { fetchDoctorProfile } from "../redux/Slices/doctorDetailSlice";
// import PatientAnalytics from "../pages/PatientAnalytics"
import DashboardStats from "./DashboardStats";

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [searchText, setSearchText] = useState("");
  const clinicId = localStorage.getItem("selectedClinicId");
  const [patients, setPatients] = useState([]);
  const { doctorProfile } = useSelector((state) => state.doctorDetail);
  const registryFullName =
    doctorProfile?.doctorDegrees?.[0]?.registryInfo?.full_name;

  const displayDoctorName = registryFullName || "Doctor";

  console.log("Name", displayDoctorName);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchPatient();
    }, 400);
    return () => clearTimeout(delayDebounce);
  }, []);

  useEffect(() => {
    console.log("DOCTORRR 👉", doctorProfile);
  }, [doctorProfile]);
  const fetchPatient = async () => {
    try {
      const res = await axiosInstance.get(
        `/api/reception/patient/all?clinicId=${clinicId}`
      );
      setPatients(res?.patients || []);
      console.log("Patientsss", res?.patients);
    } catch (error) {
      console.log("error", error);
    }
  };

  const { currentClinic } = useSelector((state) => state.clinic);
const { notifications, searchResults, searchError } = useSelector(
  (state) => state.notifications
);


  // console.log("Doctor from redux:", doctor);
  useEffect(() => {
    dispatch(fetchDoctorProfile());
  }, [dispatch]);

  // LOAD NOTIFICATIONS
  useEffect(() => {
    if (currentClinic?._id) {
      dispatch(fetchNotifications({ clinicId: currentClinic._id }));
    }
  }, [dispatch, currentClinic]);

  // UNREAD COUNT
  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  // ⭐ SMART SEARCH: Name OR Flexible UHID
  const handleSearch = (value) => {
    setSearchText(value);

    if (!value || value.length < 2) return;

    const text = value.trim();

    // If contains ANY digit → UHID search
    const isUHID = /[0-9]/.test(text);

    const payload = {
      clinicId: currentClinic?._id,
      name: isUHID ? "" : text,
      uhid: isUHID ? text : "",
    };

    dispatch(searchPatients(payload));
  };

  // STYLES
  const styles = {
    header: {
      display: "flex",
      alignItems: "center",
      padding: "12px 24px",
      height: "72px",
      borderBottom: "1px solid #e5e7eb",
      background: "#fff",
    },
    center: {
      flex: 1, // 🔥 takes remaining space
      display: "flex",
      justifyContent: "center", // 🔥 centers search bar
    },
    left: {
      display: "flex",
      flexDirection: "row",
      justifyContent: "center",
      minWidth: "280px",
    },
    logoBlock: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    doctorInline: {
      fontSize: "15px",
      fontWeight: 800,
      color: "#0f172a",
      whiteSpace: "nowrap",
    },
    logo: {
      display: "flex",
      alignItems: "center",
    },
    subText: { fontSize: "13px", color: "#64748b" },
    searchBar: {
      flex: 1,
      maxWidth: "500px",
      display: "flex",
      alignItems: "center",
      background: "#f4f6f8",
      borderRadius: "25px",
      padding: "8px 15px",
      margin: "0 20px",
      position: "relative",
    },
    welcomeInline: {
      fontSize: "14px",
      color: "#334155",
      whiteSpace: "nowrap",
    },
    searchInput: {
      border: "none",
      outline: "none",
      background: "transparent",
      flex: 1,
      fontSize: "14px",
      marginLeft: "10px",
    },

    icons: {
      display: "flex",

      alignItems: "center",
      gap: "25px",
      fontSize: "22px",
    },

    notificationBadge: {
      position: "absolute",
      top: "-5px",
      right: "-5px",
      background: "red",
      color: "#fff",
      borderRadius: "50%",
      padding: "2px 6px",
      fontSize: "12px",
      fontWeight: "bold",
    },
    mainContent: { padding: "20px" },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "20px",
    },
    card: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "25px",
      borderRadius: "20px",
      color: "#fff",
      fontWeight: "600",
      fontSize: "16px",
      cursor: "pointer",
      minHeight: "120px",
      boxShadow: "0 6px 15px rgba(0,0,0,0.08)",
      transition: "0.3s",
      textAlign: "center",
    },
    icon: {
      fontSize: "36px",
      marginBottom: "12px",
      transition: "transform 0.3s ease",
    },

    myClinic: { background: "linear-gradient(135deg, #186476ff, #3fa3b9ff)" },
    doctorSuite: {
      background: "linear-gradient(135deg, #52a4a7ff, #1b7169ff)",
    },
    reception: { background: "linear-gradient(135deg, #1facc5a9, #07a5ada1)" },
    patients: { background: "linear-gradient(135deg, #347297ff, #24a18ab5)" },
    certificates: {
      background: "linear-gradient(135deg, #fceabb, #f8b500)",
      color: "#444",
    },
    accountBilling: {
      background: "linear-gradient(135deg, #4c9c8dff, #4b89a2ff)",
    },
    prescriptionLibrary: {
      background: "linear-gradient(135deg, #43cea2, #185a9d)",
    },
    analytics: { background: "linear-gradient(135deg, #2980b9, #6dd5fa)" },

    doctorName: {
      fontSize: "13px",
      fontWeight: 700,
      color: "#475569",
      marginTop: "8px",
      paddingTop: "6px",
      borderTop: "1px solid #e5e7eb",
      width: "fit-content",
    },

    // profileChip: {
    //   display: "flex",
    //   alignItems: "center",
    //   padding: "6px 12px",
    //   borderRadius: "999px",
    //   background: "#f1f5f9",
    //   fontSize: "13px",
    //   fontWeight: 500,
    //   color: "#0f172a",
    //   cursor: "pointer",
    //   whiteSpace: "nowrap",
    // },

    // profileName: {
    //   whiteSpace: "nowrap", // 🔥 no truncation
    // },
    right: {
      display: "flex",
      alignItems: "center",
      gap: "16px", // 👈 SPACE BETWEEN NAME & ICONS
    },
    logoBlock: {
      display: "flex",
      alignItems: "center",
      gap: "14px",
    },

    welcomeInline: {
      fontSize: "14px",
      color: "#334155",
      whiteSpace: "nowrap",
      lineHeight: 1,
    },
  };

  const cards = [
    {
      title: "My Clinic",
      icon: <FaHospital />,
      style: styles.myClinic,
      path: "/my-clinic",
    },
    {
      title: "Doctor Desk",
      icon: <FaUserMd />,
      style: styles.doctorSuite,
      path: "/doctor-suite",
    },
    {
      title: "Front Desk",
      icon: <FaUserFriends />,
      style: styles.reception,
      path: "/receptionist-dashboard",
    },
    {
      title: "Patients",
      icon: <FaUsers />,
      style: styles.patients,
      path: "/patients",
      wide: true,
    },
    {
      title: "Medical Certificates",
      icon: <FaFileAlt />,
      style: styles.certificates,
      path: "/certificates",
    },
    {
      title: "Billing",
      icon: <FaCreditCard />,
      style: styles.accountBilling,
      path: "/account-billing",
    },
    {
      title: "Prescription Library",
      icon: <FaPills />,
      style: styles.prescriptionLibrary,
      path: "/library",
    },
    {
      title: "Analytics & Reports",
      icon: <FaChartLine />,
      style: styles.analytics,
      path: "/analytics",
    },
  ];

  return (
    <>
      {/* RESPONSIVE CSS */}
      <style>{`
        @media (max-width: 1200px) { .grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 768px) {
          .grid { grid-template-columns: repeat(2, 1fr) !important; }
          .searchBar { flex: 100% !important; order: 2; margin: 10px 0 !important; }
          .icons { order: 1; }
        }
        @media (max-width: 480px) {
          .grid { grid-template-columns: repeat(2, 1fr) !important; gap: 10px !important; }
          .card { padding: 15px !important; font-size: 14px !important; }
          .icon { font-size: 28px !important; }
        }
          
      `}</style>

      {/* HEADER */}

      <div style={styles.header}>
        <div style={styles.left}>
          <div style={styles.logoBlock}>
            <img src={logo} alt="MediScript Logo" />

            {/* Welcome + Name inline */}
            {doctorProfile && (
              <span style={styles.welcomeInline}>
                Welcome&nbsp;
                <strong>Dr. {displayDoctorName}</strong>
              </span>
            )}
          </div>
        </div>

        {/* ⭐ SEARCH BAR WITH DROPDOWN */}
        <div style={styles.center}>
          <div className="search-bar" style={styles.searchBar}>
            <FaSearch style={{ color: "#666" }} />

            <input
              type="text"
              placeholder="Search Patient by Name or UHID"
              className="search-input"
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              style={styles.searchInput}
            />

            {/* 🔥 DROPDOWN RESULTS */}
{searchText.length > 1 && (
  <div
    style={{
      position: "absolute",
      top: "48px",
      left: "0",
      width: "100%",
      maxHeight: "260px",
      overflowY: "auto",
      background: "#fff",
      borderRadius: "10px",
      boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
      zIndex: 2000,
    }}
  >
    {searchResults.length > 0 ? (
      searchResults.map((p) => (
        <div
          key={p._id}
          style={{
            padding: "12px 14px",
            borderBottom: "1px solid #eee",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
          }}
          onClick={() => {
            navigate(`/patients/${currentClinic?._id}/${p._id}`);
            setSearchText("");
          }}
        >
          <strong>{p.name}</strong>
          <span style={{ fontSize: "13px", color: "#777" }}>
            UHID: {p.uhid}
          </span>
          <span style={{ fontSize: "13px", color: "#777" }}>
            Age: {p.age} | Gender: {p.gender}
          </span>
        </div>
      ))
    ) : (
      /* 🔥 API ERROR MESSAGE */
      <div
        style={{
          padding: "16px",
          textAlign: "center",
          color: "#ef4444",
          fontSize: "14px",
          fontWeight: 600,
        }}
      >
        {searchError || "Patient not found"}
      </div>
    )}
  </div>
)}


          </div>
        </div>

        {/* ICONS */}
        {/* ICONS */}

        <div style={styles.right}>
          <div style={styles.icons}>
            {/* CHAT ICON (placed before notifications) */}
            <div
              style={{ position: "relative", cursor: "pointer" }}
              onClick={() => navigate("/chat")} // ya /chats — jo route tum banaoge
            >
              <FaComments style={{ color: "#2563eb" }} />
              {/* chat unread count derived from notifications (fallback) */}
              {(() => {
                // derive unread chat count from notifications if chat slice not present
                const chatUnread = notifications
                  ? notifications.filter((n) => n.type === "message" && !n.read)
                      .length
                  : 0;
                return chatUnread > 0 ? (
                  <span style={styles.notificationBadge}>{chatUnread}</span>
                ) : null;
              })()}
            </div>

            {/* NOTIFICATIONS */}
            <div
              style={{ position: "relative", cursor: "pointer" }}
              onClick={() => navigate("/notifications")}
            >
              <FaBell style={{ color: "#ef4444" }} />
              {unreadCount > 0 && (
                <span style={styles.notificationBadge}>{unreadCount}</span>
              )}
            </div>

            {/* MESSAGES ICON (optional, keep/remove) */}
            {/* <FaEnvelope
            style={{ cursor: "pointer",color:"#0ea5a3" }}
            onClick={() => navigate("/messages")}
          /> */}

            {/* <FaUserCircle /> */}
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div style={styles.mainContent}>
        <DashboardStats clinicId={currentClinic?._id} />
        <div className="grid" style={styles.grid}>
          {cards.map((card) => (
            <div
              key={card.title}
              className="card"
              style={{
                ...styles.card,
                ...card.style,
                gridColumn: card.wide ? "span 2" : "span 1",
              }}
              onClick={() => navigate(card.path)}
            >
              <div style={styles.icon}>{card.icon}</div>
              {card.title}
            </div>
          ))}
        </div>

        {/* <PatientAnalytics /> */}
      </div>
      <style>{`
  /* input focus ring remove */
  .search-input {
    outline: none;
    border: none;
  }

  .search-input:focus,
  .search-input:focus-visible {
    outline: none !important;
    box-shadow: none !important;
  }

  /* search bar focus effect (recommended UX) */
  .search-bar:focus-within {
    background: #ffffff;
    box-shadow: 0 0 0 2px rgba(3, 91, 105, 0.25);
  }

img {
  height: 44px;
  width: auto;
}


`}</style>
    </>
  );
};

export default Dashboard;
//updated chat board

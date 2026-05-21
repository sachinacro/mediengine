// src/pages/reception/ReceptionPage.jsx
import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  registerPatient,
  fetchDailyCalendar,
  fetchPatients,
  fetchTodayDashboard,
  fetchAppointmentQueue,
  fetchTodayAppointments,
} from "../redux/Slices/receptionSlice";
import AddPatientForm from "../pages/reception/AddPatientForm";
import DoctorSidebar from "../pages/DoctorSidebar";
import Dashboard from "../pages/reception/Dashboard";
import PatientManagement from "../pages/reception/PatientManagement";
import Appointments from "./reception/Appointments";
import Billing from "../pages/reception/Billing";
// NewBill import removed
import DialogModal from "../components/DialogModal";
import PatientCertificates from "./reception/PatientCertificates";
import { logout } from "../redux/Slices/authSlice";
import SupportContacts from "./reception/SupportContacts";
import { useLocation, useNavigate } from "react-router-dom";
import { FaHospitalUser } from "react-icons/fa";
/**
 * Helper: read clinicId from localStorage safely
 */
const getSavedClinicId = () =>
  (
    localStorage.getItem("selectedClinicId") ||
    localStorage.getItem("clinicId") ||
    ""
  ).trim();

const ReceptionPage = () => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);
  const reception = useSelector((state) => state.reception);
  const { queue, loading: queueLoading } = useSelector(
    (state) => state.reception,
  );
  const role = localStorage.getItem("role");
  // Initialize clinicId from localStorage
  const [clinicId, setClinicId] = useState(() => getSavedClinicId());
  const { user, loading: authLoading } = useSelector((state) => state.auth);

  const allowedTabs = useMemo(() => {
    const baseTabs = ["dashboard"];

    // Agar user load nahi hua
    if (!user || authLoading) {
      return [...baseTabs, "supportContacts"];
    }

    // DOCTOR KO FULL RECEPTION ACCESS DO (sabse pehle check karo)
    if (user.role === "doctor") {
      return [
        "dashboard",
        "patients",
        "appointments",
        "billing",
        "PatientCertificates",
        "supportContacts",
      ];
    }

    // RECEPTIONIST KE LIYE — permissions ko sahi jagah se lo
    const permissions = user?.permissions || user?.user?.permissions || {};

    if (permissions.canViewPatients) {
      baseTabs.push("patients", "appointments");
    }
    if (permissions.canEditBills) {
      baseTabs.push("billing");
    }
    if (permissions.canIssueCertificates) {
      baseTabs.push("PatientCertificates");
    }

    baseTabs.push("supportContacts");
    return baseTabs;
  }, [user, authLoading]); // ← dependencies mein sirf user aur authLoading

  /* ──────────────────────── Dialog State ──────────────────────── */
  const [dialog, setDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });
  const showDialog = (title, message, type = "success") =>
    setDialog({ isOpen: true, title, message, type });
  const closeDialog = () => setDialog((prev) => ({ ...prev, isOpen: false }));

  //That is using for Fetch Dashboard Reception

  // Sync clinicId from auth + localStorage
  useEffect(() => {
    const idFromAuth =
      auth?.clinic?.id ||
      auth?.user?.clinicId ||
      auth?.user?.clinic?.id ||
      (Array.isArray(auth?.user?.clinics) && auth.user.clinics[0]?.id);

    if (idFromAuth) {
      const idStr = String(idFromAuth).trim();
      if (idStr && idStr !== clinicId) {
        console.log("Syncing clinicId from auth:", idStr);
        setClinicId(idStr);
        localStorage.setItem("selectedClinicId", idStr);
        localStorage.setItem("clinicId", idStr);
      }
    } else {
      const saved = localStorage.getItem("selectedClinicId");
      if (saved && saved !== clinicId) {
        setClinicId(String(saved).trim());
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth]);

  // Debug logs
  useEffect(() => {
    console.log("CLINIC DEBUG:", {
      selectedClinicId: localStorage.getItem("selectedClinicId"),
      reduxClinicId: auth?.clinic?.id,
      userClinicId: auth?.user?.clinicId,
      componentStateClinicId: clinicId,
    });
  }, [auth, clinicId]);

  // --- Redux Data ---
  const {
    patients = [],
    dailyCalendar = [],
    calendarLoading,
    calendarError,

    loading: patientLoading,
    error: patientError,

    // ⭐ Add these for Today Dashboard API
    todayDashboard = {}, // { todaysPatients, todaysAppointments, todaysBilling }
    dashboardLoading = false,
    dashboardError = null,
  } = reception;

  // --- Local UI States ---
  // const [activeTab, setActiveTab] = useState("dashboard");
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [calendarView, setCalendarView] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );

  const location = useLocation();
  const navigate = useNavigate();

  const query = new URLSearchParams(location.search);
  const tabFromQuery = query.get("tab");

  const [activeTab, setActiveTab] = useState(tabFromQuery || "dashboard");

  const handleTabChange = (tab) => {
    if (tab === activeTab) return; // 🛑 double render avoid

    setActiveTab(tab);

    const params = new URLSearchParams(location.search);
    params.set("tab", tab);

    navigate({ search: params.toString() }, { replace: true });
  };
  useEffect(() => {
    if (tabFromQuery && tabFromQuery !== activeTab) {
      setActiveTab(tabFromQuery);
    }
  }, [tabFromQuery]);

  const [newBill, setNewBill] = useState({
    patientId: "",
    consultationFee: "",
    service: "",
    customService: "",
    serviceAmount: "",
    discount: "0",
  });
  const [billErrors, setBillErrors] = useState({});

  const [appointments, setAppointments] = useState([]);
  const [billing, setBilling] = useState([]);
  const [reloadPatients, setReloadPatients] = useState(false);

  /*const facilityOptions = [
    "Consultation",
    "Lab Test",
    "Dressing",
    "Injection",
    "X-Ray",
    "ECG",
    "Pharmacy",
  ];
*/
  // --- FETCH DATA ON MOUNT / CLINIC CHANGE ---
  useEffect(() => {
    const currentClinicId = getSavedClinicId();
    if (currentClinicId) {
      console.log("RE-FETCHING DATA FOR CLINIC:", currentClinicId);
      dispatch(fetchPatients());
      const today = new Date().toISOString().split("T")[0];
      dispatch(fetchDailyCalendar({ date: today }));
    }
  }, [dispatch]);

  // Re-fetch calendar when date or clinic changes
  useEffect(() => {
    if (clinicId && selectedDate) {
      dispatch(fetchDailyCalendar({ date: selectedDate }));
    }
  }, [selectedDate, dispatch, clinicId]);

  // Listen to localStorage change (other tabs)
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === "selectedClinicId") {
        const newId = e.newValue;
        if (newId && newId !== clinicId) {
          console.log("CLINIC CHANGED (from another tab):", newId);
          setClinicId(newId);
          dispatch(fetchPatients());
          const today = new Date().toISOString().split("T")[0];
          dispatch(fetchDailyCalendar({ date: today }));
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [dispatch, clinicId]);

  useEffect(() => {
    if (activeTab === "dashboard") {
      const cid = getSavedClinicId();
      if (cid) {
        dispatch(fetchTodayDashboard({ clinicId: cid }));
        dispatch(fetchAppointmentQueue({ clinicId: cid }));
        dispatch(fetchTodayAppointments({ clinicId: cid }));
      }
    }
  }, [activeTab, dispatch]);

  // --- Register Patient ---
  const handleAddPatient = async (newPatientData) => {
    const payload = {
      clinicId: clinicId || newPatientData.clinicId,
      uhid: newPatientData.uhid || "",
      name: newPatientData.name || "",
      gender: newPatientData.gender || "",
      age: newPatientData.age ? Number(newPatientData.age) : undefined,
      phone: newPatientData.phone || newPatientData.mobile || "",
      address: newPatientData.address || "",
      category: newPatientData.category || "general",
      referredBy: newPatientData.referredBy,
      appointmentId: newPatientData.appointmentId,
    };

    try {
      const createdPatient = await dispatch(registerPatient(payload)).unwrap();
      const token = `T${String(
        createdPatient.id || patients.length + 1,
      ).padStart(3, "0")}`;
      showDialog("Patient Registered", `Token: ${token}`, "success");
      setShowPatientForm(false);
      setEditingPatient(null);
    } catch (err) {
      showDialog("Registration Failed", err || String(err), "error");
    }
  };

  // --- Handlers ---
  const handleEditPatient = (patient) => {
    setEditingPatient(patient);
    setShowPatientForm(true);
  };

  const handleBookAppointment = (patientId) => {
    const doctor = prompt("Doctor Name:");
    const time = prompt("Time:");
    if (!doctor || !time)
      return showDialog("Warning", "Both fields required", "warning");
    const token = `T${String(patientId).padStart(3, "0")}`;
    setAppointments((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        patientId,
        doctor,
        date: selectedDate,
        time,
        status: "waiting",
        token,
      },
    ]);
    showDialog("Appointment Booked", `${doctor} at ${time}`, "success");
  };

  const handleAddTransaction = () => {
    const errors = {};
    if (!newBill.patientId) errors.patientId = "Required";
    if (!newBill.consultationFee && !newBill.service && !newBill.customService)
      errors.amount = "Enter fee or service";

    if (Object.keys(errors).length) {
      setBillErrors(errors);
      return showDialog("Fix Errors", "Please fill required fields", "warning");
    }

    const total =
      parseFloat(newBill.consultationFee || 0) +
      parseFloat(newBill.serviceAmount || 0);
    const discount = parseFloat(newBill.discount || 0);

    setBilling((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        patientId: parseInt(newBill.patientId),
        amount: total,
        details: [newBill.customService || newBill.service || "Consultation"],
        date: selectedDate,
        discount,
      },
    ]);

    showDialog("Bill Created", `₹${(total - discount).toFixed(2)}`, "success");
    setNewBill({
      patientId: "",
      consultationFee: "",
      service: "",
      customService: "",
      serviceAmount: "",
      discount: "0",
    });
    setBillErrors({});
  };

  const handleLogout = async () => {
    if (window.confirm("Logout?")) {
      try {
        await dispatch(logout()).unwrap();
        localStorage.clear();
        window.location.href = "/";
      } catch {
        localStorage.clear();
        window.location.href = "/";
      }
    }
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  // --- Filters & helpers ---
  const filteredPatients = patients.filter(
    (p) =>
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.mobile?.includes(searchQuery) ||
      p.uhid?.includes(searchQuery),
  );

  const getTotalBilling = (patientId) =>
    billing
      .filter((b) => b.patientId === patientId)
      .reduce((sum, b) => sum + (b.amount - (b.discount || 0)), 0);

  //const waiting = patients.filter((p) => p.status === "Waiting");
  // const pending = patients.filter((p) => p.status === "Pending");
  //const emergency = patients.filter((p) => p.status === "Emergency");

  const onUpdateStatus = (id, status) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a)),
    );
  };

  const onSendReminder = (patientId, doctorId, time, date) => {
    showDialog(
      "Reminder Sent",
      `Patient ${patientId} at ${time} on ${date}`,
      "info",
    );
  };

  return (
    <>
      <DialogModal
        isOpen={dialog.isOpen}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onClose={closeDialog}
      />

      <style jsx>{`
        .reception-page {
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(135deg, #f0f4f8 0%, #d9e2ec 100%);
          min-height: 100vh;
        }

        .layout {
          display: flex;
          min-height: 100vh;
        }

        .container {
          flex: 1;
          padding: 2rem;
          transition: margin-left 0.3s ease;
          margin-left: ${isSidebarOpen ? "280px" : "0"};
        }

        .toggle-button {
          position: fixed;
          top: 20px;
          left: 20px;
          background: #186476;
          color: white;
          border: none;
          border-radius: 50%;
          width: 50px;
          height: 50px;
          font-size: 24px;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .toggle-button:hover {
          background: #134d5a;
          transform: scale(1.05);
        }

        /* ⭐ MAIN HEADER - centered for every tab */
        h1.header {
          display: flex;
          justify-content: center !important;
          align-items: center !important;
          text-align: center !important;
          font-size: 2.5rem;
          font-weight: 700;
          margin: 1rem 0 2rem;
          color: #1a3c5e;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        h1.header.header--appointments {
          flex-wrap: wrap !important;
          gap: 12px !important;
        }

        .tabs {
          display: flex;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .tab-button {
          padding: 12px 24px;
          border-radius: 12px;
          border: none;
          background: #ffffff;
          color: #186476;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
          min-width: 120px;
        }
        .tab-button:hover {
          background: #e6f3f7;
          transform: translateY(-2px);
        }
        .tab-button.active {
          background: linear-gradient(135deg, #186476, #134d5a);
          color: white;
          box-shadow: 0 6px 12px rgba(24, 100, 118, 0.3);
        }

        .logout-btn {
          position: fixed;
          top: 20px;
          right: 20px;
          background: linear-gradient(135deg, #dc3545, #c82333);
          color: white;
          border: none;
          padding: 12px 20px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);
          z-index: 1000;
          transition: all 0.3s ease;
        }
        .logout-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(220, 53, 69, 0.4);
        }

        .loading-text {
          text-align: center;
          color: #186476;
          font-size: 1.1rem;
          font-weight: 500;
        }

        .error-text {
          text-align: center;
          color: #dc3545;
          font-weight: 500;
          background: #ffe6e6;
          padding: 1rem;
          border-radius: 8px;
          margin: 1rem 0;
        }

        @media (max-width: 768px) {
          .container {
            margin-left: 0 !important;
            padding: 1rem;
          }
          .toggle-button {
            left: 15px;
            top: 15px;
            width: 45px;
            height: 45px;
            font-size: 20px;
          }
          .header {
            font-size: 2rem;
          }
          .tabs {
            gap: 0.5rem;
          }
          .tab-button {
            padding: 10px 16px;
            font-size: 0.9rem;
          }
        }
      `}</style>

      <div className="reception-page">
        {role !== "doctor" && (
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        )}

        <div className="layout">
          {isSidebarOpen && <DoctorSidebar />}

          <div className="container">
            {role === "doctor" && (
              <button className="toggle-button" onClick={toggleSidebar}>
                {isSidebarOpen ? "×" : "☰"}
              </button>
            )}

            {/*<h1 className="header">Reception Dashboard</h1>*/}

         <h1
  className={`header ${
    activeTab === "appointments" ? "header--appointments" : ""
  }`}
  style={{ gap: "12px" }}
>
  <FaHospitalUser
    style={{
      color: "#186476",
      fontSize: "2.2rem",
    }}
  />
  Front Desk
</h1>


            <div className="tabs">
           {allowedTabs.map((tab) => (
  <button
    key={tab}
    className={`tab-button ${activeTab === tab ? "active" : ""}`}
    onClick={() => handleTabChange(tab)}
  >
    {tab === "dashboard"
      ? "Live OPD"
      : tab === "PatientCertificates"
        ? "Medical Certificates"
        : tab === "supportContacts"
          ? "Emergency Contact"
          : tab === "appointments"
            ? "Appointments"
            : tab.charAt(0).toUpperCase() + tab.slice(1)}
  </button>
))}

            </div>

            {patientLoading && (
              <p className="loading-text">Loading patients...</p>
            )}
            {patientError && <p className="error-text">{patientError}</p>}

            {showPatientForm && (
              <AddPatientForm
                onSave={handleAddPatient}
                onClose={() => {
                  setShowPatientForm(false);
                  setEditingPatient(null);
                }}
                existingPatient={editingPatient}
                showDialog={showDialog}
                reloadPatients={reloadPatients}
                setReloadPatients={setReloadPatients}
              />
            )}

            {activeTab === "dashboard" && (
              <Dashboard
                patients={patients}
                appointments={appointments}
                billing={billing}
                selectedDate={selectedDate}
                waiting={queue?.waiting || []}
                consultedPendingReports={queue?.consultedPendingReports} // 📍 CHANGED
                completed={queue?.completed || []} // 📍 CHANGED
                emergency={queue?.emergency || []}
                queueLoading={queueLoading}
                handleUpdatePatientStatus={() => {}}
                dailyCalendar={dailyCalendar}
                calendarLoading={calendarLoading}
                calendarError={calendarError}
                // ⭐ Add these 3 props for Today Dashboard API
                todayDashboard={todayDashboard} // {todaysPatients, todaysAppointments, todaysBilling}
                dashboardLoading={dashboardLoading} // loading flag
                dashboardError={dashboardError}
                // LIVE TODAY'S APPOINTMENTS (THIS IS WHAT WAS MISSING!)
                todayAppointments={reception.todayAppointments || []}
                todayAppointmentsLoading={reception.todayAppointmentsLoading}
                todayAppointmentsCount={reception.todayAppointmentsCount || 0}
              />
            )}

            {activeTab === "patients" && (
              <PatientManagement
                patients={filteredPatients}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                setShowPatientForm={setShowPatientForm}
                handleBookAppointment={handleBookAppointment}
                handleEditPatient={handleEditPatient}
                setActiveTab={setActiveTab}
                setNewBill={setNewBill}
                clinicIdProp={clinicId}
                reloadPatients={reloadPatients}
              />
            )}

            {activeTab === "appointments" && (
              <Appointments
                appointments={appointments}
                patients={patients}
                calendarView={calendarView}
                setCalendarView={setCalendarView}
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
                handleUpdateStatus={onUpdateStatus}
                handleSendReminder={onSendReminder}
                clinicId={clinicId}
                showDialog={showDialog}
              />
            )}

            {activeTab === "billing" && (
              <Billing
                patients={patients}
                billing={billing}
                getTotalBilling={getTotalBilling}
                clinicId={clinicId}
                showDialog={showDialog}
              />
            )}

            {activeTab === "PatientCertificates" && (
              <PatientCertificates
                patients={patients}
                clinicId={clinicId}
                showDialog={showDialog}
              />
            )}
            {/* ← ADD THIS BLOCK ONLY → */}
            {activeTab === "supportContacts" && <SupportContacts />}
          </div>
        </div>
      </div>
    </>
  );
};

export default ReceptionPage;

import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { FaBars } from "react-icons/fa";
import DoctorSidebar from "./DoctorSidebar";
import PatientSearchBar from "../pages/Histoy/PatientSearchBar";
import StatsCards from "../pages/Histoy/StatsCards";
import PatientGrid from "../pages/Histoy/PatientGrid";
import DemographicsTab from "../pages/Histoy/DemographicsTab";
import HistoryTab from "../pages/Histoy/HistoryTab";
import VitalsTab from "../pages/Histoy/VitalsTab";
import VisitsTab from "../pages/Histoy/VisitsTab";
import ReportsTab from "../pages/Histoy/ReportsTab";
import BillingTab from "../pages/Histoy/BillingTab";
import FollowUpsTab from "../pages/Histoy/FollowUpsTab";
import NotificationToast from "../pages/Histoy/NotificationToast";
import axiosInstance from "../utils/axiosInstance";
import AddPatientForm from "./Doctor/AddPatientForm";
// import AddPatientForm from "./reception/AddPatientForm";
// import AddPatientForm from "./Doctor/AddPatientForm";
import { FaUser } from "react-icons/fa";

const API_BASE_URL = "https://api.mediscript.in/api";

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [prescriptionData, setPrescriptionData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [totalPatients, setTotalPatients] = useState(0);

  const [refresh, setRefresh] = useState(false);

  const [notification, setNotification] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isAddingPatient, setIsAddingPatient] = useState(false);
  const [editPatient, setEditPatient] = useState();
  const location = useLocation();

  const query = new URLSearchParams(location.search);

  const patientIdFromQuery = query.get("patientId");
  const tabFromQuery = query.get("tab");
  const [activeTab, setActiveTab] = useState(tabFromQuery || "demographics");

  const [stats, setStats] = useState({
    total: 0,
    followUps: 0,
    billing: 0,
  });

  // const { list: consultationPatients = [] } = useSelector(
  //   (state) => state.patients || {},
  // );
  // const hasActiveConsultation = consultationPatients.length > 0;

  const hasActiveConsultation = patients.some(
    (p) =>
      p.status === "in-consultation" ||
      p.appointmentStatus === "in-consultation",
  );

  useEffect(() => {
    if (!patientIdFromQuery || !patients.length) return;

    const patient = patients.find((p) => p._id === patientIdFromQuery);
    if (!patient) return;

    setSelectedPatient(patient);
    fetchPatientPrescriptions(patient._id);
  }, [patientIdFromQuery, patients]);

  useEffect(() => {
    if (tabFromQuery && tabFromQuery !== activeTab) {
      setActiveTab(tabFromQuery);
    }
  }, [tabFromQuery]);

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;

    setActiveTab(tab);

    const params = new URLSearchParams(location.search);
    if (selectedPatient?._id) {
      params.set("patientId", selectedPatient._id);
    }
    params.set("tab", tab);

    navigate({ search: params.toString() }, { replace: true });
  };

  const toastTimeout = useRef(null);
  const navigate = useNavigate();
  const { clinicId: urlClinicId } = useParams();

  const { token: reduxToken, user } = useSelector((state) => state.auth || {});
  const currentClinic = useSelector((state) => state.clinic?.currentClinic);
  console.log("currentClinic", currentClinic);
  const token = reduxToken || localStorage.getItem("token");

  const clinicId =
    urlClinicId ||
    currentClinic?._id ||
    localStorage.getItem("selectedClinicId") ||
    localStorage.getItem("clinicId") ||
    user?.clinicId;
  const clinicName = currentClinic?.name || "";
  console.log("clinicName", clinicName);
  const [isEditing, setIsEditing] = useState(false);

  const [newPatient, setNewPatient] = useState({
    name: "",
    gender: "male",
    age: "",
    phone: "",
    email: "",
    address: "",
  });
  console.log("selected Patients", selectedPatient);
  useEffect(() => {
    if (clinicId && !urlClinicId) {
      navigate(`/patients/${clinicId}`, { replace: true });
    }
  }, [clinicId, urlClinicId, navigate]);

  const showNotification = (msg, type = "success") => {
    setNotification({ message: msg, type });
    if (toastTimeout.current) clearTimeout(toastTimeout.current);
    toastTimeout.current = setTimeout(() => setNotification(null), 4000);
  };

  // Fetch all patients (for list)
  const fetchPatients = async () => {
    if (!clinicId || !token) return;

    try {
      const { data } = await axiosInstance.get(
        `${API_BASE_URL}/reception/patient/all`,
        {
          params: { clinicId },
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const list = (data.patients || []).map((p) => ({
        ...p,
        UHID: p.uhid,
        address: p.address,
      }));

      setPatients(list);

      // ✅ STORE API STATS
      setStats({
        total: Number(data.total ?? 0),
        followUps: Number(data.todayFollowUpCount ?? 0),
        billing: Number(data.totalAmountToday ?? 0),
      });
    } catch (err) {
      showNotification("Failed to load patient list", "error");
    }
  };

  const handlePatientUpdated = async (uhid) => {
    // 1️⃣ refresh patient list
    await fetchPatients();

    // 2️⃣ reselect updated patient
    const updated = patients.find((p) => (p.uhid || p.UHID) === uhid);

    if (updated) {
      setSelectedPatient(updated);
      fetchPatientPrescriptions(updated._id);
    }
  };

  const calculateAgeFromDOB = (dob) => {
    if (!dob) return { age: "", ageUnit: "" };

    const birthDate = new Date(dob);
    const today = new Date();

    const diffDays = Math.floor((today - birthDate) / (1000 * 60 * 60 * 24));

    if (diffDays < 30) {
      return { age: diffDays, ageUnit: "Days" };
    }

    const diffMonths =
      today.getMonth() -
      birthDate.getMonth() +
      12 * (today.getFullYear() - birthDate.getFullYear());

    if (diffMonths < 12) {
      return { age: diffMonths, ageUnit: "Months" };
    }

    let diffYears = today.getFullYear() - birthDate.getFullYear();
    if (
      today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() &&
        today.getDate() < birthDate.getDate())
    ) {
      diffYears--;
    }

    return { age: diffYears, ageUnit: "Years" };
  };

  // Fetch full prescription data when patient clicked
  // Inside PatientsPage.jsx → fetchPatientPrescriptions function ko replace karo yeh se

  // PatientsPage.jsx → fetchPatientPrescriptions function ko REPLACE kar do

  const fetchPatientPrescriptions = async (patientId) => {
    const clinicId = localStorage.getItem("selectedClinicId");
    try {
      const patient = patients.find((p) => p._id === patientId);
      if (!patient) return;

      const { data } = await axiosInstance.get(
        `/api/doctor/prescriptions/by-uhid/${patient.uhid}`,
        {
          params: {
            clinicId,
          },
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (!data.success || !data.data) {
        setPrescriptionData((prev) => ({
          ...prev,
          [patientId]: {
            ...patient,
            vitals: {},
            history: [],
            prescriptions: [],
            investigations: [],
            followUps: [],
            visits: [],
            billing: [],
          },
        }));
        return;
      }

      const item = data.data;
      // Before rendering BillingTab

      // ✅ Prepare visits array
      const visits = (data.visits || []).map((v) => ({
        visitId: v._id,
        appointmentId: v.appointmentId,
        date: new Date(v.date).toLocaleDateString("en-IN"),
        time: v.time,
        status: v.status,
        visitType: v.visitType,
        tokenNumber: v.tokenNumber,
        billing: (v.billing || []).map((b) => ({
          billNumber: b.billNumber,
          totalAmount: b.totalAmount,
          paymentMethod: b.paymentMethod,
          status: b.status,
          createdAt: new Date(b.createdAt).toLocaleDateString("en-IN"),
        })),
      }));

      const aggregatedBilling = visits.flatMap((visit) =>
        (visit.billing || []).map((b) => ({
          invoice: b.billNumber || "-",
          amount: b.totalAmount || 0,
          paymentMethod: b.paymentMethod || "N/A",
          status: b.status === "paid" ? "Paid" : "Due",
          date: b.createdAt || visit.date,
          consultation: b.consultation || 0,
          services: b.services || "N/A",
          discount: b.discount || 0,
          tax: b.tax || 0,
        })),
      );

      // ✅ Group patient data
      const grouped = {
        _id: patientId,
        name: item.patient.name,
        UHID: item.patient.uhid,
        gender: item.patient.gender,
        age: item.patient.age,
        ageUnit: item.patient.ageUnit,
        dob: item.patient.dob,
        phone: item.patient.phone || "-",
        address: item.patient.address || "-",
        reports: item.patient.reports || [],

        // Vitals
        // 🫀 Vitals History (date wise)
        vitalsHistory: (data.history || [])
          .filter((h) => h.vitals)
          .map((h) => ({
            date: new Date(h.createdAt).toLocaleString("en-IN"),
            ...h.vitals,
          }))
          .sort((a, b) => new Date(b.date) - new Date(a.date)),

        history: (data.history || []).map((h, index) => {
          console.log(
            `History[${index}] customizedMedicines:`,
            h.customizedMedicines,
          );
          console.log(`History[${index}] investigations:`, h.investigations);

          return {
            _id: h._id,
            createdAt: h.createdAt,
            snapshotType: h.snapshotType,
            chiefComplaints: h.chiefComplaints,
            hpi: h.hpi,
            pastMedicalHistory: h.pastMedicalHistory,
            pastSurgicalHistory: h.pastSurgicalHistory,
            familyHistory: h.familyHistory,
            allergies: h.allergies,
            customizedMedicines: h.customizedMedicines || [],
            // ✅ ADD THIS LINE (MOST IMPORTANT)
            investigations: h.investigations || [],
            provisionalDiagnosis: h.provisionalDiagnosis, // ✅ ADD
            finalDiagnosis: h.finalDiagnosis,
          };
        }),

        // Prescriptions (single prescription for reference)
        prescriptions: [
          {
            id: item._id,
            date: new Date(item.createdAt).toLocaleDateString("en-IN"),
            doctor: "Dr.",
            chiefComplaints: item.chiefComplaints,
            hpi: item.hpi,
            provisionalDiagnosis: item.provisionalDiagnosis,
            finalDiagnosis: item.finalDiagnosis,
            treatmentPlan: item.treatmentPlan,
            medicines: item.customizedMedicines || [],
            status: item.status,
            examinationFindings: item.examinationFindings,
          },
        ],

        // Investigations
        investigations:
          item.investigations?.map((inv) => ({
            name: inv.name,
            result: inv.result || "Pending",
            date: new Date(item.createdAt).toLocaleDateString("en-IN"),
          })) || [],

        // Follow-ups
        followUps: item.followUp?.nextAppointmentDate
          ? [
              {
                date: new Date(
                  item.followUp.nextAppointmentDate,
                ).toLocaleDateString("en-IN"),
                notes: "Follow-up advised",
                status: item.status === "approved" ? "Completed" : "Pending",
              },
            ]
          : [],

        // Visits with billing per visit
        visits,

        // ✅ Aggregate all billing for BillingTab
        billing: aggregatedBilling,
      };

      console.log("grouped", grouped);

      // Save in state
      setPrescriptionData((prev) => ({
        ...prev,
        [patientId]: grouped,
      }));
    } catch (err) {
      console.error("Error fetching patient prescriptions:", err);
    }
  };

  useEffect(() => {
    if (clinicId && token) {
      fetchPatients();
      setIsLoading(false);
    }
  }, [clinicId, token, refresh]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchPatients();
      return;
    }
    try {
      const { data } = await axiosInstance.get(
        `${API_BASE_URL}/reception/patient/search`,
        {
          params: { clinicId, query: searchTerm.trim() },
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const list = (data.patients || data.data || []).map((p) => ({
        ...p,
        UHID: p.uhid,
      }));
      setPatients(list);
    } catch (err) {
      showNotification("Search failed", "error");
    }
  };

  const filteredPatients = patients.filter((p) =>
    [p.name, p.uhid, p.phone].some((f) =>
      f?.toString().toLowerCase().includes(searchTerm.toLowerCase()),
    ),
  );

  const handleAddPatient = async () => {
    if (
      !newPatient.name?.trim() ||
      !newPatient.phone?.trim() ||
      !newPatient.age
    ) {
      showNotification("Name, Phone & Age required", "error");
      return;
    }
    setIsAddingPatient(true);
    const clinicId = localStorage.getItem("selectedClinicId");
    try {
      const { data } = await axiosInstance.post(
        `${API_BASE_URL}/reception/patient/register?clinicId=${clinicId}`,
        {
          clinicId: clinicId,
          ...newPatient,
          age: +newPatient.age,
          category: "general",
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      showNotification(`${data.patient.name} added!`, "success");
      setNewPatient({
        name: "",
        gender: "male",
        age: "",
        phone: "",
        email: "",
        address: "",
      });
      setShowAddForm(false);
      fetchPatients();
    } catch (err) {
      showNotification(err.response?.data?.message || "Failed", "error");
    } finally {
      setIsAddingPatient(false);
    }
  };

  const handlePatientClick = (patient) => {
    setSelectedPatient(patient);
    fetchPatientPrescriptions(patient._id);

    const params = new URLSearchParams();
    params.set("patientId", patient._id);
    params.set("tab", "demographics");

    navigate({ search: params.toString() }, { replace: true });
  };

  const labelStyle = {
    fontWeight: 600,
    color: "#334155",
    fontSize: "0.9rem",
  };

  const inputStyle = {
    padding: "16px",
    border: "2px solid #e2e8f0",
    borderRadius: "14px",
    fontSize: "1.1rem",
    outline: "none",
  };
  const emptyTextStyle = {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "1.3rem",
  };

  const patientDetail = selectedPatient
    ? prescriptionData[selectedPatient._id] || selectedPatient
    : null;
  console.log("Patient Details", patientDetail);

  const onPatientUpdated = async (uhid) => {
    console.log("lkjhgf");
    // 1️⃣ Re-fetch full patient list
    await fetchPatients();

    // 2️⃣ Re-select updated patient
    const updatedPatient = patients.find(
      (p) => p.uhid === uhid || p.UHID === uhid,
    );

    if (updatedPatient) {
      setSelectedPatient(updatedPatient);
      fetchPatientPrescriptions(updatedPatient._id);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {isSidebarOpen && <DoctorSidebar />}

      <div
        style={{
          flex: 1,
          padding: "32px",
          background: "#f8fafc",
          marginLeft: isSidebarOpen ? "250px" : "0",
          transition: "margin-left 0.3s ease",
        }}
      >
        {/* Menu Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            zIndex: 1000,
            background: "#186476",
            color: "#fff",
            border: "none",
            padding: "8px 14px",
            borderRadius: "12px",
            fontWeight: "bold",
            fontSize: "2rem",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          <FaBars size={22} />
        </button>

        {/* Header */}
        <h1
          style={{
            fontSize: "2.8rem",
            fontWeight: "800",
            color: "#186476",
            textAlign: "center",
            marginBottom: "32px",
            textShadow: "0 2px 4px rgba(0,0,0,0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
          }}
        >
          <FaUser
            style={{
              fontSize: "2.6rem",
              color: "#186476",
            }}
          />
          Patient Dashboard
        </h1>

        {/* Search + Add Button Row - Perfectly Balanced */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginBottom: "28px",
            flexWrap: "wrap",
          }}
        >
          {/* Big & Beautiful Search Bar */}
          <div style={{ flex: "1 1 420px", minWidth: "300px" }}>
            <PatientSearchBar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onSearch={handleSearch}
            />
          </div>

          {/* Slim & Elegant Add Button */}
          {!hasActiveConsultation && (
            <button
              onClick={() => setShowAddForm(true)}
              style={{
                background: "#186476",
                color: "#fff",
                padding: "14px 32px",
                border: "none",
                borderRadius: "12px",
                fontSize: "1.05rem",
                fontWeight: "600",
                cursor: "pointer",
                boxShadow: "0 6px 16px rgba(24, 100, 118, 0.3)",
                transition: "all 0.2s ease",
                whiteSpace: "nowrap",
              }}
            >
              + Add Patient
            </button>
          )}
        </div>

        <StatsCards
          stats={{
            total: stats.total,
            pendingFollowUps: stats.followUps,
            outstanding: stats.billing,
          }}
        />

        {/* Add Patient Modal */}
        {showAddForm && (
          // <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
          //   <div style={{ background: "#fff", padding: "44px", borderRadius: "24px", width: "90%", maxWidth: "560px", boxShadow: "0 30px 90px rgba(0,0,0,0.3)" }}>
          //     <h2 style={{ textAlign: "center", color: "#186476", marginBottom: "32px", fontSize: "2.2rem", fontWeight: "700" }}>
          //       Add New Patient
          //     </h2>
          //     <div
          //       style={{
          //         display: "grid",
          //         gridTemplateColumns: "1fr 1fr",
          //         gap: "20px",
          //       }}
          //     >
          //       {/* Name */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Name *</label>
          //         <input
          //           placeholder="Enter patient name"
          //           value={newPatient.name}
          //           onChange={(e) =>
          //             setNewPatient({ ...newPatient, name: e.target.value })
          //           }
          //           style={inputStyle}
          //         />
          //       </div>

          //       {/* Gender */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Gender *</label>
          //         <select
          //           value={newPatient.gender}
          //           onChange={(e) =>
          //             setNewPatient({ ...newPatient, gender: e.target.value })
          //           }
          //           style={inputStyle}
          //         >
          //           <option value="">Select gender</option>
          //           <option value="male">Male</option>
          //           <option value="female">Female</option>
          //           <option value="other">Other</option>
          //         </select>
          //       </div>
          //       {/* DOB */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Date of Birth *</label>
          //         <input
          //           type="date"
          //           value={newPatient.dob}
          //           onChange={(e) => {
          //             const dob = e.target.value;
          //             const { age, ageUnit } = calculateAgeFromDOB(dob);

          //             setNewPatient({
          //               ...newPatient,
          //               dob,
          //               age,
          //               ageUnit,
          //             });
          //           }}
          //           style={inputStyle}
          //         />
          //       </div>

          //       {/* Age */}
          //       {/* Age */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Age</label>

          //         <div style={{ display: "flex", gap: "10px" }}>
          //           <input
          //             value={newPatient.age}
          //             readOnly
          //             style={{
          //               ...inputStyle,
          //               flex: 1,
          //               background: "#f1f5f9",
          //               cursor: "not-allowed",
          //             }}
          //           />

          //           {/* <input
          //             value={newPatient.ageUnit}
          //             readOnly
          //             style={{
          //               ...inputStyle,
          //               width: "120px",
          //               background: "#f1f5f9",
          //               cursor: "not-allowed",
          //             }}
          //           /> */}
          //         </div>
          //       </div>

          //       {/* Phone */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Phone *</label>
          //         <input
          //           type="number"
          //           placeholder="Enter phone number"
          //           value={newPatient.phone}
          //           onChange={(e) =>
          //             setNewPatient({ ...newPatient, phone: e.target.value })
          //           }
          //           style={inputStyle}
          //         />
          //       </div>

          //       {/* Email */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Age Unit *</label>
          //         <input
          //           value={newPatient.ageUnit}
          //           readOnly
          //           style={inputStyle}
          //         />
          //       </div>

          //       {/* Address */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Address *</label>
          //         <input
          //           type="text"
          //           placeholder="Enter address"
          //           value={newPatient.address}
          //           onChange={(e) =>
          //             setNewPatient({ ...newPatient, address: e.target.value })
          //           }
          //           style={inputStyle}
          //         />
          //       </div>

          //       {/* Father Name */}
          //       <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          //         <label style={labelStyle}>Father Name *</label>
          //         <input
          //           type="text"
          //           placeholder="Enter father name"
          //           value={newPatient.fatherName}
          //           onChange={(e) =>
          //             setNewPatient({ ...newPatient, fatherName: e.target.value })
          //           }
          //           style={inputStyle}
          //         />
          //       </div>

          //       {/* DOB */}

          //     </div>

          //     <div style={{ marginTop: "40px", display: "flex", justifyContent: "flex-end", gap: "20px" }}>
          //       <button onClick={() => { setShowAddForm(false); setNewPatient({ name: "", gender: "male", age: "", phone: "", email: "", address: "" }); }} style={{ padding: "14px 32px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
          //       <button onClick={handleAddPatient} disabled={isAddingPatient} style={{ padding: "14px 36px", background: "#186476", color: "#fff", border: "none", borderRadius: "12px", cursor: isAddingPatient ? "not-allowed" : "pointer", fontWeight: "600", opacity: isAddingPatient ? 0.7 : 1 }}>
          //         {isAddingPatient ? "Adding..." : "Add Patient"}
          //       </button>
          //     </div>
          //   </div>
          // </div>
          <AddPatientForm
            onClose={() => setShowAddForm(false)}
            isLoading={false}
            refresh={refresh}
            setRefresh={setRefresh}
          />
        )}

        {/* Main Content */}
        {isLoading ? (
          <div
            style={{
              textAlign: "center",
              marginTop: "140px",
              fontSize: "2rem",
              color: "#186476",
              fontWeight: "600",
            }}
          >
            Loading patients...
          </div>
        ) : selectedPatient ? (
          <div style={{ marginTop: "40px" }}>
            <div
              style={{
                textAlign: "center",
                position: "relative",
                marginBottom: "36px",
              }}
            >
              <h2
                style={{
                  fontSize: "2.8rem",
                  color: "#186476",
                  fontWeight: "800",
                }}
              >
                {selectedPatient.name || "lll" || patientDetail?.name}
              </h2>
              <p
                style={{
                  color: "#64748b",
                  fontSize: "1.3rem",
                  marginTop: "8px",
                }}
              >
                UHID: {selectedPatient.UHID || patientDetail?.UHID}
              </p>
              <button
                onClick={() => {
                  setSelectedPatient(null);
                  navigate(`/patients/${clinicId}`, { replace: true });
                }}
                style={{
                  position: "absolute",
                  left: 0,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "#dc2626",
                  color: "#fff",
                  padding: "14px 28px",
                  border: "none",
                  borderRadius: "14px",
                  fontWeight: "bold",
                  fontSize: "1.1rem",
                }}
              >
                ← Back to Patients
              </button>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "14px",
                justifyContent: "center",
                marginBottom: "36px",
              }}
            >
              {[
                "demographics",
                "history",
                "vitals",
                "visits",
                "investigations",
                "billing",
                "followups",
              ].map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  style={{
                    padding: "16px 32px",
                    background: activeTab === tab ? "#186476" : "#f1f5f9",
                    color: activeTab === tab ? "#fff" : "#475569",
                    border: "none",
                    borderRadius: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {tab === "followups"
                    ? "Follow-ups"
                    : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div
              style={{
                background: "#fff",
                padding: "44px",
                borderRadius: "24px",
                boxShadow: "0 12px 40px rgba(0,0,0,0.08)",
              }}
            >
              {/* DEMOGRAPHICS */}
              {activeTab === "demographics" && (
                <DemographicsTab
                  patient={selectedPatient}
                  isEditing={isEditing}
                  setIsEditing={setIsEditing}
                  editPatient={editPatient}
                  setEditPatient={setEditPatient}
                  setIsLoading={setIsLoading}
                  onPatientUpdated={onPatientUpdated} // ✅ THIS IS THE KEY
                />
              )}

              {/* HISTORY */}
              {activeTab === "history" &&
                (patientDetail?.history?.length ? (
                  <HistoryTab
                    history={patientDetail.history}
                    patient={patientDetail}
                  />
                ) : (
                  <p style={emptyTextStyle}>No history recorded</p>
                ))}

              {/* VITALS */}
              {activeTab === "vitals" &&
                (patientDetail?.vitalsHistory?.length ? (
                  <VitalsTab
                    vitalsHistory={patientDetail.vitalsHistory}
                    patient={patientDetail}
                  />
                ) : (
                  <p style={emptyTextStyle}>No vitals recorded</p>
                ))}

              {/* VISITS */}
              {activeTab === "visits" &&
                (patientDetail?.prescriptions?.length ? (
                  <VisitsTab
                    history={patientDetail.history}
                    visits={patientDetail.visits} // use visits instead of prescriptions
                    patient={patientDetail}
                  />
                ) : (
                  <p style={emptyTextStyle}>No visits yet</p>
                ))}

              {/* REPORTS */}
              {activeTab === "investigations" &&
                (patientDetail ? (
                  <ReportsTab
                    history={patientDetail.history || []}
                    reports={patientDetail.reports || []}
                  />
                ) : (
                  <p style={emptyTextStyle}>No reports or investigations</p>
                ))}

              {/* BILLING */}
              {activeTab === "billing" &&
                (patientDetail?.billing?.length ? (
                  <BillingTab patient={patientDetail} />
                ) : (
                  <p style={emptyTextStyle}>No billing records</p>
                ))}

              {/* FOLLOW UPS */}
              {activeTab === "followups" &&
                (patientDetail?.followUps?.length ? (
                  <FollowUpsTab
                    followUps={patientDetail.followUps}
                    patient={patientDetail}
                  />
                ) : (
                  <p style={emptyTextStyle}>No follow-ups</p>
                ))}
            </div>
          </div>
        ) : (
          <PatientGrid
            patients={filteredPatients}
            onSelectPatient={handlePatientClick}
          />
        )}

        {notification && <NotificationToast notification={notification} />}
      </div>
    </div>
  );
};

export default PatientsPage;

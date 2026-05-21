// src/pages/Patients/PatientsPage.jsx
import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import DoctorSidebar from "../Prescription/DoctorSidebar";
import PatientSearchBar from "./PatientSearchBar";
import StatsCards from "./StatsCards";
import PatientGrid from "./PatientGrid";
import DemographicsTab from "./DemographicsTab";
import HistoryTab from "./HistoryTab";
import VitalsTab from "./VitalsTab";
import VisitsTab from "./VisitsTab";
import ReportsTab from "./ReportsTab";
import BillingTab from "./BillingTab";
import FollowUpsTab from "./FollowUpsTab";
import NotificationToast from "./NotificationToast";
import axiosInstance from "../../utils/axiosInstance";

const API_BASE_URL = "https://api.mediscript.in/api";

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [prescriptionData, setPrescriptionData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeTab, setActiveTab] = useState("demographics");
  const [notification, setNotification] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isAddingPatient, setIsAddingPatient] = useState(false);

  console.log("patientsppppppsdjsnd",patients)

  const toastTimeout = useRef(null);
  const navigate = useNavigate();
  const { clinicId: urlClinicId } = useParams();

  const { token: reduxToken, user } = useSelector((state) => state.auth || {});
  const currentClinic = useSelector((state) => state.clinic?.currentClinic);
  const token = reduxToken || localStorage.getItem("token");

  const clinicId = urlClinicId || currentClinic?._id || localStorage.getItem("selectedClinicId") || localStorage.getItem("clinicId") || user?.clinicId;
  const clinicName = currentClinic?.name || "Clinic";

  const [newPatient, setNewPatient] = useState({
    name: "", gender: "male", age: "", phone: "", email: "", address: ""
  });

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
      const { data } = await axiosInstance.get(`${API_BASE_URL}/reception/patient/all`, {
        params: { clinicId },
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = (data.patients || data.data || []).map(p => ({
        ...p,
        UHID: p.uhid,
        address: p.address ? `${p.address.locality || ""}, ${p.address.city || ""}`.trim() || "-" : "-"
      }));
      setPatients(list);
    } catch (err) {
      showNotification("Failed to load patient list", "error");
    }
  };

  // Fetch full prescription data when patient clicked
 // Inside PatientsPage.jsx → fetchPatientPrescriptions function ko replace karo yeh se

// PatientsPage.jsx → fetchPatientPrescriptions function ko REPLACE kar do

const fetchPatientPrescriptions = async (patientId) => {
  try {
    const patientUhid = patients.find(p => p._id === patientId)?.uhid;

    const { data } = await axiosInstance.get(`${API_BASE_URL}/doctor/prescriptions`, {
      params: { clinicId, patientId },
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!data.success || !data.data.length) {
      const basicPatient = patients.find(p => p._id === patientId);
      setPrescriptionData(prev => ({
        ...prev,
        [patientId]: { ...basicPatient, vitals: {}, history: [], prescriptions: [], investigations: [], followUps: [], billing: [] }
      }));
      return;
    }

    const prescriptions = data.data;
    const grouped = {
      _id: patientId,
      name: prescriptions[0].patient.name,
      UHID: prescriptions[0].patient.uhid,
      gender: prescriptions[0].patient.gender,
      age: prescriptions[0].patient.age,
      phone: prescriptions[0].patient.phone || "-",
      email: prescriptions[0].patient.email || "",
      address: prescriptions[0].patient.address
        ? `${prescriptions[0].patient.address.locality || ""}${prescriptions[0].patient.address.locality && prescriptions[0].patient.address.city ? ", " : ""}${prescriptions[0].patient.address.city || ""}`.trim() || "-"
        : "-",

      // Initialize arrays
      vitals: {},
      history: [],
      prescriptions: [],
      investigations: [],
      followUps: [],
      billing: []
    };

    prescriptions.forEach(item => {
      // === VITALS (Latest one wins) ===
      if (item.vitals) {
        grouped.vitals = {
          heightCm: item.vitals.heightCm || null,
          weightKg: item.vitals.weightKg || null,
          bmi: item.vitals.bmi ? item.vitals.bmi.toFixed(2) : null,
          bp: item.vitals.bp || null,
          pulse: item.vitals.pulse || null,
          temperature: item.vitals.temperature || null,
          respiration: item.vitals.respiration || null,
          spo2: item.vitals.spo2 || null,
        };
      }

      // === HISTORY (All visits ka data collect karo) ===
      const h = [];
      if (item.chiefComplaints) h.push(`Chief: ${item.chiefComplaints}`);
      if (item.hpi) h.push(`HPI: ${item.hpi}`);
      if (item.pastMedicalHistory) h.push(`PMH: ${item.pastMedicalHistory}`);
      if (item.pastSurgicalHistory) h.push(`Past Surgery: ${item.pastSurgicalHistory}`);
      if (item.allergies && item.allergies !== "No") h.push(`Allergies: ${item.allergies}`);
      if (h.length > 0) grouped.history.push(...h);

      // === PRESCRIPTIONS / VISITS ===
      grouped.prescriptions.push({
        id: item._id,
        date: new Date(item.createdAt).toLocaleDateString("en-IN"),
        doctor: item.createdBy?.name || "Dr.",
        chiefComplaints: item.chiefComplaints || "",
        hpi: item.hpi || "",
        provisionalDiagnosis: item.provisionalDiagnosis || "",
        finalDiagnosis: item.finalDiagnosis || "",
        treatmentPlan: item.treatmentPlan || "",
        medicines: item.customizedMedicines || [],
        status: item.status || "draft"
      });

      // === INVESTIGATIONS / REPORTS ===
      if (item.investigations?.length) {
        item.investigations.forEach(inv => {
          grouped.investigations.push({
            name: inv.name || "Unknown Test",
            result: inv.result || "Pending",
            date: new Date(item.createdAt).toLocaleDateString("en-IN")
          });
        });
      }

      // === FOLLOW-UPS (Real API se aa raha hai!) ===
      if (item.followUp?.nextAppointmentDate) {
        grouped.followUps.push({
          date: new Date(item.followUp.nextAppointmentDate).toLocaleDateString("en-IN"),
          notes: item.followUp.notes || "Follow-up advised",
          status: item.status === "approved" ? "Completed" : "Pending"
        });
      }
    });

    // Final set
    setPrescriptionData(prev => ({
      ...prev,
      [patientId]: grouped
    }));

  } catch (err) {
    console.error("Error fetching patient prescriptions:", err);
    showNotification("Failed to load patient details", "error");
  }
};

  useEffect(() => {
    if (clinicId && token) {
      fetchPatients();
      setIsLoading(false);
    }
  }, [clinicId, token]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchPatients();
      return;
    }
    try {
      const { data } = await axiosInstance.get(`${API_BASE_URL}/reception/patient/search`, {
        params: { clinicId, query: searchTerm.trim() },
        headers: { Authorization: `Bearer ${token}` }
      });
      const list = (data.patients || data.data || []).map(p => ({ ...p, UHID: p.uhid }));
      setPatients(list);
    } catch (err) {
      showNotification("Search failed", "error");
    }
  };

  const filteredPatients = patients.filter(p =>
    [p.name, p.uhid, p.phone].some(f => f?.toString().toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleAddPatient = async () => {
    if (!newPatient.name?.trim() || !newPatient.phone?.trim() || !newPatient.age) {
      showNotification("Name, Phone & Age required", "error");
      return;
    }
    setIsAddingPatient(true);
    try {
      const { data } = await axiosInstance.post(`${API_BASE_URL}/reception/patient/register`, {
        clinicId, ...newPatient, age: +newPatient.age, category: "general"
      }, { headers: { Authorization: `Bearer ${token}` } });

      showNotification(`${data.patient.name} added!`, "success");
      setNewPatient({ name: "", gender: "male", age: "", phone: "", email: "", address: "" });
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
    setActiveTab("demographics");
    fetchPatientPrescriptions(patient._id);
  };

  const patientDetail = selectedPatient ? prescriptionData[selectedPatient._id] || selectedPatient : null;

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {isSidebarOpen && <DoctorSidebar />}

      <div style={{
        flex: 1,
        padding: "32px",
        background: "#f8fafc",
        marginLeft: isSidebarOpen ? "250px" : "0",
        transition: "margin-left 0.3s ease"
      }}>
        {/* Menu Button */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          style={{
            position: "fixed", top: 20, right: 20, zIndex: 1000,
            background: "#186476", color: "#fff", border: "none",
            padding: "12px 18px", borderRadius: "12px", fontWeight: "bold",
            fontSize: "1rem", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
          }}
        >
          Menu
        </button>

        {/* Header */}
        <h1 style={{
          fontSize: "2.8rem",
          fontWeight: "800",
          color: "#186476",
          textAlign: "center",
          marginBottom: "32px",
          textShadow: "0 2px 4px rgba(0,0,0,0.05)"
        }}>
          Patient Dashboard — {clinicName}
        </h1>

        {/* Search + Add Button Row - Perfectly Balanced */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "20px",
          marginBottom: "28px",
          flexWrap: "wrap"
        }}>
          {/* Big & Beautiful Search Bar */}
          <div style={{ flex: "1 1 420px", minWidth: "300px" }}>
            <PatientSearchBar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              onSearch={handleSearch}
            />
          </div>

          {/* Slim & Elegant Add Button */}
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
              whiteSpace: "nowrap"
            }}
            onMouseEnter={(e) => e.target.style.transform = "translateY(-2px)"}
            onMouseLeave={(e) => e.target.style.transform = "translateY(0)"}
          >
            + Add Patient
          </button>
        </div>

        <StatsCards stats={{ total: patients.length, pendingFollowUps: 0, outstanding: 0 }} />

        {/* Add Patient Modal */}
        {showAddForm && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
            <div style={{ background: "#fff", padding: "44px", borderRadius: "24px", width: "90%", maxWidth: "560px", boxShadow: "0 30px 90px rgba(0,0,0,0.3)" }}>
              <h2 style={{ textAlign: "center", color: "#186476", marginBottom: "32px", fontSize: "2.2rem", fontWeight: "700" }}>
                Add New Patient
              </h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <input placeholder="Name *" value={newPatient.name} onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} style={{ padding: "16px", border: "2px solid #e2e8f0", borderRadius: "14px", fontSize: "1.1rem" }} />
                <select value={newPatient.gender} onChange={e => setNewPatient({ ...newPatient, gender: e.target.value })} style={{ padding: "16px", border: "2px solid #e2e8f0", borderRadius: "14px", fontSize: "1.1rem" }}>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
                <input type="number" placeholder="Age *" value={newPatient.age} onChange={e => setNewPatient({ ...newPatient, age: e.target.value })} style={{ padding: "16px", border: "2px solid #e2e8f0", borderRadius: "14px", fontSize: "1.1rem" }} />
                <input placeholder="Phone *" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} style={{ padding: "16px", border: "2px solid #e2e8f0", borderRadius: "14px", fontSize: "1.1rem" }} />
                <input placeholder="Email (optional)" value={newPatient.email} onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} style={{ padding: "16px", border: "2px solid #e2e8f0", borderRadius: "14px", fontSize: "1.1rem" }} />
                <input placeholder="Address (optional)" value={newPatient.address} onChange={e => setNewPatient({ ...newPatient, address: e.target.value })} style={{ padding: "16px", border: "2px solid #e2e8f0", borderRadius: "14px", fontSize: "1.1rem" }} />
              </div>
              <div style={{ marginTop: "40px", display: "flex", justifyContent: "flex-end", gap: "20px" }}>
                <button onClick={() => { setShowAddForm(false); setNewPatient({ name: "", gender: "male", age: "", phone: "", email: "", address: "" }); }} style={{ padding: "14px 32px", background: "#ef4444", color: "#fff", border: "none", borderRadius: "12px", cursor: "pointer", fontWeight: "600" }}>Cancel</button>
                <button onClick={handleAddPatient} disabled={isAddingPatient} style={{ padding: "14px 36px", background: "#186476", color: "#fff", border: "none", borderRadius: "12px", cursor: isAddingPatient ? "not-allowed" : "pointer", fontWeight: "600", opacity: isAddingPatient ? 0.7 : 1 }}>
                  {isAddingPatient ? "Adding..." : "Add Patient"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        {isLoading ? (
          <div style={{ textAlign: "center", marginTop: "140px", fontSize: "2rem", color: "#186476", fontWeight: "600" }}>
            Loading patients...
          </div>
        ) : selectedPatient ? (
          <div style={{ marginTop: "40px" }}>
            <div style={{ textAlign: "center", position: "relative", marginBottom: "36px" }}>
              <h2 style={{ fontSize: "2.8rem", color: "#186476", fontWeight: "800" }}>{patientDetail?.name || selectedPatient.name}</h2>
              <p style={{ color: "#64748b", fontSize: "1.3rem", marginTop: "8px" }}>UHID: {patientDetail?.UHID || selectedPatient.UHID}</p>
              <button
                onClick={() => setSelectedPatient(null)}
                style={{
                  position: "absolute", left: 0, top: "50%", transform: "translateY(-50%)",
                  background: "#dc2626", color: "#fff", padding: "14px 28px",
                  border: "none", borderRadius: "14px", fontWeight: "bold", fontSize: "1.1rem"
                }}
              >
                ← Back to Patients
              </button>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "14px", justifyContent: "center", marginBottom: "36px" }}>
              {["demographics","history","vitals","visits","reports","billing","followups"].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  style={{
                    padding: "16px 32px",
                    background: activeTab === tab ? "#186476" : "#f1f5f9",
                    color: activeTab === tab ? "#fff" : "#475569",
                    border: "none", borderRadius: "14px", fontWeight: "600", cursor: "pointer",
                    transition: "all 0.2s"
                  }}
                >
                  {tab === "followups" ? "Follow-ups" : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div style={{ background: "#fff", padding: "44px", borderRadius: "24px", boxShadow: "0 12px 40px rgba(0,0,0,0.08)" }}>
              {activeTab === "demographics" && <DemographicsTab patient={patientDetail || selectedPatient} />}
              {activeTab === "history" && (patientDetail?.history?.length ? <HistoryTab patient={patientDetail} /> : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "1.3rem" }}>No history recorded</p>)}
              {activeTab === "vitals" && (Object.keys(patientDetail?.vitals || {}).length ? <VitalsTab patient={patientDetail} /> : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "1.3rem" }}>No vitals recorded</p>)}
              {activeTab === "visits" && (patientDetail?.prescriptions?.length ? <VisitsTab prescriptions={patientDetail.prescriptions} /> : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "1.3rem" }}>No visits yet</p>)}
              {activeTab === "reports" && (patientDetail?.investigations?.length ? <ReportsTab investigations={patientDetail.investigations} /> : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "1.3rem" }}>No reports</p>)}
              {activeTab === "billing" && (patientDetail?.billing?.length ? <BillingTab patient={patientDetail} /> : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "1.3rem" }}>No billing records</p>)}
              {activeTab === "followups" && (patientDetail?.followUps?.length ? <FollowUpsTab followUps={patientDetail.followUps} /> : <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "1.3rem" }}>No follow-ups</p>)}
            </div>
          </div>
        ) : (
          <PatientGrid patients={filteredPatients} onSelectPatient={handlePatientClick} />
        )}

        {notification && <NotificationToast notification={notification} />}
      </div>
    </div>
  );
};

export default PatientsPage;
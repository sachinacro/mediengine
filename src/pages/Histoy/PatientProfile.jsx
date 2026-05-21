// src/pages/Patients/PatientProfile.jsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axiosInstance from "../../utils/axiosInstance";

import DoctorSidebar from "../Prescription/DoctorSidebar";
import DemographicsTab from "./DemographicsTab";
import HistoryTab from "./HistoryTab";
import VitalsTab from "./VitalsTab";
import VisitsTab from "./VisitsTab";
import ReportsTab from "./ReportsTab";
import BillingTab from "./BillingTab";
import FollowUpsTab from "./FollowUpsTab";
import NotificationToast from "./NotificationToast";

const API_BASE = "https://api.mediscript.in/api";

const PatientProfile = () => {
  const { clinicId: urlClinicId } = useParams();
  const navigate = useNavigate();

  const { token: reduxToken, user } = useSelector((state) => state.auth || {});
  const currentClinic = useSelector((state) => state.clinic?.currentClinic);
  const token = reduxToken || localStorage.getItem("token");

  const clinicId =
    urlClinicId ||
    user?.clinicId ||
    currentClinic?._id ||
    localStorage.getItem("clinicId") ||
    localStorage.getItem("selectedClinicId");

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("demographics");
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [prescriptions, setPrescriptions] = useState([]);

  const showNotification = (msg, type = "success") => {
    setNotification({ message: msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // 🔍 Search Patients
  useEffect(() => {
    if (!clinicId || !token || !searchQuery.trim()) {
      setPatients([]);
      return;
    }

    const searchPatients = async () => {
      try {
        const res = await axiosInstance.get(
          `${API_BASE}/reception/patients/search?name=${searchQuery}&clinicId=${clinicId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPatients(res.data.data || []);
      } catch (err) {
        console.error(err);
        showNotification("Failed to search patients", "error");
      }
    };

    const timeout = setTimeout(searchPatients, 500);
    return () => clearTimeout(timeout);
  }, [searchQuery, clinicId, token]);

  // 💊 Fetch prescriptions for selected patient
  useEffect(() => {
    if (!selectedPatient?.uhid || !token) return;

    const fetchPrescriptions = async () => {
      setIsLoading(true);
      try {
        const res = await axiosInstance.get(
          `${API_BASE}/doctor/prescriptions?uhid=${selectedPatient.uhid}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPrescriptions(res.data.data || []);
      } catch (err) {
        console.error(err);
        showNotification("Failed to load prescriptions", "error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrescriptions();
  }, [selectedPatient, token]);

  // ⚙️ Generate UHID
  const generateUHID = async () => {
    try {
      const res = await axiosInstance.get(
        `${API_BASE}/reception/patient/pre-generate-uhid?clinicId=${clinicId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data.uhid;
    } catch (err) {
      console.error(err);
      showNotification("Failed to generate UHID", "error");
      return null;
    }
  };

  // 🧑‍⚕️ Select patient
  const selectPatient = (patient) => {
    setSelectedPatient(patient);
    setActiveTab("demographics");
  };

  // 🧾 Extract data from prescriptions
  const getPatientFromPrescription = (prescription) => {
    const p = prescription.patient || {};
    const v = prescription.vitals || {};

    return {
      name: p.name || "Unknown",
      UHID: p.uhid || "—",
      age: p.age || "—",
      gender: p.gender || "—",
      phone: p.phone || "—",
      dob: p.dob ? new Date(p.dob).toLocaleDateString("en-IN") : "—",
      email: p.email || "—",
      address: p.address
        ? `${p.address.locality || ""}, ${p.address.city || ""}, ${p.address.state || ""}, ${p.address.country || ""}`
            .replace(/,\s*,/g, ",")
            .trim()
        : "—",
      referredBy: p.referredBy || "—",
      history: [
        prescription.pastMedicalHistory,
        prescription.pastSurgicalHistory,
        prescription.familyHistory,
        prescription.socialHistory,
      ].filter(Boolean),
      allergies: prescription.allergies ? [prescription.allergies] : [],
      vitals: {
        height: v.heightCm || "—",
        weight: v.weightKg || "—",
        bmi: v.bmi || "—",
        bp: v.bp || "—",
        pulse: v.pulse || "—",
        temp: v.temperature || "—",
        respiration: v.respiration || "—",
        spo2: v.spo2 || "—",
        findings: v.findings || "Normal",
      },
      visits:
        prescriptions.map((pr) => ({
          date: new Date(pr.createdAt).toLocaleDateString("en-IN"),
          type: pr.chiefComplaints?.substring(0, 30) + "..." || "Consultation",
          prescription: pr.treatmentPlan || "No prescription",
        })) || [],
      reports: prescription.investigations?.map((i) => i.name) || [],
      billing: [],
      followups: prescription.followUp?.notes
        ? [{ date: "", time: "", status: "Scheduled", note: prescription.followUp.notes }]
        : [],
    };
  };

  const patient = selectedPatient
    ? prescriptions.length > 0
      ? getPatientFromPrescription(prescriptions[0])
      : { ...selectedPatient, visits: [], reports: [], followups: [] }
    : null;

  if (!token) {
    return <div style={styles.error}>Please login to continue.</div>;
  }

  return (
    <div style={styles.layout}>
      <DoctorSidebar />

      <div style={styles.main}>
        <div style={styles.header}>
          <h1 style={styles.title}>Patient Profile</h1>
          <button style={styles.backBtn} onClick={() => navigate(-1)}>
            Back
          </button>
        </div>

        <div style={styles.clinicCard}>
          <strong>Clinic ID:</strong> {clinicId}
        </div>

        <div style={styles.searchBox}>
          <input
            type="text"
            placeholder="Search patient by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {searchQuery && patients.length > 0 && (
          <div style={styles.patientList}>
            {patients.map((p) => (
              <div key={p._id} style={styles.patientItem} onClick={() => selectPatient(p)}>
                <strong>{p.name}</strong> ({p.uhid})
              </div>
            ))}
          </div>
        )}

        {patient && (
          <>
            <div style={styles.patientHeader}>
              <h2 style={styles.patientName}>{patient.name}</h2>
              <p style={styles.uhid}>UHID: {patient.UHID}</p>
            </div>

            <div style={styles.tabs}>
              {[
                { key: "demographics", label: "Demographics" },
                { key: "history", label: "History" },
                { key: "vitals", label: "Vitals" },
                { key: "visits", label: "Visits" },
                { key: "reports", label: "Reports" },
                { key: "billing", label: "Billing" },
                { key: "followups", label: "Follow-ups" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  style={{
                    ...styles.tabBtn,
                    background: activeTab === tab.key ? "#186476" : "#f1f5f9",
                    color: activeTab === tab.key ? "white" : "#475569",
                  }}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={styles.tabContent}>
              {isLoading ? (
                <div style={styles.loading}>Loading patient data...</div>
              ) : (
                <>
                  {activeTab === "demographics" && <DemographicsTab patient={patient} />}
                  {activeTab === "history" && <HistoryTab patient={patient} />}
                  {activeTab === "vitals" && <VitalsTab patient={patient} />}
                  {activeTab === "visits" && (
                    <VisitsTab patient={patient} prescriptions={prescriptions} />
                  )}
                  {activeTab === "reports" && <ReportsTab patient={patient} />}
                  {activeTab === "billing" && <BillingTab patient={patient} />}
                  {activeTab === "followups" && <FollowUpsTab patient={patient} />}
                </>
              )}
            </div>
          </>
        )}

        {notification && <NotificationToast notification={notification} />}
      </div>
    </div>
  );
};

const styles = {
  layout: { display: "flex", minHeight: "100vh", background: "#f8fafc" },
  main: { flex: 1, padding: "2rem", marginLeft: "260px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" },
  title: { fontSize: "2rem", color: "#186476", margin: 0 },
  backBtn: { background: "#dc2626", color: "white", border: "none", padding: "0.5rem 1rem", borderRadius: "8px", cursor: "pointer" },
  clinicCard: { background: "#e0f2fe", padding: "1rem", borderRadius: "12px", fontWeight: 600, marginBottom: "1rem" },
  searchBox: { marginBottom: "1rem" },
  searchInput: { width: "100%", padding: "12px 16px", border: "2px solid #3fa3b9", borderRadius: "12px", fontSize: "1rem" },
  patientList: { maxHeight: "200px", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "12px", marginBottom: "1rem" },
  patientItem: { padding: "12px", borderBottom: "1px solid #e2e8f0", cursor: "pointer", background: "#fff" },
  patientHeader: { textAlign: "center", margin: "1.5rem 0" },
  patientName: { fontSize: "1.8rem", color: "#186476", margin: "0 0 0.5rem" },
  uhid: { color: "#64748b", fontWeight: 600 },
  tabs: { display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "1.5rem", justifyContent: "center" },
  tabBtn: { padding: "0.75rem 1.25rem", border: "none", borderRadius: "8px", fontWeight: 600, cursor: "pointer", transition: "0.2s" },
  tabContent: { background: "white", padding: "1.5rem", borderRadius: "16px", boxShadow: "0 4px 12px rgba(0,0,0,0.06)", minHeight: "400px" },
  loading: { textAlign: "center", padding: "2rem", color: "#64748b" },
  error: { textAlign: "center", padding: "2rem", color: "#dc2626", fontWeight: 600 },
};

export default PatientProfile;

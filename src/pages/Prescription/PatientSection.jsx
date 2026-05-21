// src/components/prescription/PatientSection.jsx
import React, { useState, useEffect } from "react";
import AddPatientForm from "./AddPatientForm";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";

const API_BASE_URL = "https://api.mediscript.in/api";

const PatientSection = ({
  clinicId,
  token,
  selectedPatient,
  setSelectedPatient,
  showAddForm,
  setShowAddForm,
  isSavingPatient,
  onAddPatient,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true); // Start with loading = true
  const [refresh, setRefresh] = useState(false);

  const hasConsultantPatients = patients.length > 0;

  const isInConsultation =
    selectedPatient?.appointmentStatus === "in-consultation" ||
    selectedPatient?.status === "in-consultation";

  // Fetch patients function
  // const fetchPatients = async (query = "") => {
  //   if (!clinicId || !token) return;

  //   setLoading(true);
  //   try {
  //     let url = `${API_BASE_URL}/reception/patient/all-in-consultation`;
  //     const params = { clinicId };

  //     if (query.trim()) {
  //       url = `${API_BASE_URL}/reception/patient/search`;
  //       params.name = query.trim();
  //     }

  //     const { data } = await axiosInstance.get(url, {
  //       params,
  //       headers: { Authorization: `Bearer ${token}` },
  //     });

  //     setPatients(data.patients || data.data || []);
  //   } catch (err) {
  //     console.error("Failed to load patients:", err);
  //     toast.error(err.response.data.error || "Patient Not Found");
  //     setPatients([]);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchPatients = async (query = "") => {
    if (!clinicId || !token) return;

    setLoading(true);
    try {
      let url = `${API_BASE_URL}/reception/patient/all-in-consultation`;
      const params = { clinicId };

      if (query.trim()) {
        url = `${API_BASE_URL}/reception/patient/search`;

        // simple check: agar UHID format jaisa ho
        const isUHID = query.includes("-");
        // (chaaho to regex bhi laga sakte ho)

        if (isUHID) {
          params.uhid = query.trim();
        } else {
          params.name = query.trim();
        }
      }

      const { data } = await axiosInstance.get(url, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });

      setPatients(data.patients || data.data || []);
    } catch (err) {
      console.error("Failed to load patients:", err);
      toast.error(err?.response?.data?.error || "Patient Not Found");
      setPatients([]);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 AUTO-SUGGESTION WITH DEBOUNCE
  useEffect(() => {
    if (!clinicId || !token) return;

    const timer = setTimeout(() => {
      fetchPatients(searchQuery);
    }, 300); // 300ms debounce

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Load ALL patients on mount
  useEffect(() => {
    if (clinicId && token) {
      fetchPatients(); // Empty query → all patients
    }
  }, [clinicId, token, refresh]);

  // Search handler
  // const handleSearch = () => {
  //   fetchPatients(searchQuery);
  // };

  // Local filter for instant UX
  // const filteredPatients = patients.filter((p) =>
  //   [p.name, p.uhid, p.phone].some((field) =>
  //     field?.toString().toLowerCase().includes(searchQuery.toLowerCase()),
  //   ),
  // );

  return (
    <>
      <div className="patient-section">
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search by Name or UHID"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            // onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            className="input"
          />
          <button
            className="button secondary-button small"
            // onClick={handleSearch}
            disabled={loading}
          >
            Search
          </button>
          {!hasConsultantPatients && !loading && (
            <button
              className="button primary-button small"
              onClick={() => setShowAddForm(true)}
            >
              + Add Patient
            </button>
          )}
        </div>

        {/* Show loading on first load */}
        {loading && patients.length === 0 && (
          <p className="spinner">Loading patients...</p>
        )}

        {/* Show patients */}
        <div className="patient-list">
          {patients.length > 0
            ? patients.map((p) => (
                <div
                  key={p._id}
                  className={`patient-item ${selectedPatient?._id === p._id ? "selected" : ""}`}
                  onClick={() => setSelectedPatient(p)}
                >
                  <div>
                    <strong>{p.name}</strong> ({p.uhid})
                    <br />
                    <small>
                      {p.age}/{p.gender} | {p.phone}
                    </small>
                  </div>
                </div>
              ))
            : !loading && <p className="no-results">No patients found.</p>}
        </div>

        {/* Add Patient Modal */}
        {showAddForm && (
          <div className="modal-overlay" onClick={() => setShowAddForm(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <AddPatientForm
                setRefresh={setRefresh}
                onSave={ () => {
                  fetchPatients(); // Refresh list
                }}
                onClose={() => setShowAddForm(false)}
                isLoading={isSavingPatient}
              />
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .patient-section {
          width: 100%;
        }
        .search-bar {
          display: flex;
          gap: 10px;
          margin-bottom: 16px;
        }
        .input {
          flex: 1;
          padding: 12px;
          border: 1px solid #3fa3b9;
          border-radius: 8px;
          background: #f8fafc;
          font-size: 1rem;
        }
        .input:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29, 154, 214, 0.2);
        }
        .button {
          padding: 10px 14px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          font-size: 0.9rem;
        }
        .primary-button {
          background: #186476;
          color: white;
        }
        .secondary-button {
          background: #edf7fa;
          color: #186476;
        }
        .button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .patient-list {
          max-height: 320px;
          overflow-y: auto;
          border: 1px solid #ddd;
          border-radius: 8px;
          background: white;
        }
        .patient-item {
          padding: 14px;
          border-bottom: 1px solid #eee;
          cursor: pointer;
          transition: background 0.2s;
        }
        .patient-item:hover {
          background: #f1f8fb;
        }
        .patient-item.selected {
          background: #d4eef7;
          border-left: 4px solid #186476;
        }
        .no-results {
          text-align: center;
          color: #999;
          padding: 20px;
          font-style: italic;
        }
        .spinner {
          text-align: center;
          color: #186476;
          padding: 16px;
          font-style: italic;
        }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        .modal-content {
          max-height: 90vh;
          overflow-y: auto;
          background: white;
          border-radius: 18px;
          padding: 20px;
          width: 95%;
          max-width: 500px;
        }
        @media (max-width: 768px) {
          .search-bar {
            flex-direction: column;
          }
          .button,
          .input {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
};

export default PatientSection;

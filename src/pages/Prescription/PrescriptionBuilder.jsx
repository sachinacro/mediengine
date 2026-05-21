// src/components/prescription/PrescriptionBuilder.jsx

import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

const API_BASE_URL = "https://api.mediscript.in/api";

const unsafeForBabies = ["Ibuprofen", "Aspirin", "Benzocaine", "Dextromethorphan"];
const unsafeForPregnant = [
  "Aspirin",
  "Ibuprofen",
  "Naproxen",
  "Warfarin",
  "Retinoids",
  "Isotretinoin",
];

const formatTimings = (m) => {
  const parts = [];
  if (m.morning === "1") parts.push("Morning");
  if (m.afternoon === "1") parts.push("Afternoon");
  if (m.evening === "1") parts.push("Evening");
  if (m.night === "1") parts.push("Night");
  return parts.length > 0 ? parts.join(" & ") : "—";
};

const PrescriptionBuilder = ({
  prescriptionMedicines,
  setPrescriptionMedicines,
  writtenPrescription,
  setWrittenPrescription,
  selectedPatient,
  authToken,        // From parent (PrescriptionManagement)
  clinicId,         // From parent
}) => {
  const [allMedicines, setAllMedicines] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = authToken?.trim();

  // Fetch Clinic Drug Library
  useEffect(() => {
    if (!token || !clinicId) {
      setError("Missing authentication or clinic info");
      setIsLoading(false);
      return;
    }

    const fetchClinicDrugs = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          `${API_BASE_URL}/clinic/drugliberary/list?clinicId=${clinicId}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          if (response.status === 401) throw new Error("Session expired. Please login again.");
          throw new Error(`Failed to load medicines (${response.status})`);
        }

        const data = await response.json();

        const mapped = (data.drugs || []).map((drug) => ({
          id: drug._id,
          brandName: drug.brandName || "",
          genericName: drug.genericName || "",
          route: "Oral",
          dose: "",
          duration: "",
          form: drug.form || "",
        }));

        setAllMedicines(mapped);
      } catch (err) {
        console.error("Drug library error:", err);
        setError(err.message || "Could not load your clinic medicines");
      } finally {
        setIsLoading(false);
      }
    };

    fetchClinicDrugs();
  }, [token, clinicId]);

  // Safety Check (Baby & Pregnancy)
  const checkSafety = (medicine) => {
    const alerts = [];

    if (selectedPatient?.age < 5) {
      unsafeForBabies.forEach((drug) => {
        if (
          medicine.brandName?.toLowerCase().includes(drug.toLowerCase()) ||
          medicine.genericName?.toLowerCase().includes(drug.toLowerCase())
        ) {
          alerts.push(`${drug} is NOT safe for infants (<5 years)`);
        }
      });
    }

    if (
      selectedPatient?.gender?.toLowerCase() === "female" &&
      selectedPatient?.age > 12 &&
      selectedPatient?.age < 50
    ) {
      unsafeForPregnant.forEach((drug) => {
        if (
          medicine.brandName?.toLowerCase().includes(drug.toLowerCase()) ||
          medicine.genericName?.toLowerCase().includes(drug.toLowerCase())
        ) {
          alerts.push(`${drug} is CONTRAINDICATED in pregnancy`);
        }
      });
    }

    if (alerts.length > 0) {
      toast.info("SAFETY ALERT!\n\n" + alerts.join("\n"));
      return false;
    }
    return true;
  };

  const addMedicine = (template = null) => {
    const blank = {
      brandName: "",
      genericName: "",
      route: "Oral",
      dose: "",
      morning: "0",
      afternoon: "0",
      evening: "0",
      night: "0",
      duration: "",
      notes: "",
    };

    const med = template ? { ...template } : blank;
    if (template && !checkSafety(med)) return;

    setPrescriptionMedicines((prev) => [...prev, { ...med, id: Date.now() }]);
  };

  const updateMedicine = (idx, field, value) => {
    setPrescriptionMedicines((prev) =>
      prev.map((m, i) => {
        if (i !== idx) return m;
        const updated = { ...m, [field]: value };
        if (field === "brandName" || field === "genericName") {
          setTimeout(() => checkSafety(updated), 100);
        }
        return updated;
      })
    );
  };

  const removeMedicine = (idx) => {
    setPrescriptionMedicines((prev) => prev.filter((_, i) => i !== idx));
  };

  const selectMedicine = (med) => {
    addMedicine(med);
    setSearchTerm("");
    setShowDropdown(false);
  };

  const filtered = allMedicines.filter(
    (m) =>
      m.brandName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.genericName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="prescription-builder-card">
      <h2 className="section-title">7. Prescription</h2>

      <div className="search-add-section">
        <div className="search-wrapper">
          <input
            type="text"
            placeholder="Search your clinic medicines..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            className="search-input"
          />

          {isLoading ? (
            <div className="dropdown-msg">Loading your medicines...</div>
          ) : error ? (
            <div className="dropdown-msg error">{error}</div>
          ) : showDropdown && searchTerm && filtered.length > 0 ? (
            <ul className="dropdown">
              {filtered.slice(0, 8).map((med) => (
                <li
                  key={med.id}
                  className="dropdown-item"
                  onClick={() => selectMedicine(med)}
                >
                  <strong>{med.brandName}</strong>
                  <small> ({med.genericName})</small>
                  {med.form && <small className="form-tag"> • {med.form}</small>}
                </li>
              ))}
            </ul>
          ) : showDropdown && searchTerm ? (
            <div className="dropdown-msg">No match found in your clinic</div>
          ) : null}
        </div>

        <button className="add-blank-btn" onClick={() => addMedicine()}>
          + Add Medicine
        </button>
      </div>

      <div className="medicine-list">
        {prescriptionMedicines.length === 0 ? (
          <p className="empty-state">No medicines added yet.</p>
        ) : (
          <div className="table-container">
            <table className="prescription-table">
              <thead>
                <tr>
                  <th>Sr</th>
                  <th>Brand Name</th>
                  <th>Generic Name</th>
                  <th>Route</th>
                  <th>Dose</th>
                  <th>Duration</th>
                  <th>Timings</th>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {prescriptionMedicines.map((m, i) => (
                  <tr key={m.id || i}>
                    <td className="serial">{i + 1}</td>
                    <td>
                      <input
                        value={m.brandName}
                        onChange={(e) => updateMedicine(i, "brandName", e.target.value)}
                        className="table-input"
                        placeholder="Brand"
                      />
                    </td>
                    <td>
                      <input
                        value={m.genericName}
                        onChange={(e) => updateMedicine(i, "genericName", e.target.value)}
                        className="table-input"
                        placeholder="Generic"
                      />
                    </td>
                    <td>
                      <select
                        value={m.route}
                        onChange={(e) => updateMedicine(i, "route", e.target.value)}
                        className="table-select"
                      >
                        <option>Oral</option>
                        <option>IV</option>
                        <option>IM</option>
                        <option>Topical</option>
                        <option>Subcutaneous</option>
                      </select>
                    </td>
                    <td>
                      <input
                        value={m.dose}
                        onChange={(e) => updateMedicine(i, "dose", e.target.value)}
                        className="table-input"
                        placeholder="e.g. 500 mg"
                      />
                    </td>
                    <td>
                      <input
                        value={m.duration}
                        onChange={(e) => updateMedicine(i, "duration", e.target.value)}
                        className="table-input"
                        placeholder="e.g. 5 days"
                      />
                    </td>
                    <td className="timings-cell">{formatTimings(m)}</td>
                    <td>
                      <input
                        value={m.notes}
                        onChange={(e) => updateMedicine(i, "notes", e.target.value)}
                        className="table-input"
                        placeholder="Notes"
                      />
                    </td>
                    <td>
                      <button
                        className="remove-btn"
                        onClick={() => removeMedicine(i)}
                        title="Remove"
                      >
                        ×
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <textarea
        placeholder="Or write full prescription manually..."
        value={writtenPrescription}
        onChange={(e) => setWrittenPrescription(e.target.value)}
        rows={5}
        className="written-prescription"
      />

      {/* FULL ORIGINAL BEAUTIFUL STYLING */}
      <style jsx>{`
        .prescription-builder-card {
          background: #fff;
          border-radius: 18px;
          padding: 32px;
          box-shadow: 0 6px 16px rgba(0,0,0,.08);
          max-width: 800px;
          margin: 20px auto;
        }
        .section-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: #025b84;
          border-bottom: 2px solid #e6f2f7;
          padding-bottom: 8px;
          margin-bottom: 20px;
        }
        .search-add-section {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
          align-items: flex-start;
        }
        .search-wrapper {
          position: relative;
          flex: 1;
        }
        .search-input {
          width: 100%;
          padding: 12px 14px;
          border: 1.5px solid #3fa3b9;
          border-radius: 10px;
          font-size: 1rem;
          background: #f8fafc;
        }
        .search-input:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29,154,214,.15);
        }
        .dropdown, .dropdown-msg {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          background: #fff;
          border: 1px solid #ddd;
          border-radius: 10px;
          max-height: 200px;
          overflow-y: auto;
          z-index: 30;
          box-shadow: 0 6px 16px rgba(0,0,0,0.1);
        }
        .dropdown-item {
          padding: 10px 14px;
          cursor: pointer;
          font-size: .95rem;
          border-bottom: 1px solid #eee;
          transition: background 0.2s;
        }
        .dropdown-item:hover { background: #f0f8ff; }
        .dropdown-item strong { color: #186476; }
        .dropdown-item small { color: #666; margin-left: 6px; }
        .form-tag { color: #999; font-weight: 500; }
        .dropdown-msg {
          padding: 12px 14px;
          color: #999;
          font-style: italic;
          background: #f9f9f9;
        }
        .dropdown-msg.error {
          color: #dc3545;
          background: #fce8e8;
          font-weight: 500;
        }
        .add-blank-btn {
          background: #186476;
          color: #fff;
          border: none;
          padding: 0 24px;
          height: 44px;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.2s;
        }
        .add-blank-btn:hover { background: #125a6e; }
        .table-container {
          overflow-x: auto;
          border-radius: 12px;
          border: 1px solid #e6f2f7;
          background: #fdfdfd;
          margin-bottom: 24px;
        }
        .prescription-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.94rem;
        }
        .prescription-table th {
          background: #186476;
          color: white;
          padding: 14px 12px;
          text-align: left;
          font-weight: 600;
          font-size: 0.9rem;
        }
        .prescription-table td {
          padding: 10px 12px;
          border-bottom: 1px solid #eee;
          vertical-align: middle;
        }
        .prescription-table tr:hover { background: #f0f8ff; }
        .serial { font-weight: 600; color: #025b84; text-align: center; width: 50px; }
        .table-input, .table-select {
          width: 100%;
          padding: 8px 10px;
          border: 1px solid #ccc;
          border-radius: 6px;
          font-size: 0.9rem;
          background: white;
        }
        .table-input:focus, .table-select:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 2px rgba(29,154,214,.1);
        }
        .timings-cell {
          font-weight: 500;
          color: #186476;
          min-width: 110px;
          text-align: center;
        }
        .remove-btn {
          background: #dc3545;
          color: white;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          font-size: 1.2rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .remove-btn:hover {
          background: #c82333;
          transform: scale(1.1);
        }
        .empty-state {
          text-align: center;
          color: #999;
          font-style: italic;
          padding: 28px;
          background: #f9f9f9;
          border-radius: 10px;
          margin: 20px 0;
        }
        .written-prescription {
          width: 100%;
          margin-top: 24px;
          padding: 14px;
          border: 1.5px solid #3fa3b9;
          border-radius: 10px;
          font-size: 1rem;
          background: #f8fafc;
          resize: vertical;
        }
        .written-prescription:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29,154,214,.15);
        }
        @media (max-width: 768px) {
          .search-add-section { flex-direction: column; gap: 12px; }
          .add-blank-btn { width: 100%; height: 48px; }
        }
      `}</style>
    </div>
  );
};

export default PrescriptionBuilder;
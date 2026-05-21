// src/components/patients/AddPatientModal.jsx
import React, { useState } from "react";
import { FaUserPlus, FaSave, FaTimes } from "react-icons/fa";
import axiosInstance from "../../utils/axiosInstance";

const API_BASE = "https://api.mediscript.in/api";

const AddPatientModal = ({ onClose, setPatients, showNotification, setIsLoading, clinicId, token }) => {
  const [newPatient, setNewPatient] = useState({
    name: "", age: "", gender: "", phone: "", dob: "", email: "",
    address: { locality: "", city: "", state: "", country: "" },
    referredBy: "",
  });

  const generateUHID = async () => {
    try {
      const res = await axiosInstance.get(
        `${API_BASE}/reception/patient/pre-generate-uhid?clinicId=${clinicId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data.uhid;
    } catch (err) {
      showNotification("Failed to generate UHID", "error");
      return null;
    }
  };

  const handleAdd = async () => {
    if (!newPatient.name || !newPatient.age || !newPatient.phone) {
      showNotification("Name, age, and phone are required", "error");
      return;
    }

    setIsLoading(true);
    const uhid = await generateUHID();
    if (!uhid) {
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        uhid,
        name: newPatient.name,
        age: parseInt(newPatient.age),
        gender: newPatient.gender,
        phone: newPatient.phone,
        dob: newPatient.dob || null,
        email: newPatient.email || null,
        address: newPatient.address,
        referredBy: newPatient.referredBy || null,
        clinicId,
      };

      const { data } = await axiosInstance.post(
        `${API_BASE}/reception/patients`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setPatients(prev => [data.data, ...prev]);
      showNotification("Patient added successfully!", "success");
      onClose();
    } catch (err) {
      showNotification(err.response?.data?.errors?.[0]?.msg || "Failed to add patient", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.modal}>
      <div style={styles.modalContent}>
        <h2 style={styles.header}><FaUserPlus /> Add New Patient</h2>

        <input style={styles.input} placeholder="Name *" value={newPatient.name}
          onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} />

        <div style={styles.row}>
          <input style={styles.inputHalf} placeholder="Age *" type="number"
            value={newPatient.age} onChange={e => setNewPatient({ ...newPatient, age: e.target.value })} />
          <select style={styles.inputHalf} value={newPatient.gender}
            onChange={e => setNewPatient({ ...newPatient, gender: e.target.value })}>
            <option value="">Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>
        </div>

        <input style={styles.input} placeholder="Phone *" value={newPatient.phone}
          onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} />

        <input style={styles.input} type="date" placeholder="DOB" value={newPatient.dob}
          onChange={e => setNewPatient({ ...newPatient, dob: e.target.value })} />

        <input style={styles.input} placeholder="Email" value={newPatient.email}
          onChange={e => setNewPatient({ ...newPatient, email: e.target.value })} />

        <input style={styles.input} placeholder="Locality"
          onChange={e => setNewPatient({ ...newPatient, address: { ...newPatient.address, locality: e.target.value } })} />
        <input style={styles.input} placeholder="City"
          onChange={e => setNewPatient({ ...newPatient, address: { ...newPatient.address, city: e.target.value } })} />
        <input style={styles.input} placeholder="State"
          onChange={e => setNewPatient({ ...newPatient, address: { ...newPatient.address, state: e.target.value } })} />
        <input style={styles.input} placeholder="Country"
          onChange={e => setNewPatient({ ...newPatient, address: { ...newPatient.address, country: e.target.value } })} />

        <input style={styles.input} placeholder="Referred By"
          onChange={e => setNewPatient({ ...newPatient, referredBy: e.target.value })} />

        <div style={styles.actions}>
          <button style={styles.saveBtn} onClick={handleAdd} disabled={isLoading}>
            {isLoading ? "Adding..." : <><FaSave /> Add</>}
          </button>
          <button style={styles.cancelBtn} onClick={onClose}><FaTimes /> Cancel</button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  modal: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  modalContent: { background: "#fff", padding: "24px", borderRadius: "16px", width: "90%", maxWidth: "500px", maxHeight: "90vh", overflowY: "auto" },
  header: { fontSize: "1.5rem", fontWeight: "bold", color: "#186476", margin: "0 0 16px", display: "flex", alignItems: "center", gap: "8px" },
  input: { width: "100%", padding: "10px 12px", margin: "8px 0", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px" },
  row: { display: "flex", gap: "10px" },
  inputHalf: { flex: 1, padding: "10px 12px", margin: "8px 0", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px" },
  actions: { display: "flex", gap: "10px", marginTop: "20px" },
  saveBtn: { flex: 1, background: "#16a34a", color: "#fff", border: "none", padding: "10px", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" },
  cancelBtn: { flex: 1, background: "#dc2626", color: "#fff", border: "none", padding: "10px", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" },
};

export default AddPatientModal;
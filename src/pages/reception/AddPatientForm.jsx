import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerPatient } from "../../redux/Slices/receptionSlice";
import StateCitySelect from "../../components/StateCitySelect";
import { toast } from "react-toastify";

const calculateAge = (dob) => {
  if (!dob) return { value: null, unit: "" };

  const birth = new Date(dob);
  const now = new Date();

  // ✅ SAME DAY (New Born Baby)
  if (
    birth.getDate() === now.getDate() &&
    birth.getMonth() === now.getMonth() &&
    birth.getFullYear() === now.getFullYear()
  ) {
    const diffMs = now - birth;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return {
      value: 0,
      unit: `day ${diffHours}h ${diffMinutes}m`,
    };
  }

  // ⛔ NORMAL AGE CALCULATION (NO TIMING)
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months--;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  if (years === 0 && months === 0) return { value: days, unit: "days" };
  if (years === 0) return { value: months, unit: "months" };
  return { value: years, unit: "years" };
};

const AddPatientForm = ({ onClose, showDialog, setReloadPatients }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.reception);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",

    fatherName: "",
    dob: "",
    gender: "",
    age: "",
    ageUnit: "",
    phone: "",
    address: "",
    village: "",
    city: "",
    state: "",
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};

    if (!formData.firstName?.trim()) {
      e.firstName = "First name is required";
    }
    if (!formData.lastName?.trim()) {
      e.lastName = "Last name is required";
    }

    if (!formData.fatherName?.trim()) {
      e.fatherName = "Father name is required";
    }

    if (!formData.gender) {
      e.gender = "Gender required";
    }

    if (!formData.dob) {
      e.dob = "DOB required";
    } else if (new Date(formData.dob) >= new Date()) {
      e.dob = "DOB must be in the past";
    }

    if (!formData.phone) {
      e.phone = "Phone number required";
    } else if (!/^\d{10}$/.test(formData.phone)) {
      e.phone = "10-digit number required";
    }

    if (!formData.address?.trim()) {
      e.address = "Address required";
    }

    if (!formData.state) {
      e.state = "State required";
    }
    if (!formData.city) {
      e.city = "City required";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      console.log("form data", formData);
      await dispatch(registerPatient(formData)).unwrap();
      toast.success("Patient registered successfully!");
      setReloadPatients((prev) => !prev);
      setFormData({
        firstName: "",
        lastName: "",
        fatherName: "",
        dob: "",
        gender: "",
        age: "",
        ageUnit: "",
        phone: "",
        address: "",
        city: "",
        village: "",
        state: "",
      });
      onClose();
    } catch (err) {
      toast.error(err);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.formContainer}>
        <h2 style={styles.title}>Register New Patient</h2>
        <form onSubmit={handleSubmit} style={styles.formGrid}>
          {/** FirstName */}
          <div style={styles.field}>
            <label style={styles.label}>First Name*</label>

            <input
              type="text"
              value={formData.firstName}
              onChange={(e) => {
                const value = e.target.value;
                if (/^[A-Za-z ]*$/.test(value)) {
                  setFormData((prev) => ({
                    ...prev,
                    firstName: value,
                  }));
                  setErrors((prev) => ({ ...prev, firstName: "" }));
                }
              }}
              style={styles.input}
              placeholder="First name"
            />

            {/* inline error */}
            {errors.firstName && <p style={styles.error}>{errors.firstName}</p>}
          </div>

          {/**LastName */}
          <div style={styles.field}>
            <label style={styles.label}>Last Name*</label>

            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => {
                const value = e.target.value;

                // allow only letters & space
                if (/^[A-Za-z ]*$/.test(value)) {
                  setFormData((prev) => ({
                    ...prev,
                    lastName: value,
                  }));

                  // inline validation
                  setErrors((prev) => ({
                    ...prev,
                    lastName: value.trim() ? "" : "Last name is required",
                  }));
                }
              }}
              style={{
                ...styles.input,
                borderColor: errors.lastName ? "#d32f2f" : "#ccc",
              }}
              placeholder="Last name"
            />

            {/* INLINE ERROR */}
            {errors.lastName && (
              <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                {errors.lastName}
              </span>
            )}
          </div>

          {/** Father Name */}
          <div style={styles.field}>
            <label style={styles.label}>Father Name (Guardian Name)*</label>

            <input
              type="text"
              value={formData.fatherName}
              onChange={(e) => {
                const value = e.target.value;

                // allow only letters & spaces
                if (/^[A-Za-z ]*$/.test(value)) {
                  setFormData((prev) => ({
                    ...prev,
                    fatherName: value,
                  }));

                  // inline validation
                  setErrors((prev) => ({
                    ...prev,
                    fatherName: value.trim() ? "" : "Father name is required",
                  }));
                }
              }}
              style={{
                ...styles.input,
                borderColor: errors.fatherName ? "#d32f2f" : "#ccc",
              }}
              placeholder="Enter father name"
            />

            {/* INLINE ERROR */}
            {errors.fatherName && (
              <span style={{ color: "#d32f2f", fontSize: "12px" }}>
                {errors.fatherName}
              </span>
            )}
          </div>

          {/** Gender */}
          <div style={styles.field}>
            <label style={styles.label}>Gender*</label>

            <select
              value={formData.gender}
              onChange={(e) => {
                const value = e.target.value;

                setFormData((prev) => ({
                  ...prev,
                  gender: value,
                }));

                // ✅ clear / set inline error
                setErrors((prev) => ({
                  ...prev,
                  gender: value ? "" : "Gender is required",
                }));
              }}
              style={{
                ...styles.select,
                borderColor: errors.gender ? "#d32f2f" : "#ccc",
              }}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>

            {errors.gender && (
              <p
                style={{ color: "#d32f2f", fontSize: "12px", marginTop: "4px" }}
              >
                {errors.gender}
              </p>
            )}
          </div>

          {/** DOB */}
          <div style={styles.field}>
            <label style={styles.label}>Date of Birth*</label>

            <input
              type="datetime-local"
              value={formData.dob}
              onChange={(e) => {
                let value = e.target.value;

                // 🛑 stop year > 4 digits
                const year = value.split("-")[0];
                if (year.length > 4) return;

                const selectedDate = new Date(value);
                const today = new Date();

                // ❌ future date check
                if (selectedDate > today) {
                  setErrors((prev) => ({
                    ...prev,
                    dob: "Date of birth cannot be in the future",
                  }));
                  return;
                }

                const isToday =
                  selectedDate.toDateString() === today.toDateString();

                // ❌ if NOT today → force time to 00:00
                if (!isToday) {
                  const dateOnly = value.split("T")[0];
                  value = `${dateOnly}T00:00`;
                }

                const { value: age, unit } = calculateAge(value);

                setFormData((prev) => ({
                  ...prev,
                  dob: value,
                  age,
                  ageUnit: unit,
                }));

                // ✅ clear inline error
                setErrors((prev) => ({ ...prev, dob: "" }));
              }}
              style={{
                ...styles.input,
                borderColor: errors.dob ? "red" : styles.input.borderColor,
              }}
            />

            {/* 🔴 Inline error */}
            {errors.dob && (
              <p style={{ color: "red", fontSize: "12px", marginTop: "4px" }}>
                {errors.dob}
              </p>
            )}
          </div>

          {/** Age */}
          <div style={styles.field}>
            <label style={styles.label}>Age (Auto)*</label>
            <input
              type="text"
              value={
                formData.age !== "" ? `${formData.age} ${formData.ageUnit}` : ""
              }
              readOnly
              style={{ ...styles.input, background: "#f9f9f9", color: "#555" }}
            />
            {errors.age && <p style={styles.error}>{errors.age}</p>}
          </div>

          {/** Phone */}
          <div style={styles.field}>
            <label style={styles.label}>Phone*</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");

                if (value.length > 10) return;

                setFormData((prev) => ({
                  ...prev,
                  phone: value,
                }));

                // ✅ CLEAR PHONE ERROR AS USER TYPES
                setErrors((prev) => ({
                  ...prev,
                  phone: "",
                }));
              }}
              style={styles.input}
              placeholder="10-digit phone number"
            />
            {errors.phone && <p style={styles.error}>{errors.phone}</p>}
          </div>

          {/** Address */}
          <div style={styles.field}>
            <label style={styles.label}>Address 1*</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              style={styles.input}
              placeholder="House No / Street / Landmark"
            />
            {errors.address && <p style={styles.error}>{errors.address}</p>}
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Address 2(Optional)</label>
            <input
              type="text"
              value={formData.village}
              onChange={(e) =>
                setFormData({ ...formData, village: e.target.value })
              }
              style={styles.input}
              placeholder="Area / Colony / Village"
            />
          </div>
          <div style={styles.tripleRow}>
            <div style={styles.fieldFull}>
              <StateCitySelect
                stateValue={formData.state}
                cityValue={formData.city}
                onStateChange={(stateCode) => {
                  setFormData((prev) => ({
                    ...prev,
                    state: stateCode,
                    city: "",
                  }));

                  // ✅ CLEAR STATE & CITY ERROR
                  setErrors((prev) => ({
                    ...prev,
                    state: stateCode ? "" : "State required",
                    city: "",
                  }));
                }}
                onCityChange={(cityName) => {
                  setFormData((prev) => ({
                    ...prev,
                    city: cityName,
                  }));

                  // ✅ CLEAR CITY ERROR
                  setErrors((prev) => ({
                    ...prev,
                    city: cityName ? "" : "City required",
                  }));
                }}
                errors={errors}
              />
            </div>
          </div>

          {/** Buttons */}
          <div style={styles.actions}>
            <button type="submit" disabled={loading} style={styles.saveBtn}>
              {loading ? "Saving..." : "Save"}
            </button>
            <button type="button" onClick={onClose} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ⭐ Two-column styles
const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    overflowY: "auto", // ⭐ allow page scroll if modal is tall
    padding: "24px 0", // ⭐ spacing on top/bottom for small screens
  },

  formContainer: {
    background: "#fff",
    padding: "32px 36px",
    borderRadius: 16,
    width: 560,
    maxWidth: "95%",
    maxHeight: "90vh", // ⭐ limits modal height
    overflowY: "auto", // ⭐ enables vertical scroll inside modal
    boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
  },
  title: {
    textAlign: "center",
    marginBottom: 25,
    fontSize: 22,
    fontWeight: 700,
    color: "#186476",
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 15,
  },
  field: { display: "flex", flexDirection: "column" },
  fieldFull: { display: "flex", flexDirection: "column", gridColumn: "1 / -1" },
  label: { fontWeight: 600, marginBottom: 6, color: "#333" },
  input: {
    padding: 10,
    border: "1px solid #ccc",
    borderRadius: 6,
    fontSize: 14,
    outline: "none",
    transition: "all 0.2s",
  },
  select: {
    padding: 10,
    border: "1px solid #ccc",
    borderRadius: 6,
    fontSize: 14,
    outline: "none",
  },
  actions: {
    marginTop: 20,
    display: "flex",
    justifyContent: "space-between",
    gridColumn: "1 / -1",
  },
  saveBtn: {
    background: "#186476",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: 6,
    cursor: "pointer",
    fontWeight: 600,
  },
  cancelBtn: {
    background: "#aaa",
    color: "#fff",
    border: "none",
    padding: "10px 20px",
    borderRadius: 6,
    cursor: "pointer",
    fontWeight: 600,
  },
  tripleRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr ",
    gap: 8,
    gridColumn: "1 / -1",
  },
  error: { color: "#d32f2f", fontSize: 12, marginTop: 4 },
};

export default AddPatientForm;

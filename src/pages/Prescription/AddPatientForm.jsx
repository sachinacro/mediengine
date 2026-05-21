import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerPatient } from "../../redux/Slices/receptionSlice";
import StateCitySelect from "../../components/StateCitySelect";
import { toast } from "react-toastify";

const calculateAge = (dob) => {
  if (!dob) return { value: "", unit: "" };

  const birth = new Date(dob);
  const now = new Date();

  // 🚫 FUTURE DATE CHECK
  if (birth > now) {
    return { value: "", unit: "" };
  }

  const diffMs = now - birth;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 24) {
    return { value: diffHours, unit: "hours" };
  }

  if (diffDays < 30) {
    return { value: diffDays, unit: "days" };
  }

  const months =
    now.getMonth() -
    birth.getMonth() +
    12 * (now.getFullYear() - birth.getFullYear());

  if (months < 12) {
    return { value: months, unit: "months" };
  }

  let years = now.getFullYear() - birth.getFullYear();
  if (
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())
  ) {
    years--;
  }

  return { value: years, unit: "years" };
};

const AddPatientForm = ({ onClose, onSave, showDialog, setReloadPatients }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.reception);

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
    visitType: "", // 🔥 ADD THIS (default)
  });

  const todayDate = new Date().toISOString().slice(0, 10);

  const isTodaySelected =
    formData.dob && formData.dob.slice(0, 10) == todayDate;

  const [errors, setErrors] = useState({});

  const getISTDateTime = () => {
    const now = new Date();
    const istOffset = 5.5 * 60 * 60 * 1000; // IST offset in ms
    return new Date(now.getTime() + istOffset);
  };

  const validate = () => {
    const e = {};
    if (!formData.firstName) e.name = "First name required";
    if (!formData.gender) e.gender = "Gender required";
    if (!formData.dob) e.dob = "DOB required";
    // if (!formData.age || formData.age <= 0) e.age = "Valid age required";
    if (!formData.phone || formData.phone.length !== 10)
      e.phone = "10-digit number required";
    if (!formData.address) e.address = "Address required";
    if (!formData.city) e.city = "City required";
    if (!formData.state) e.state = "State required";
    setErrors(e);
    if (!formData.visitType) e.visitType = "Visit type required";

    return Object.keys(e).length === 0;
  };
  console.log(formData.age, formData.ageUnit);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      const { age, ageUnit, ...payload } = formData;

      

      const newPatient = await dispatch(registerPatient(payload)).unwrap();

      if (onSave) {
        await onSave(newPatient);
      }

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
        visitType: "",
      });

      onClose();
      toast.success("Patient Registered Successfully");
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
            <label style={styles.label}>First Name</label>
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
                  setErrors((prev) => ({ ...prev, name: "" }));
                }
              }}
              style={styles.input}
              placeholder="First name"
            />
          </div>
          {/**LastName */}
          <div style={styles.field}>
            <label style={styles.label}>Last Name</label>
            <input
              type="text"
              value={formData.lastName}
              onChange={(e) => {
                const value = e.target.value;
                if (/^[A-Za-z ]*$/.test(value)) {
                  setFormData((prev) => ({
                    ...prev,
                    lastName: value,
                  }));
                }
              }}
              style={styles.input}
              placeholder="Last name"
            />
          </div>

          {/** Father Name */}
          <div style={styles.field}>
            <label style={styles.label}>Father Name(Guardian Name)</label>
            <input
              type="text"
              value={formData.fatherName}
              onChange={(e) =>
                setFormData({ ...formData, fatherName: e.target.value })
              }
              style={styles.input}
              placeholder="Enter father name"
            />
          </div>

          {/** Gender */}
          <div style={styles.field}>
            <label style={styles.label}>Gender</label>
            <select
              value={formData.gender}
              onChange={(e) =>
                setFormData({ ...formData, gender: e.target.value })
              }
              style={styles.select}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {errors.gender && <p style={styles.error}>{errors.gender}</p>}
          </div>

          {/** DOB */}
          <div style={styles.field}>
            <label style={styles.label}>Date of Birth</label>

            <input
              type="datetime-local"
              value={formData.dob}
              max={getISTDateTime().toISOString().slice(0, 16)}
              onChange={(e) => {
                let value = e.target.value;

                // ⛔ year limit
                const year = value.split("-")[0];
                if (year.length > 4) return;

                const istNow = getISTDateTime();
                const todayDate = istNow.toISOString().slice(0, 10);
                const selectedDate = value.slice(0, 10);
                const isToday = selectedDate === todayDate;

                // ✅ if today selected & time missing → set IST time
                if (isToday && value.length === 10) {
                  const hh = String(istNow.getHours()).padStart(2, "0");
                  const mm = String(istNow.getMinutes()).padStart(2, "0");
                  value = `${selectedDate}T${hh}:${mm}`;
                }

                // 🔥 PASS FULL DATETIME HERE
                const { value: age, unit } = calculateAge(value);

                setFormData((prev) => ({
                  ...prev,
                  dob: value,
                  age,
                  ageUnit: unit,
                }));

                setErrors((prev) => ({ ...prev, dob: "" }));
              }}
              style={styles.input}
            />

            {errors.dob && <p style={styles.error}>{errors.dob}</p>}
          </div>

          {/** Age */}
          <div style={styles.field}>
            <label style={styles.label}>Age (Auto)</label>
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
            <label style={styles.label}>Phone</label>
            <input
              type="text"
              maxLength={10}
              value={formData.phone}
              onChange={(e) => {
                const value = e.target.value;
                if (/^\d*$/.test(value))
                  setFormData({ ...formData, phone: value });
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
            <label style={styles.label}>Address 2</label>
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
                onStateChange={(stateCode) =>
                  setFormData((prev) => ({
                    ...prev,
                    state: stateCode,
                    city: "", // 🔥 state change par city reset
                  }))
                }
                onCityChange={(cityName) =>
                  setFormData((prev) => ({
                    ...prev,
                    city: cityName,
                  }))
                }
                errors={errors}
              />
            </div>
          </div>

          {/* Visit Type */}
          <div style={styles.field}>
            <label style={styles.label}>Visit Type</label>
            <select
              value={formData.visitType}
              onChange={(e) =>
                setFormData({ ...formData, visitType: e.target.value })
              }
              style={styles.select}
            >
              <option value="">Select Visit Type</option>
              <option value="first-visit">First Visit</option>
              <option value="follow-up">Follow Up</option>
              <option value="review">Review</option>
            </select>
            {errors.visitType && <p style={styles.error}>{errors.visitType}</p>}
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

          {error && <p style={styles.error}>{error}</p>}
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

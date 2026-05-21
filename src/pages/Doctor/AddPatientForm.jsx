// import React, { useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { registerPatient } from "../../redux/Slices/receptionSlice";
// import { toast } from "react-toastify";

// // ⭐ Age calculation utility
// const calculateAge = (dob) => {
//   if (!dob) return { value: "", unit: "" };

//   const birth = new Date(dob);
//   const now = new Date();

//   // ⛔ FUTURE DOB GUARD
//   if (birth > now) {
//     return { value: "", unit: "" };
//   }

//   const diffMs = now - birth;
//   const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

//   // ✅ NEW BORN (SAME DAY)
//   if (diffDays === 0) {
//     const hours = Math.floor(diffMs / (1000 * 60 * 60));
//     const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

//     return {
//       value: 0,
//       unit: `day ${hours}h ${minutes}m`,
//     };
//   }

//   // ✅ NORMAL AGE
//   let years = now.getFullYear() - birth.getFullYear();
//   let months = now.getMonth() - birth.getMonth();
//   let days = now.getDate() - birth.getDate();

//   if (days < 0) {
//     months--;
//     days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
//   }

//   if (months < 0) {
//     years--;
//     months += 12;
//   }

//   if (years === 0 && months === 0) return { value: days, unit: "days" };
//   if (years === 0) return { value: months, unit: "months" };

//   return { value: years, unit: "years" };
// };

// const AddPatientForm = ({ onClose, setRefresh }) => {
//   const dispatch = useDispatch();
//   const { loading, error } = useSelector((state) => state.reception);

//   const [formData, setFormData] = useState({
//     firstName: "",
//     lastName: "", // ✅ NEW
//     fatherName: "",
//     dob: "",
//     gender: "",
//     age: "",
//     ageUnit: "",
//     phone: "",
//     address: "",
//   });

//   const [errors, setErrors] = useState({});

//   const validate = () => {
//     const e = {};
//     if (!formData.firstName) e.firstName = "First Name required";
//     if (!formData.lastName) e.lastName = "Last Name required";
//     if (!formData.gender) e.gender = "Gender required";
//     if (!formData.dob) e.dob = "DOB required";
//     if (!formData.age) e.age = "Age not calculated";
//     if (!formData.phone || formData.phone.length !== 10)
//       e.phone = "Enter valid 10-digit number";
//     if (!formData.address) e.address = "Address required";
//     setErrors(e);
//     return Object.keys(e).length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validate()) return;

//     if (!formData.firstName.trim()) {
//       errors.firstName = "First name is required";
//     }

//     if (!formData.lastName.trim()) {
//       errors.lastName = "Last name is required";
//     }

//     try {
//       await dispatch(registerPatient(formData)).unwrap();
//       setRefresh((prev) => !prev);
//       toast.success("Patient Registered Successfully");
//       onClose();
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   return (
//     <div style={styles.overlay}>
//       <div style={styles.formContainer}>
//         <h2 style={styles.title}>Register New Patient</h2>

//         <form onSubmit={handleSubmit}>
//           <div style={styles.gridContainer}>
//             {/* Left Column */}
//             <div style={styles.column}>
//               {/* Name */}
//               {/* <div style={styles.field}>
//                 <label style={styles.label}>Patient Name</label>
//                 <input
//                   type="text"
//                   value={formData.name}
//                   onChange={(e) => {
//                     const value = e.target.value;
//                     if (/^[A-Za-z ]*$/.test(value)) {
//                       setFormData({ ...formData, name: value });
//                       setErrors({ ...errors, name: "" });
//                     }
//                   }}
//                   style={styles.input}
//                 />
//                 {errors.name && <p style={styles.error}>{errors.name}</p>}
//               </div> */}

//               {/* First Name */}
//               <div style={styles.field}>
//                 <label style={styles.label}>First Name</label>
//                 <input
//                   type="text"
//                   value={formData.firstName}
//                   onChange={(e) => {
//                     const value = e.target.value;
//                     if (/^[A-Za-z ]*$/.test(value)) {
//                       setFormData({ ...formData, firstName: value });
//                       setErrors({ ...errors, firstName: "" });
//                     }
//                   }}
//                   style={styles.input}
//                 />
//                 {errors.firstName && <p style={styles.error}>{errors.firstName}</p>}
//               </div>

//               {/* Father Name */}
//               <div style={styles.field}>
//                 <label style={styles.label}>Father Name or Guardian Name</label>
//                 <input
//                   type="text"
//                   value={formData.fatherName}
//                   onChange={(e) =>
//                     setFormData({ ...formData, fatherName: e.target.value })
//                   }
//                   style={styles.input}
//                 />
//               </div>

//               {/* Gender */}
//               <div style={styles.field}>
//                 <label style={styles.label}>Gender</label>
//                 <select
//                   value={formData.gender}
//                   onChange={(e) =>
//                     setFormData({ ...formData, gender: e.target.value })
//                   }
//                   style={styles.select}
//                 >
//                   <option value="">Select Gender</option>
//                   <option value="male">Male</option>
//                   <option value="female">Female</option>
//                 </select>
//                 {errors.gender && <p style={styles.error}>{errors.gender}</p>}
//               </div>

//               {/* Phone */}
//               <div style={styles.field}>
//                 <label style={styles.label}>Phone Number</label>
//                 <input
//                   type="text"
//                   maxLength={10}
//                   value={formData.phone}
//                   onChange={(e) => {
//                     if (/^\d*$/.test(e.target.value)) {
//                       setFormData({ ...formData, phone: e.target.value });
//                     }
//                   }}
//                   style={styles.input}
//                 />
//                 {errors.phone && <p style={styles.error}>{errors.phone}</p>}
//               </div>

//               {/* Age */}
//               <div style={styles.field}>
//                 <label style={styles.label}>Age (Auto)</label>
//                 <input
//                   type="text"
//                   readOnly
//                   value={
//                     formData.age ? `${formData.age} ${formData.ageUnit}` : ""
//                   }
//                   style={{
//                     ...styles.input,
//                     background: "#f8fafc",
//                     fontWeight: 500,
//                   }}
//                 />
//               </div>
//             </div>

//             {/* Right Column */}
//             <div style={styles.column}>
//               <div style={styles.field}>
//                 <label style={styles.label}>Last Name</label>
//                 <input
//                   type="text"
//                   value={formData.lastName}
//                   onChange={(e) => {
//                     const value = e.target.value;
//                     if (/^[A-Za-z ]*$/.test(value)) {
//                       setFormData({ ...formData, lastName: value });
//                       setErrors({ ...errors, lastName: "" });
//                     }
//                   }}
//                   style={styles.input}
//                 />
//                 {errors.lastName && (
//                   <p style={styles.error}>{errors.lastName}</p>
//                 )}
//               </div>

//               {/* DOB */}
//               <div style={styles.field}>
//                 <label style={styles.label}>Date of Birth</label>
//                 <input
//                   type="datetime-local"
//                   value={formData.dob}
//                   max={new Date().toISOString().slice(0, 16)} // ⛔ FUTURE BLOCK
//                   onChange={(e) => {
//                     const dob = e.target.value;

//                     if (!dob) {
//                       setFormData((prev) => ({
//                         ...prev,
//                         dob: "",
//                         age: "",
//                         ageUnit: "",
//                       }));
//                       return;
//                     }

//                     const { value, unit } = calculateAge(dob);

//                     setFormData((prev) => ({
//                       ...prev,
//                       dob,
//                       age: value,
//                       ageUnit: unit,
//                     }));
//                   }}
//                   style={styles.input}
//                 />
//                 {errors.dob && <p style={styles.error}>{errors.dob}</p>}
//               </div>

//               {/* Address */}
//               <div style={styles.field}>
//                 <label style={styles.label}>Address</label>
//                 <input
//                   type="text"
//                   value={formData.address}
//                   onChange={(e) =>
//                     setFormData({ ...formData, address: e.target.value })
//                   }
//                   style={styles.input}
//                 />
//                 {errors.address && <p style={styles.error}>{errors.address}</p>}
//               </div>
//             </div>
//           </div>

//           {/* Buttons */}
//           <div style={styles.actions}>
//             <button type="button" onClick={onClose} style={styles.cancelBtn}>
//               Cancel
//             </button>
//             <button type="submit" disabled={loading} style={styles.saveBtn}>
//               {loading ? "Saving..." : "Save Patient"}
//             </button>
//           </div>

//           {error && <p style={{ color: "red", marginTop: 10 }}>{error}</p>}
//         </form>
//       </div>
//     </div>
//   );
// };

// // ⭐ Professional Styles
// const styles = {
//   overlay: {
//     position: "fixed",
//     inset: 0,
//     background: "rgba(15,23,42,0.6)",
//     display: "flex",
//     justifyContent: "center",
//     alignItems: "center",
//     zIndex: 1000,
//   },
//   formContainer: {
//     background: "#fff",
//     padding: "24px 28px",
//     borderRadius: 14,
//     width: 700, // wider for two columns
//     maxHeight: "85vh",
//     overflowY: "auto",
//     boxShadow: "0 20px 40px rgba(0,0,0,0.25)",
//   },
//   title: {
//     textAlign: "center",
//     marginBottom: 20,
//     fontSize: 20,
//     fontWeight: 700,
//     color: "#0f172a",
//     borderBottom: "1px solid #e5e7eb",
//     paddingBottom: 10,
//   },
//   gridContainer: {
//     display: "flex",
//     gap: 20,
//   },
//   column: {
//     flex: 1,
//   },
//   field: { marginBottom: 14 },
//   label: {
//     fontSize: 13,
//     fontWeight: 600,
//     marginBottom: 6,
//     display: "block",
//     color: "#374151",
//   },
//   input: {
//     padding: "10px 3px",
//     border: "1px solid #d1d5db",
//     borderRadius: 8,
//     width: "100%",
//     fontSize: 14,
//   },
//   select: {
//     padding: "10px 12px",
//     border: "1px solid #d1d5db",
//     borderRadius: 8,
//     width: "100%",
//     fontSize: 14,
//   },
//   actions: {
//     marginTop: 22,
//     display: "flex",
//     justifyContent: "flex-end",
//     gap: 10,
//   },
//   saveBtn: {
//     background: "#186476",
//     color: "#fff",
//     border: "none",
//     padding: "10px 18px",
//     borderRadius: 8,
//     cursor: "pointer",
//     fontWeight: 600,
//   },
//   cancelBtn: {
//     background: "#f1f5f9",
//     color: "#334155",
//     border: "1px solid #cbd5f5",
//     padding: "10px 18px",
//     borderRadius: 8,
//     cursor: "pointer",
//     fontWeight: 600,
//   },
//   error: {
//     color: "#dc2626",
//     fontSize: 12,
//     marginTop: 4,
//   },
// };

// export default AddPatientForm;

import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerPatient } from "../../redux/Slices/receptionSlice";
import { toast } from "react-toastify";
import StateCitySelect from "../../components/StateCitySelect";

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

const AddPatientForm = ({ onClose, setRefresh }) => {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.reception);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    visitType: "",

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

    if (!formData.firstName.trim()) e.firstName = "First name required";
    if (!formData.lastName.trim()) e.lastName = "Last name required";
    if (!formData.fatherName.trim()) e.fatherName = "Father name required"; // ✅ ADD
    if (!formData.gender) e.gender = "Gender required";
    if (!formData.dob) e.dob = "DOB required";
    if (!formData.phone || formData.phone.length !== 10)
      e.phone = "10-digit number required";
    if (!formData.address) e.address = "Address required";
    if (!formData.city) e.city = "City required";
    if (!formData.state) e.state = "State required";
    if (!formData.visitType) e.visitType = "Visit Type required";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await dispatch(registerPatient(formData)).unwrap();
      setRefresh((prev) => !prev);
      toast.success("Patient Registered Successfully");
      onClose();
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
    } catch (err) {
      toast.error(err)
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
            {/* ✅ inline error */}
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
                if (/^[A-Za-z ]*$/.test(value)) {
                  setFormData((prev) => ({
                    ...prev,
                    lastName: value,
                  }));

                  // ✅ clear inline error while typing
                  setErrors((prev) => ({
                    ...prev,
                    lastName: "",
                  }));
                }
              }}
              style={styles.input}
              placeholder="Last name"
            />

            {/* ✅ inline error */}
            {errors.lastName && <p style={styles.error}>{errors.lastName}</p>}
          </div>

          {/** Father Name */}
          <div style={styles.field}>
            <label style={styles.label}>Father Name (Guardian Name)*</label>
            <input
              type="text"
              value={formData.fatherName}
              onChange={(e) => {
                setFormData({ ...formData, fatherName: e.target.value });
                setErrors((prev) => ({ ...prev, fatherName: "" })); // ✅ auto-clear
              }}
              style={styles.input}
              placeholder="Enter father name"
            />
            {errors.fatherName && (
              <p style={styles.error}>{errors.fatherName}</p>
            )}
          </div>

          {/** Gender */}
          <div style={styles.field}>
            <label style={styles.label}>Gender*</label>
            <select
              value={formData.gender}
              onChange={(e) => {
                setFormData({ ...formData, gender: e.target.value });
                setErrors({ ...errors, gender: "" });
              }}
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
            <label style={styles.label}>Date of Birth*</label>

            <input
              type="datetime-local"
              value={formData.dob}
              // max={new Date().toISOString().slice(0, 16)} // 🔒 future date-time blocked
              onChange={(e) => {
                let value = e.target.value;

                if (!value) return;

                // 🛑 year > 4 digits block
                const year = value.split("-")[0];
                if (year.length > 4) return;

                const selectedDate = new Date(value);
                const now = new Date();

                const isToday =
                  selectedDate.getDate() === now.getDate() &&
                  selectedDate.getMonth() === now.getMonth() &&
                  selectedDate.getFullYear() === now.getFullYear();

                // ❌ NOT today → force time = 00:00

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
            <label style={styles.label}>Age*</label>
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

                // ✅ CLEAR ERROR AS USER TYPES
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
          <div style={styles.fieldFull}>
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
          <div style={styles.fieldFull}>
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
            <StateCitySelect
              stateValue={formData.state}
              cityValue={formData.city}
              onStateChange={(stateCode) =>
                setFormData((prev) => ({
                  ...prev,
                  state: stateCode,
                  city: "", // 👈 state change par city reset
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

          <div style={styles.fieldFull}>
            <label style={styles.label}>Visit Type*</label>
            <select
              value={formData.visitType}
              onChange={(e) =>
                setFormData({ ...formData, visitType: e.target.value })
              }
              style={styles.input}
            >
              <option value="">Select Visit Type</option>
              <option value="first-visit">First Visit</option>
              <option value="follow-up">Follow Up</option>
              <option value="review">Review</option>
              {/* <option value="emergency">Emergency</option> */}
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
    gap: "16px",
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

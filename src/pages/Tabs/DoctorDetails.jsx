import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  updateDoctorProfile,
  fetchDoctorProfile,
} from "../../redux/Slices/doctorDetailSlice";
import { toast } from "react-toastify";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";

const sanitizeTextOnly = (value) => {
  return value
    .replace(/[^a-zA-Z .]/g, "") // ❌ remove numbers & symbols (allow dot for MBBS, M.D.)
    .replace(/\s+/g, " ") // remove extra spaces
    .trimStart(); // no leading space
};
const DoctorDetails = () => {
  const dispatch = useDispatch();
  const { doctorProfile, loading } = useSelector((state) => state.doctorDetail);
  const isAadhaarReadOnly = true;

  const [formData, setFormData] = useState({
    doctorName: "",
    doctorEmail: "",
    doctorContact: "",
  });

  const [doctorDegrees, setDoctorDegrees] = useState([]);

  const [errors, setErrors] = useState({
    doctorContact: "",
  });

  const [files, setFiles] = useState({
    digitalSignature: null,
    digitalStamp: null,
    provisionalCertificate: null,
    registrationProof: null,
    internshipCertificate: null,
    aadhaar: null,
    clinicCard: null,
  });

  useEffect(() => {
    dispatch(fetchDoctorProfile());
  }, [dispatch]);

  useEffect(() => {
    if (doctorProfile) {
      setFormData({
        doctorName: doctorProfile.name || "",
        doctorEmail: doctorProfile.email || "",
        doctorContact: doctorProfile.phone || "",
      });

      if (doctorProfile.doctorDegrees?.length > 0) {
        setDoctorDegrees(
          doctorProfile.doctorDegrees.map((d) => ({
            _id: d._id || null,
            degree: d.degree,
            specialization: d.specialization,
            registrationNumber: d.registrationNumber,
            registrationYear:
              d.registrationYear ||
              d.registration_year ||
              d?.registryInfo?.registration_year ||
              "",

            existingCertificates: d.degreeCertificateUrl || [],
            certificate: null,
          })),
        );
      } else {
        setDoctorDegrees([
          {
            _id: null,
            degree: "",
            specialization: "",
            registrationNumber: "",
            existingCertificates: [],
            certificate: null,
          },
        ]);
      }
    }
  }, [doctorProfile]);

  // Phone number validation
  const validatePhone = (number) => {
    const phoneRegex = /^[6-9]\d{9}$/; // Indian mobile: starts with 6-9, exactly 10 digits
    if (!number) return "Phone number is required";
    if (!/^\d+$/.test(number)) return "Only digits are allowed";
    if (number.length !== 10) return "Phone number must be exactly 10 digits";
    if (!phoneRegex.test(number)) return "Invalid Indian mobile number";
    return "";
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // 🔒 Doctor Name: allow only letters & space
    if (name === "doctorName") {
      const cleaned = value
        .replace(/[^a-zA-Z ]/g, "") // remove numbers & symbols
        .replace(/\s+/g, " "); // remove extra spaces

      setFormData((prev) => ({ ...prev, doctorName: cleaned }));
      return;
    }

    // Phone validation (already present)
    if (name === "doctorContact") {
      if (value !== "" && !/^\d+$/.test(value)) return;

      setFormData((prev) => ({ ...prev, doctorContact: value }));
      const error = validatePhone(value);
      setErrors((prev) => ({ ...prev, doctorContact: error }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = (e, key) => {
    const file = e.target.files[0];
    if (!file) return;

    setFiles((prev) => ({ ...prev, [key]: file }));

    toast.success("Document uploaded successfully");
  };

  const handleDegreeChange = (e, index, field) => {
    let value = e.target.value;
    if (field === "degree" || field === "specialization") {
      value = sanitizeTextOnly(value);
    }
    const updated = [...doctorDegrees];
    updated[index][field] = value;
    setDoctorDegrees(updated);
  };

  // const handleDegreeFile = (e, index) => {
  //   const updated = [...doctorDegrees];
  //   updated[index].certificate = e.target.files[0];
  //   setDoctorDegrees(updated);
  // };

  const addDegree = () => {
    setDoctorDegrees([
      ...doctorDegrees,
      {
        _id: null,
        degree: "",
        specialization: "",
        registrationNumber: "",
        registrationYear: "",

        existingCertificates: [],
        certificate: null,
      },
    ]);
  };

  const validateForm = () => {
    // Name
    if (!formData.doctorName.trim()) {
      toast.error("Doctor name is required");
      return false;
    }

    // if (!/^[a-zA-Z ]+$/.test(formData.doctorName)) {
    //   toast.error("Name can contain only letters and spaces");
    //   return false;
    // }

    // Email
    if (!formData.doctorEmail.trim()) {
      toast.error("Email is required");
      return false;
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(formData.doctorEmail)) {
      toast.error("Enter a valid email address");
      return false;
    }

    // Phone
    const phoneError = validatePhone(formData.doctorContact);
    if (phoneError) {
      toast.error(phoneError);
      return false;
    }

    // Degrees
    for (let i = 0; i < doctorDegrees.length; i++) {
      const d = doctorDegrees[i];

      if (!d.degree?.trim()) {
        toast.error(`Degree ${i + 1}: Degree name is required`);
        return false;
      }

      // if (!d.specialization?.trim()) {
      //   toast.error(`Degree ${i + 1}: Specialization is required`);
      //   return false;
      // }

      if (!d.registrationNumber?.trim()) {
        toast.error(`Degree ${i + 1}: Registration number is required`);
        return false;
      }

      if (!d.registrationYear) {
        toast.error(`Degree ${i + 1}: Registration year is required`);
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return; // 🚫 STOP if invalid

    const payload = new FormData();
    payload.append("name", formData.doctorName.trim());
    payload.append("email", formData.doctorEmail.trim());
    payload.append("phone", formData.doctorContact);

    const degreeJson = doctorDegrees.map((d) => ({
      _id: d._id || null,
      degree: d.degree.trim(),
      specialization: d.specialization.trim(),
      registrationNumber: d.registrationNumber.trim(),
      registrationYear: d.registrationYear,
      degreeCertificateUrl: d.existingCertificates,
    }));

    payload.append("doctorDegrees", JSON.stringify(degreeJson));

    doctorDegrees.forEach((deg, index) => {
      if (deg.certificate) {
        payload.append(`degreeCertificate_${index}`, deg.certificate);
      }
    });

    Object.keys(files).forEach((key) => {
      if (files[key]) payload.append(key, files[key]);
    });

    try {
      await dispatch(updateDoctorProfile(payload)).unwrap();
      dispatch(fetchDoctorProfile());
      toast.success("Profile updated successfully!");
    } catch (err) {
      toast.error(err || "Update failed");
    }
  };

  return (
    <div className="doctor-container">
      <style>{`
  :root {
  --primary: #035b69;
  --primary-600: #02424d;
  --primary-100: rgba(3, 91, 105, 0.08);

  --accent: #4fb3c1;

  --bg-page: #f4fbfd;
  --bg-card: #ffffff;

  --border: #dbecef;
  --border-focus: rgba(3, 91, 105, 0.35);

  --text-main: #0f172a;
  --text-muted: #64748b;

  --success: #16a34a;
}



  /* ===== Container ===== */
  .doctor-container {
  max-width: 1120px;
  margin: 60px auto;
  padding: 48px;
  background: linear-gradient(180deg, #ffffff, #f9fdff);
  border-radius: 30px;
  box-shadow:
    0 40px 80px rgba(3,91,105,0.18),
    inset 0 1px 0 rgba(255,255,255,0.8);
}

 

  /* ===== Section Header ===== */
  .section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-main);
  border-bottom: 1px solid var(--border);
  padding-bottom: 10px;
  margin: 40px 0 20px;
}


.section-title::before {
  width: 7px;
  border-radius: 6px;
}

  /* ===== Form Grid ===== */
  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 26px;
  }

  .input-box {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .input-box label {
  font-size: 14px;
  font-weight: 600;
  color: #035b69;
}


.clinic-input,
.clinic-select {
  height: 48px;
  padding: 0 16px;
  border-radius: 12px;
  border: 1.5px solid #9bd0db;
  background: #fafdff;
  font-size: 15px;
  outline: none;
  transition: all 0.25s ease;
}

.clinic-input::placeholder {
  color: #94a3b8;
}

.clinic-input:focus,
.clinic-select:focus {
  background: #ffffff;
  border-color: #035b69;
  box-shadow: 0 0 0 3px rgba(3, 91, 105, 0.18);
}

 


  /* ===== Degree Cards ===== */
 .degree-card {
  background: #f9fdff;
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 22px;
  margin-bottom: 20px;
  transition: all 0.25s ease;
}



  /* ===== Certificate Badge ===== */
  .certificate-tag {
  display: inline-flex;
  font-size: 13px;
  padding: 6px 12px;
  border-radius: 8px;
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
}

.certificate-tag:hover {
  background: var(--primary);
  color: white;
}

  /* ===== Buttons ===== */
 .add-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;

  background: rgba(3, 91, 105, 0.06);
  border: 1.5px solid rgba(3, 91, 105, 0.35);
  color: #035b69;

  padding: 12px 18px;
  border-radius: 14px;

  font-size: 15px;
  font-weight: 600;

  cursor: pointer;
  transition: all 0.2s ease;
}

.add-btn:hover {
  background: rgba(3, 91, 105, 0.12);
  border-color: #035b69;
}

.add-btn:active {
  transform: scale(0.97);
}


.save-btn {
  background: linear-gradient(135deg, #035b69, #0b7c8c);
  color: white;
  font-size: 17px;
  padding: 16px;
  border-radius: 16px;
  width: 100%;
  margin-top: 30px;
  font-weight: 700;
  box-shadow: 0 16px 40px rgba(3,91,105,0.35);
}

@media (max-width: 768px) {
  .profile-card {
    padding: 20px;
  }

  .card-title {
    font-size: 16px;
  }
}

.save-btn:hover {
  transform: translateY(-4px);
}


  .save-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  /* ===== Responsive ===== */
 @media (max-width: 768px) {
  .doctor-container {
    padding: 26px;
    margin: 30px 14px;
  }

    h2 {
      font-size: 26px;
    }
  }

  @media (max-width: 768px) {
  .doctor-container {
    padding: 26px;
    margin: 30px 14px;
  }

  .section-title {
    font-size: 20px;
  }
}

  /* ===== TWO COLUMN GRID (GLOBAL) ===== */
.two-col-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 28px;
}

/* Mobile */
@media (max-width: 768px) {
  .two-col-grid {
    grid-template-columns: 1fr;
  }
}

.profile-card {
  background: var(--bg-card);
  border-radius: 20px;
  padding: 28px;
  margin-bottom: 28px;
  border: 1px solid var(--border);
  box-shadow: 0 12px 30px rgba(3, 91, 105, 0.08);
}

.card-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 22px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-title::before {
  content: "";
  width: 6px;
  height: 24px;
  background: var(--primary);
  border-radius: 6px;
}

.upload-box {
  border: 1.5px dashed var(--primary);
  padding: 14px;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  color: var(--primary);
  background: var(--primary-100);
  font-weight: 600;
}

.upload-box:hover {
  background: var(--primary);
  color: white;
}


 h2.clinic-title {
          text-align: center;
          font-size: 2rem;
          font-weight: 700;
           color: #005c70;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }


`}</style>

      <h2 className="clinic-title">Doctor Profile</h2>

      {/* BASIC INFO */}

      <div className="profile-card">
        <h3 className="card-title">Basic Information</h3>
        <div className="form-grid">
          <div className="two-col-grid">
            <div className="input-box">
              <label>
                Name <span style={{ color: "red" }}>*</span>
              </label>
              <input
                type="text"
                className="clinic-input"
                name="doctorName"
                readOnly
                value={formData.doctorName}
                onChange={handleChange}
              />
            </div>

            <div className="input-box">
              <label>
                Email <span style={{ color: "red" }}>*</span>
              </label>
              <input
                readOnly
                type="email"
                className="clinic-input"
                name="doctorEmail"
                value={formData.doctorEmail}
                onChange={handleChange}
              />
            </div>

            <div className="input-box">
              <label>
                Phone <span style={{ color: "red" }}>*</span>
              </label>

              <input
                type="text"
                readOnly
                className="clinic-input"
                name="doctorContact"
                value={formData.doctorContact}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  if (val.length <= 10) {
                    setFormData((prev) => ({
                      ...prev,
                      doctorContact: val,
                    }));

                    // 🔥 realtime validation
                    setErrors((prev) => ({
                      ...prev,
                      doctorContact: validatePhone(val),
                    }));
                  }
                }}
              />

              {/* ✅ Inline error message */}
              {errors.doctorContact && (
                <small style={{ color: "#dc2626", fontWeight: 500 }}>
                  {errors.doctorContact}
                </small>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* DEGREES */}
      <div className="section-title">Degrees</div>

      {doctorDegrees.map((deg, index) => (
        <div className="degree-card" key={index}>
          {/* ✅ DEGREE HEADER (ADD THIS) */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
            }}
          >
            <strong>Degree {index + 1}</strong>

            {index !== 0 && doctorDegrees.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const updated = [...doctorDegrees];
                  updated.splice(index, 1);
                  setDoctorDegrees(updated);
                }}
                style={{
                  color: "#dc2626",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                Remove
              </button>
            )}
          </div>
          {/* ✅ HEADER END */}

          {/* <div className="two-col-grid">
            <div className="input-box">
              <label>Degree</label>
              <input
                className="clinic-input"
                type="text"
                value={deg.degree}
                onChange={(e) => handleDegreeChange(e, index, "degree")}
              />
            </div>

            {index !== 0 && (
              <div className="input-box">
                <label>Specialization</label>
                <input
                  type="text"
                  className="clinic-input"
                  value={deg.specialization}
                  onChange={(e) =>
                    handleDegreeChange(e, index, "specialization")
                  }
                />
              </div>
            )}

            <div className="input-box">
              <label>Registration No</label>
              <input
                className="clinic-input"
                type="text"
                value={deg.registrationNumber}
                onChange={(e) =>
                  handleDegreeChange(e, index, "registrationNumber")
                }
              />
            </div>

            <div className="input-box">
              <label>Registration Year</label>
              <select
                className="clinic-select"
                value={deg.registrationYear || ""}
                onChange={(e) =>
                  handleDegreeChange(
                    { target: { value: e.target.value } },
                    index,
                    "registrationYear",
                  )
                }
              >
                <option value="">Select Year</option>
                {Array.from({ length: 60 }, (_, i) => {
                  const year = new Date().getFullYear() - i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
            </div>

            {deg.existingCertificates?.length > 0 &&
              deg.existingCertificates.map((url, i) => (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="certificate-tag"
                >
                  View Certificate {i + 1}
                </a>
              ))}
          </div> */}

          <div className="two-col-grid">
            {/* Degree */}
            <div className="input-box">
              <label>Degree</label>
              <input
                className="clinic-input"
                type="text"
                value={deg.degree}
                readOnly={index === 0}
                disabled={index === 0}
                onChange={(e) =>
                  index !== 0 && handleDegreeChange(e, index, "degree")
                }
              />
            </div>

            {/* Specialization (already hidden for first, OK) */}
            {index !== 0 && (
              <div className="input-box">
                <label>Specialization</label>
                <input
                  type="text"
                  className="clinic-input"
                  value={deg.specialization}
                  onChange={(e) =>
                    handleDegreeChange(e, index, "specialization")
                  }
                />
              </div>
            )}

            {/* Registration No */}
            <div className="input-box">
              <label>Registration No</label>
              <input
                className="clinic-input"
                type="text"
                value={deg.registrationNumber}
                readOnly={index === 0}
                disabled={index === 0}
                onChange={(e) =>
                  index !== 0 &&
                  handleDegreeChange(e, index, "registrationNumber")
                }
              />
            </div>

            {/* Registration Year */}
            <div className="input-box">
              <label>Registration Year</label>
              <select
                className="clinic-select"
                value={deg.registrationYear || ""}
                disabled={index === 0}
                onChange={(e) =>
                  index !== 0 &&
                  handleDegreeChange(
                    { target: { value: e.target.value } },
                    index,
                    "registrationYear",
                  )
                }
              >
                <option value="">Select Year</option>
                {Array.from({ length: 60 }, (_, i) => {
                  const year = new Date().getFullYear() - i;
                  return (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Certificates (already read-only, perfect) */}
            {deg.existingCertificates?.length > 0 &&
              deg.existingCertificates.map((url, i) => (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="certificate-tag"
                >
                  View Certificate {i + 1}
                </a>
              ))}
          </div>
        </div>
      ))}

      <button className="add-btn" onClick={addDegree}>
        + Add Another Degree
      </button>

      {/* DOCUMENTS */}
      {/* <div className="section-title">Documents</div> */}
      {/* DOCUMENTS */}
      <div className="section-title">Documents</div>
      <div className="two-col-grid">
        {[
          { key: "digitalSignature", label: "Digital Signature" },
          { key: "digitalStamp", label: "Digital Stamp" },
          { key: "provisionalCertificate", label: "Provisional Certificate" },
          { key: "registrationProof", label: "Registration Proof" },
          { key: "internshipCertificate", label: "Internship Certificate" },
          { key: "aadhaar", label: "Aadhaar Card", readOnly: true }, // 🔒 LOCKED
          { key: "clinicCard", label: "Clinical Establishment Certificate" },
        ].map((doc) => {
          const root = doctorProfile || {};
          const docs = doctorProfile?.doctorDocuments || {};

          let fileUrl =
            root[`${doc.key}Url`] ||
            docs[`${doc.key}Url`] ||
            docs[`${doc.key}_url`] ||
            null;

          if (!fileUrl && typeof docs[doc.key] === "object") {
            fileUrl =
              docs[doc.key].url ||
              docs[doc.key].file ||
              docs[doc.key].link ||
              null;
          }

          const isReadOnly = doc.readOnly === true;

          return (
            <div className="input-box" key={doc.key}>
              <label>{doc.label}</label>

              {/* ✅ View always allowed */}
              {fileUrl && (
                <a
                  className="certificate-tag"
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Existing {doc.label}
                </a>
              )}

              {/* ❌ Aadhaar ke liye input completely hidden */}
              {!isReadOnly && (
                <label className="upload-box">
                  Upload {doc.label}
                  <input
                    type="file"
                    hidden
                    onChange={(e) => handleFileUpload(e, doc.key)}
                  />
                </label>
              )}

              {isReadOnly && (
                <small style={{ color: "#64748b" }}>
                  Aadhaar card cannot be updated
                </small>
              )}
            </div>
          );
        })}
      </div>

      <button className="save-btn" onClick={handleSave}>
        {loading ? "Saving..." : "Save Profile"}
      </button>
    </div>
  );
};

export default DoctorDetails;

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  getDoctorProfile,
  updateDoctorProfile,
} from "../../redux/Slices/backupSlice";
import { toast } from "react-toastify";
import axiosInstance from "../../utils/axiosInstance";
import {
  FaArrowLeft,
  FaCommentDots,
  FaEdit,
  FaDatabase,
  FaTimes,
  FaSave,
  FaUserGraduate,
  FaStethoscope,
  FaIdBadge,
  FaCalendarAlt,
  FaUniversity,
  FaHospitalSymbol,
  FaCheckCircle,
  FaClock,
  FaFileAlt,
} from "react-icons/fa";

const overlayStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(15, 23, 42, 0.65)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 999,
};

const modalStyle = {
  width: "440px",
  maxWidth: "92%",
  background: "#fff",
  borderRadius: "14px",
  padding: "24px 26px 22px",
  boxShadow: "0 20px 50px rgba(0,0,0,.25)",
  fontFamily: "Inter, system-ui, sans-serif",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  fontWeight: 600,
  fontSize: "18px",
  color: "#0f172a",
};

const subText = {
  marginTop: "6px",
  fontSize: "14px",
  color: "#64748b",
};

const starRow = {
  margin: "18px 0 16px",
  display: "flex",
  gap: "8px",
};

const starStyle = {
  fontSize: "26px",
  cursor: "pointer",
  transition: "0.15s",
};

const textareaStyle = {
  width: "95%",
  minHeight: "90px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",

  padding: "12px",
  fontSize: "14px",
  outline: "none",
};

const footerStyle = {
  marginTop: "20px",
  display: "flex",
  justifyContent: "flex-end",
  gap: "12px",
};

const cancelBtn = {
  padding: "9px 16px",
  borderRadius: "10px",
  border: "1px solid #cbd5e1",
  background: "#f8fafc",
  cursor: "pointer",
  fontWeight: 500,
};

const submitBtn = {
  padding: "9px 18px",
  borderRadius: "10px",
  border: "none",
  background: "#2563eb",
  color: "#fff",
  fontWeight: 500,
  cursor: "pointer",
};

const closeBtn = {
  background: "transparent",
  border: "none",
  fontSize: "22px",
  cursor: "pointer",
  color: "#64748b",
};

export default function DoctorProfilePagebtn() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { doctorProfile, loading, error, message } = useSelector(
    (state) => state.backup,
  );
  const accessToken = localStorage.getItem("token");
  const [hoverRating, setHoverRating] = useState(0);

  const [isEditing, setIsEditing] = useState(false);
  // Feedback Modal state
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({ rating: "", comment: "" });
  const [primaryDegree, setPrimaryDegree] = useState({});
  const handleFeedbackChange = (e) => {
    const { name, value } = e.target;
    setFeedbackForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFeedbackSubmit = async () => {
    if (!feedbackForm.rating || !feedbackForm.comment) {
      toast.error("Please fill both rating and comment.");
      return;
    }
    try {
      await axiosInstance.post("/api/platform-feedback", feedbackForm, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      toast.success("Feedback submitted successfully!");
      setFeedbackForm({ rating: "", comment: "" });
      setIsFeedbackModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit feedback.");
    }
  };

  // Main editable fields
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Profile photo
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);

  // Document uploads
  const [documentFiles, setDocumentFiles] = useState({
    degreeCertificate: [],
    provisionalCertificate: null,
    registrationProof: null,
    internshipCertificate: null,
    aadhaar: null,
    clinicCard: null,
  });

  const [documentPreviews, setDocumentPreviews] = useState({
    degreeCertificate: [],
    provisionalCertificate: "",
    registrationProof: "",
    internshipCertificate: "",
    aadhaar: "",
    clinicCard: "",
  });

  useEffect(() => {
    dispatch(getDoctorProfile());
  }, [dispatch]);

  // Populate form when doctorProfile loads
  // useEffect(() => {
  //   if (doctorProfile) {
  //     const doc = doctorProfile;

  //     // ✅ get verified registry full name safely
  //     const registryFullName =
  //       doc.doctorDegrees?.[0]?.registryInfo?.full_name || "";

  //     const verifiedDegree =
  // doc?.doctorDegrees?.find((d) => d.registrationVerified);
  //     const selectedPrimaryDegree =
  //       verifiedDegree[0] || doc?.doctorDegrees?.[0];

  //     setPrimaryDegree(selectedPrimaryDegree || {});

  //     setFormData({
  //       name: registryFullName || doc.name || "",
  //       email: doc.email || "",
  //       phone: doc.phone || "",
  //     });

  //     setProfilePhotoPreview(doc.profilePhotoUrl || "");

  //     // Set document previews from doctorDocuments
  //     if (doc.doctorDocuments) {
  //       const docs = doc.doctorDocuments;
  //       setDocumentPreviews((prev) => ({
  //         ...prev,
  //         provisionalCertificate: docs.provisionalCertificateUrl || "",
  //         registrationProof: docs.registrationProofUrl || "",
  //         internshipCertificate: docs.internshipCertificateUrl || "",
  //         aadhaar: docs.aadhaarUrl || "",
  //         clinicCard: docs.clinicCardUrl || "",
  //       }));
  //     }

  //     // Degree certificates are in doctorDegrees array
  //     const allDegreeUrls = (doc.doctorDegrees || []).flatMap(
  //       (d) => d.degreeCertificateUrl || [],
  //     );
  //     setDocumentPreviews((prev) => ({
  //       ...prev,
  //       degreeCertificate: allDegreeUrls,
  //     }));
  //   }
  // }, [doctorProfile]);

  useEffect(() => {
    if (!doctorProfile) return;

    const doc = doctorProfile;

    const verifiedDegree = doc?.doctorDegrees?.find(
      (d) => d.registrationVerified,
    );

    const selectedPrimaryDegree =
      verifiedDegree || doc?.doctorDegrees?.[0] || {};

    setPrimaryDegree(selectedPrimaryDegree);

    setFormData({
      name: verifiedDegree?.registryInfo?.full_name || doc.name || "",
      email: doc.email || "",
      phone: doc.phone || "",
    });

    setProfilePhotoPreview(doc.profilePhotoUrl || "");

    if (doc.doctorDocuments) {
      const docs = doc.doctorDocuments;
      setDocumentPreviews((prev) => ({
        ...prev,
        provisionalCertificate: docs.provisionalCertificateUrl || "",
        registrationProof: docs.registrationProofUrl || "",
        internshipCertificate: docs.internshipCertificateUrl || "",
        aadhaar: docs.aadhaarUrl || "",
        clinicCard: docs.clinicCardUrl || "",
      }));
    }

    const allDegreeUrls = (doc.doctorDegrees || []).flatMap(
      (d) => d.degreeCertificateUrl || [],
    );

    setDocumentPreviews((prev) => ({
      ...prev,
      degreeCertificate: allDegreeUrls,
    }));
  }, [doctorProfile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setProfilePhotoPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentChange = (e, key, isMultiple = false) => {
    const files = e.target.files;
    if (!files.length) return;

    if (isMultiple) {
      const fileArray = Array.from(files);
      setDocumentFiles((prev) => ({ ...prev, [key]: fileArray }));
      const previews = fileArray.map((file) => URL.createObjectURL(file));
      setDocumentPreviews((prev) => ({ ...prev, [key]: previews }));
    } else {
      const file = files[0];
      setDocumentFiles((prev) => ({ ...prev, [key]: file }));
      setDocumentPreviews((prev) => ({
        ...prev,
        [key]: URL.createObjectURL(file),
      }));
    }
  };

  const handleSaveProfile = async () => {
    const dataToSend = new FormData();

    // Append basic fields
    Object.keys(formData).forEach((key) => {
      if (formData[key]) dataToSend.append(key, formData[key]);
    });

    if (profilePhotoFile) dataToSend.append("profilePhoto", profilePhotoFile);

    // Append documents
    Object.keys(documentFiles).forEach((key) => {
      const value = documentFiles[key];
      if (Array.isArray(value)) {
        value.forEach((file) => dataToSend.append(key, file));
      } else if (value) {
        dataToSend.append(key, value);
      }
    });

    const result = await dispatch(updateDoctorProfile(dataToSend));

    if (updateDoctorProfile.fulfilled.match(result)) {
      toast.success("Profile updated successfully!");
      setIsEditing(false);
      dispatch(getDoctorProfile());
    } else {
      toast.error(result.payload || "Failed to update profile");
    }
  };

  const handleGoBack = () => navigate(-1);

  if (loading && !doctorProfile)
    return <div className="loading">Loading profile...</div>;
  if (error && !doctorProfile)
    return <div className="error">Error: {error}</div>;
  if (!doctorProfile) return <div>No profile found.</div>;

  const doc = doctorProfile;

  // Find primary degree (you can define logic: first, latest, etc.)
  // const primaryDegree = doc.doctorDegrees?.[0] || {};

  const verifiedDegree =
    doc?.doctorDegrees?.find((d) => d.registrationVerified) || {};
  // setPrimaryDegree(verifiedDegree);

  return (
    <>
      <style jsx>{`
        /* Same styles as before */
        .card {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
          margin-bottom: 24px;
        }
        .btn {
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }
        .btn-primary {
          background: #007bff;
          color: white;
        }
        .btn-success {
          background: #28a745;
          color: white;
        }
        .btn-back {
          background: #6c757d;
          color: white;
        }
        .btn-outline {
          background: transparent;
          color: #007bff;
          border: 2px solid #007bff;
        }
        .btn-danger {
          background: #dc3545;
          color: white;
        }
        .badge {
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
        }
        .badge-success {
          background: #d4edda;
          color: #155724;
        }
        .badge-warning {
          background: #fff3cd;
          color: #856404;
        }
        .badge-danger {
          background: #f8d7da;
          color: #721c24;
        }
        .profile-avatar {
          width: 130px;
          height: 130px;
          border-radius: 50%;
          object-fit: cover;
          border: 5px solid #007bff;
        }
        .form-control {
          width: 100%;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 8px;
          margin-top: 8px;
        }
        .degree-item {
          padding: 12px;
          background: #f8f9fa;
          border-radius: 8px;
          margin-bottom: 10px;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .read-only-input {
          background-color: #f8fafc; /* soft slate */
          border: 1px solid #e2e8f0;
          color: #0f172a;
          cursor: default;
        }

        .read-only-input:focus {
          outline: none;
          box-shadow: none;
          border-color: #e2e8f0;
        }
      `}</style>

      <div style={{ maxWidth: "1200px", margin: "20px auto", padding: "20px" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "30px",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "32px" }}>
              {isEditing ? "Edit Profile" : "Doctor Profile"}
            </h1>
            <p style={{ color: "#666" }}>
              Manage your professional information and documents
            </p>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {/* Back */}
            <button className="btn btn-back" onClick={handleGoBack}>
              <FaArrowLeft /> Back
            </button>

            {!isEditing ? (
              <>
                {/* Feedback */}
                <button
                  className="btn btn-primary"
                  onClick={() => setIsFeedbackModalOpen(true)}
                >
                  <FaCommentDots /> Give Feedback
                </button>

                {/* Edit Profile */}
                <button
                  className="btn btn-outline"
                  onClick={() => setIsEditing(true)}
                >
                  <FaEdit /> Edit Profile
                </button>

                {/* Backup */}
                <button
                  className="btn btn-success"
                  onClick={() => navigate("/backup")}
                >
                  <FaDatabase /> Go to Backup
                </button>
              </>
            ) : (
              <>
                {/* Cancel */}
                <button
                  className="btn btn-danger"
                  onClick={() => setIsEditing(false)}
                >
                  <FaTimes /> Cancel
                </button>

                {/* Save */}
                <button
                  className="btn btn-primary"
                  onClick={handleSaveProfile}
                  disabled={loading}
                >
                  <FaSave />
                  {loading ? " Saving..." : " Save Changes"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Profile Card */}
        <div
          className="card"
          style={{
            display: "flex",
            gap: "30px",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {isEditing ? (
            <label style={{ cursor: "pointer" }}>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ display: "none" }}
              />
              <img
                src={profilePhotoPreview || "https://via.placeholder.com/130"}
                alt="Preview"
                className="profile-avatar"
              />
              <p
                style={{
                  textAlign: "center",
                  color: "#007bff",
                  marginTop: "10px",
                }}
              >
                Change Photo
              </p>
            </label>
          ) : (
            <img
              src={doc.profilePhotoUrl || "https://via.placeholder.com/130"}
              alt="Doctor"
              className="profile-avatar"
            />
          )}

          <div style={{ flex: 1 }}>
            <h2 style={{ margin: "0 0 10px", fontSize: "28px" }}>
              Dr.{" "}
              {isEditing ? (
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="form-control"
                  style={{
                    fontSize: "28px",
                    fontWeight: "bold",
                    display: "inline-block",
                    width: "auto",
                  }}
                  readOnly={doc?.doctorDegrees?.[0]?.registrationVerified}
                />
              ) : (
                formData.name || doc.name
              )}
            </h2>

            {primaryDegree?.specialization && (
              <p
                style={{ fontSize: "18px", color: "#007bff", margin: "8px 0" }}
              >
                <strong>Specialization:</strong> {primaryDegree.specialization}
              </p>
            )}

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                marginTop: "12px",
              }}
            >
              <span className="badge badge-info">
                Reg: {verifiedDegree.registrationNumber || "N/A"}
              </span>
              {/* <span
                className={`badge ${
                  primaryDegree.verificationStatus === "completed"
                    ? "badge-success"
                    : "badge-warning"
                }`}
              >
                {primaryDegree.verificationStatus || "Pending"}
              </span> */}
              {doc.verifiedByApi && (
                <span className="badge badge-success">API Verified</span>
              )}
            </div>
          </div>
        </div>

        {/* Grid: Info + Subscription */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
            marginTop: "24px",
          }}
        >
          <div className="card">
            <h3
              style={{
                color: "#007bff",
                borderBottom: "2px solid #007bff",
                paddingBottom: "10px",
              }}
            >
              Basic Information
            </h3>
            {isEditing ? (
              <>
                <div style={{ marginBottom: "16px" }}>
                  <strong>Email:</strong>
                  <br />
                  <input
                    readOnly
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="form-control read-only-input"
                  />
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <strong>Phone:</strong>
                  <br />
                  <input
                    readOnly
                    type="number"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="form-control read-only-input"
                  />
                </div>
              </>
            ) : (
              <>
                <p>
                  <strong>Email:</strong> {doc.email}
                </p>
                <p>
                  <strong>Phone:</strong> {doc.phone || "Not provided"}
                </p>
                <p>
                  <strong>Account Status:</strong>{" "}
                  <span
                    className={`badge ${
                      doc.status === "active" ? "badge-success" : "badge-danger"
                    }`}
                  >
                    {doc.status}
                  </span>
                </p>
              </>
            )}
          </div>

          <div className="card">
            <h3
              style={{
                color: "#28a745",
                borderBottom: "2px solid #28a745",
                paddingBottom: "10px",
              }}
            >
              Subscription
            </h3>

            {doc.subscription ? (
              <>
                <p>
                  <strong>Plan:</strong>{" "}
                  <span
                    style={{
                      background: "#e6ffed",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      color: "#1e7e34",
                      fontWeight: 600,
                    }}
                  >
                    {doc.subscription.status?.toUpperCase()}
                  </span>
                </p>

                <p>
                  <strong>Valid Until:</strong>{" "}
                  {new Date(doc.subscription.endDate).toLocaleDateString()}
                </p>

                <p>
                  <strong>Auto Renew:</strong>{" "}
                  {doc.subscription.autoRenew ? "Yes" : "No"}
                </p>

                <p>
                  <strong>Days Left:</strong>{" "}
                  <span
                    style={{
                      background: "#fff3cd",
                      padding: "4px 10px",
                      borderRadius: "6px",
                      color: "#b68900",
                      fontWeight: 600,
                    }}
                  >
                    {doc.rewardSummary?.daysLeft ?? "N/A"}
                  </span>
                </p>
              </>
            ) : (
              <p style={{ color: "#999" }}>No active subscription</p>
            )}
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
            marginTop: "24px",
          }}
        >
          <div className="card">
            <h3
              style={{
                color: "#a72859ff",
                borderBottom: "2px solid #a7285dff",
                paddingBottom: "10px",
              }}
            >
              Aadhaar Details
            </h3>
            {doc.aadhaar ? (
              <>
                <p>
                  <strong>Verfied:</strong>
                  {doc?.aadhaar ? "Yes" : "No"}
                </p>
                {/* <p>
                  <strong>Verified At:</strong>{" "}
                  {doc?.aadhaar.verifiedAt
                    ? new Date(doc.aadhaar?.verifiedAt).toLocaleDateString()
                    : "Not Verified"}
                </p>
                <p>
                  <strong>Verification Mode:</strong>{" "}
                  {doc.aadhaar.verificationMode}
                </p> */}
                <p>
                  <strong>Aadhaar:</strong>{" "}
                  {doc?.aadhaar?.last4Digits
                    ? `XXXX-XXXX-${doc.aadhaar.last4Digits}`
                    : "N/A"}
                </p>
              </>
            ) : (
              <p style={{ color: "#999" }}>No active subscription</p>
            )}
          </div>
        </div>

        {/* Multiple Degrees List */}
{doc.doctorDegrees && doc.doctorDegrees.length > 0 && (
  <div
    className="card"
    style={{
      marginTop: "24px",
      borderRadius: "18px",
      padding: "26px",
      background: "white",
      boxShadow: "0 10px 35px rgba(0,0,0,0.08)",
    }}
  >
    <h3
      style={{
        color: "#9c0f5c",
        borderBottom: "2px solid #9c0f5c",
        paddingBottom: "10px",
        marginBottom: "18px",
        fontSize: "22px",
        fontWeight: 700,
      }}
    >
      Qualification Details
    </h3>

{doc.doctorDegrees.map((deg, index) => {
  const reg = deg.registryInfo || {};
  const isPrimary = index === 0;

  // Dynamic degree number label
  const degreeNumber = index + 1;
  const ordinalLabel =
    degreeNumber === 1
      ? "Primary Degree"
      : degreeNumber === 2
      ? "2nd Degree"
      : degreeNumber === 3
      ? "3rd Degree"
      : `${degreeNumber}th Degree`; // handles 4th, 5th, 11th, etc. correctly

  return (
    <div
      key={deg._id}
      style={{
        marginBottom: "24px", // slightly more breathing room between cards
        border: "1px solid #e0e0e0",
        padding: "20px",
        borderRadius: "12px",
        background: "#ffffff", // cleaner white instead of #fafafa
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      }}
    >
      {/* Degree number header */}
      <h4
        style={{
          margin: "0 0 16px 0",
          fontSize: "18px",
          fontWeight: 700,
          color: "#9c0f5c",
          borderBottom: "1px solid #f0d4e6",
          paddingBottom: "8px",
        }}
      >
        {ordinalLabel}
      </h4>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "14px 32px", // slightly tighter horizontal gap
        }}
      >
        <p>
          <FaUserGraduate color="#9c0f5c" />{" "}
          <strong>Degree:</strong> {deg.degree || "N/A"}
        </p>

        <p>
          <FaStethoscope color="#007bff" />{" "}
          <strong>Specialization:</strong> {deg.specialization || "N/A"}
        </p>

        {/* Always shown for all degrees */}
        <p>
          <FaIdBadge color="#ff9800" />{" "}
          <strong>Registration No:</strong> {deg.registrationNumber || "N/A"}
        </p>

        <p>
          <FaCalendarAlt color="#28a745" />{" "}
          <strong>Registration Year:</strong>{" "}
          {deg.registrationYear || reg.registration_year || "N/A"}
        </p>

        {/* Only primary (first) degree shows these */}
        {isPrimary && (
          <>
            <p>
              <FaHospitalSymbol color="#e91e63" />{" "}
              <strong>Medical Council:</strong>{" "}
              {reg.state_medical_council || "N/A"}
            </p>

            <p>
              <FaUniversity color="#673ab7" />{" "}
              <strong>University:</strong> {reg.university || "N/A"}
            </p>

            <p>
              <FaCalendarAlt color="#03a9f4" />{" "}
              <strong>Registration Date:</strong>{" "}
              {reg.registration_date
                ? new Date(reg.registration_date).toLocaleDateString()
                : "N/A"}
            </p>

            <p>
              {deg.verificationStatus === "completed" ? (
                <>
                  <FaCheckCircle color="#0a7d32" />{" "}
                  <strong>Verification:</strong>{" "}
                  <span
                    style={{
                      background: "#e6ffec",
                      padding: "5px 12px",
                      borderRadius: "6px",
                      color: "#0a7d32",
                      fontWeight: "bold",
                      fontSize: "0.9em",
                    }}
                  >
                    Verified
                  </span>
                </>
              ) : (
                <>
                  <FaClock color="#b35b00" />{" "}
                  <strong>Verification:</strong>{" "}
                  <span
                    style={{
                      background: "#fff4e6",
                      padding: "5px 12px",
                      borderRadius: "6px",
                      color: "#b35b00",
                      fontWeight: "bold",
                      fontSize: "0.9em",
                    }}
                  >
                    Pending
                  </span>
                </>
              )}
            </p>
          </>
        )}
      </div>

      {deg.degreeCertificateUrl?.length > 0 && (
        <div style={{ marginTop: "16px" }}>
          <FaFileAlt color="#007bff" />{" "}
          <strong>Certificate:</strong>{" "}
          <a
            href={deg.degreeCertificateUrl[0]}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "#0066cc",
              textDecoration: "underline",
              fontWeight: 600,
            }}
          >
            View Certificate
          </a>
        </div>
      )}
    </div>
  );
})}
  </div>
)}

        {/* Editable Documents */}
        {(isEditing ||
          Object.values(doc.doctorDocuments || {}).some(Boolean)) && (
          <div className="card" style={{ marginTop: "24px" }}>
            <h3
              style={{
                color: "#ff9800",
                borderBottom: "2px solid #ff9800",
                paddingBottom: "10px",
              }}
            >
              Documents {isEditing && "(Editable)"}
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "20px",
              }}
            >
              {/* Degree Certificates - Multiple */}
              <div>
                <strong>Degree Certificates:</strong>
                <br />
                {isEditing &&
                  documentPreviews.degreeCertificate.length === 0 && (
                    <input
                      type="file"
                      multiple
                      accept="image/*,application/pdf"
                      onChange={(e) =>
                        handleDocumentChange(e, "degreeCertificate", true)
                      }
                    />
                  )}

                <div style={{ marginTop: "10px" }}>
                  {documentPreviews.degreeCertificate.length > 0 ? (
                    documentPreviews.degreeCertificate.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: "block",
                          color: "#007bff",
                          margin: "5px 0",
                        }}
                      >
                        View Degree {i + 1} (Open)
                      </a>
                    ))
                  ) : (
                    <em style={{ color: "#aaa" }}>
                      No degree certificates uploaded
                    </em>
                  )}
                </div>
              </div>

              {/* Other Documents */}
              {[
                "provisionalCertificate",
                "registrationProof",
                "internshipCertificate",
                "aadhaar",
                "clinicCard",
              ].map((key) => {
                const label = {
                  provisionalCertificate: "Provisional Certificate",
                  registrationProof: "Registration Proof",
                  internshipCertificate: "Internship Certificate",
                  aadhaar: "Aadhaar Card",
                  clinicCard: "Clinic Establishment Certificate",
                }[key];

                return (
                  <div key={key}>
                    <strong>{label}:</strong>
                    <br />
                    {isEditing && (
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => handleDocumentChange(e, key)}
                        style={{ margin: "10px 0" }}
                      />
                    )}
                    <div style={{ marginTop: "10px" }}>
                      {documentPreviews[key] ? (
                        <a
                          href={documentPreviews[key]}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#007bff" }}
                        >
                          {documentPreviews[key].startsWith("blob:")
                            ? "New File"
                            : "View Document"}{" "}
                          (Open)
                        </a>
                      ) : doc.doctorDocuments?.[key + "Url"] ? (
                        <a
                          href={doc.doctorDocuments[key + "Url"]}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#007bff" }}
                        >
                          View Document (Open)
                        </a>
                      ) : (
                        <em style={{ color: "#aaa" }}>Not uploaded</em>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {isFeedbackModalOpen && (
              <div style={overlayStyle}>
                <div style={modalStyle}>
                  <div style={headerStyle}>
                    <h3 style={{ margin: 0 }}>Feedback</h3>
                    <button
                      onClick={() => setIsFeedbackModalOpen(false)}
                      style={closeBtn}
                    >
                      ×
                    </button>
                  </div>

                  <p style={subText}>How was your experience?</p>

                  <div style={starRow}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        onClick={() =>
                          setFeedbackForm((prev) => ({ ...prev, rating: star }))
                        }
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        style={{
                          ...starStyle,
                          color:
                            (hoverRating || feedbackForm.rating) >= star
                              ? "#F7B500"
                              : "#E1E1E1",
                        }}
                      >
                        ★
                      </span>
                    ))}
                  </div>

                  <textarea
                    name="comment"
                    value={feedbackForm.comment}
                    onChange={handleFeedbackChange}
                    placeholder="Tell us what you liked or what could be improved..."
                    style={textareaStyle}
                  />

                  <div style={footerStyle}>
                    <button
                      onClick={() => setIsFeedbackModalOpen(false)}
                      style={cancelBtn}
                    >
                      Cancel
                    </button>
                    <button onClick={handleFeedbackSubmit} style={submitBtn}>
                      Submit Feedback
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {message && (
          <div
            style={{
              padding: "16px",
              background: "#d4edda",
              borderRadius: "8px",
              marginTop: "20px",
              color: "#155724",
            }}
          >
            {message}
          </div>
        )}
      </div>
    </>
  );
}

import React, { useEffect, useRef, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import AppointmentForm from "./AppointmentForm";
//Connected
import {
  fetchPatients,
  uploadReport,
  updatePatient,
  fetchFollowups,
  searchPatientByQuery,
} from "../../redux/Slices/receptionSlice";

import DialogModal from "../../components/DialogModal.jsx";
import { toast } from "react-toastify";

import StateCitySelect from "../../components/StateCitySelect";

// ------------------- DIALOG STATE & HANDLERS ------------------- //

const PatientManagement = ({
  setShowPatientForm,
  clinicIdProp,
  setActiveTab,
  setNewBill,
  reloadPatients,
  patientsLoading,
}) => {
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);
  const [patientNotFound, setPatientNotFound] = useState(false);

  const [dialog, setDialog] = useState({
    isOpen: false,
    title: "",
    message: "",
    type: "info", // success | error | warning | info
  });
  const [searchText, setSearchText] = useState("");
  // const [pdfViewerUrl, setPdfViewerUrl] = useState(null);

  const showDialog = (title, message, type = "success") => {
    setDialog({ isOpen: true, title, message, type });
  };

  const closeDialog = () => {
    setDialog((prev) => ({ ...prev, isOpen: false }));
  };

  const [nameError, setNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const [activeView, setActiveView] = useState("ALL");
  const [showFollowupModal, setShowFollowupModal] = useState(false);

  const {
    todayFollowups,
    followupsLoading,
    error: patientsError,
  } = useSelector((state) => state.reception);

  /* ------------------- Clinic ID ------------------- */
  const resolved =
    clinicIdProp ||
    localStorage.getItem("clinicId") ||
    localStorage.getItem("selectedClinicId") ||
    auth?.clinic?.id ||
    auth?.user?.clinicId ||
    auth?.user?.clinic?.id ||
    (Array.isArray(auth?.user?.clinics) && auth.user.clinics[0]?.id) ||
    "";
  const derivedClinicId = resolved ? String(resolved).trim() : "";

  /* ------------------- Redux State ------------------- */
  const {
    patients = [],
    searchedPatient,
    searchLoading,
    searchError,
    loading: updateLoading,
  } = useSelector((state) => state.reception);
  console.log("searchedPatient", searchedPatient);

  const patient = Array.isArray(searchedPatient) ? searchedPatient[0] : null;

  /* ------------------- Local State ------------------- */
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const fileInputRef = useRef(null);
  const [selectedPatientForUpload, setSelectedPatientForUpload] =
    useState(null);
  const [uploadingId, setUploadingId] = useState(null);
  const [searchUhid, setSearchUhid] = useState("");
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Edit modal
  const [editModal, setEditModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    address1: "", // backend: address
    address2: "",
    state: "",
    city: "",
    gender: "",
    fatherName: "",
    dob: "",
    age: "",
    ageUnit: "",
  });

  /* ------------------- Effects ------------------- */
  useEffect(() => {
    if (derivedClinicId) dispatch(fetchPatients(derivedClinicId));
  }, [derivedClinicId, dispatch, reloadPatients]);

  const handleFollowUpPatients = () => {
    setActiveView("FOLLOWUPS");
    setShowFollowupModal(true);
    dispatch(fetchFollowups({ filter: "daily" }));
  };

  /* ------------------- UHID Suggestions ------------------- */
  // const uhidSuggestions = useMemo(() => {
  //   // if (!searchUhid.trim()) return [];
  //   if (!searchText.trim()) return [];

  //   const q = searchUhid.trim().toLowerCase();
  //   return patients
  //     .filter((p) => p.uhid?.toLowerCase().includes(q))
  //     .slice(0, 6)
  //     .map((p) => ({ uhid: p.uhid, name: p.name, _id: p._id }));
  // }, [searchUhid, patients]);

  const suggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];

    return patients
      .filter((p) => {
        return (
          p.uhid?.toLowerCase().includes(q) || p.name?.toLowerCase().includes(q)
        );
      })
      .slice(0, 6); // limit suggestions
  }, [searchText, patients]);

  /* ------------------- Handlers ------------------- */
  const handleEdit = (patient) => {
    const formattedDob = patient?.dob
      ? new Date(patient.dob).toISOString().split("T")[0]
      : "";

    let age = "";
    let ageUnit = "";

    if (formattedDob) {
      const calculated = calculateAge(formattedDob);
      age = calculated.value;
      ageUnit = calculated.unit;
    }

    setEditingPatient(patient);
    const [firstName = "", ...rest] = (patient.name || "").split(" ");
    const lastName = rest.join(" ");

    setEditForm({
      firstName,
      lastName,
      phone: patient.phone || patient.mobile || "",
      address1: patient.address?.address || "",
      address2: patient.address?.village || "",
      state: patient.address?.state || "",
      city: patient.address?.city || "",
      gender: patient.gender || "",
      fatherName: patient.fatherName || "",
      dob: formattedDob,
      age,
      ageUnit,
    });

    setEditModal(true);
  };

  const calculateAge = (dob) => {
    if (!dob) return { value: null, unit: "" };

    const birth = new Date(dob);
    const today = new Date();

    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();

    if (days < 0) {
      months--;
      days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years === 0 && months === 0) {
      return { value: days, unit: "days" };
    }

    if (years === 0) {
      return { value: months, unit: "months" };
    }

    return { value: years, unit: "years" };
  };

  const handleSaveEdit = async () => {
    if (!editForm.firstName.trim()) {
      return showDialog("Warning", "First name is required", "warning");
    }
    const fullName =
      `${editForm.firstName.trim()} ${editForm.lastName.trim()}`.trim();
    try {
      await dispatch(
        updatePatient({
          uhid: editingPatient.uhid,
          clinicId: derivedClinicId,
          updateData: {
            firstName: editForm.firstName.trim(),
            lastName: editForm.lastName.trim(),
            name: fullName, // backward compatibility
            phone: editForm.phone.trim(),

            address: editForm.address1,
            village: editForm.address2,
            city: editForm.city,
            state: editForm.state,

            gender: editForm.gender,
            fatherName: editForm.fatherName,
            dob: editForm.dob,
            age: editForm.age,
          },
        }),
      ).unwrap();

      toast.success("Patient updated successfully!");
      setEditModal(false);
      dispatch(fetchPatients(derivedClinicId));
    } catch (err) {
      toast.error("Error", err.message || "Update failed", "error");
    }
  };

  const handleBookAppointment = (patient) => {
    setSelectedPatient(patient);
    setShowAppointmentForm(true);
  };

  const handleNewBill = (patient) => {
    // 1. Fill the bill form (the same state you already use in ReceptionPage)
    setNewBill((prev) => ({
      ...prev,
      patientId: patient._id,
      patientName: patient.name,
      consultationFee: "", // keep empty – user will fill
      service: "",
      customService: "",
      serviceAmount: "",
      discount: "0",
    }));

    // 2. Switch to the New-Bill tab
    setActiveTab("billing");
  };

  const handleUploadClick = (patient) => {
    setSelectedPatientForUpload(patient);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    const patient = selectedPatientForUpload;
    if (!patient || !file) return;

    try {
      setUploadingId(patient._id);
      await dispatch(uploadReport({ patientId: patient._id, file })).unwrap();
      toast.success("Report uploaded successfully!");
      dispatch(fetchPatients(derivedClinicId));
    } catch (err) {
      showDialog("Upload failed: " + (err.message || err));
    } finally {
      setUploadingId(null);
      setSelectedPatientForUpload(null);
      e.target.value = null;
    }
  };

  const handleViewReports = (reports) => {
    if (!reports?.length) {
      toast.info("No reports found.");
      return;
    }

    const report = reports[0];
    let url = report.url;

    // If it's a PDF and uploaded as 'raw'
    if (report.fileType === "application/pdf" || url.includes("/raw/")) {
      // Correct way: Use /raw/upload/ + fl_attachment
      if (!url.includes("/raw/")) {
        url = url.replace("/image/upload/", "/raw/upload/");
      }
      const downloadUrl = url.replace("/upload/", "/upload/fl_attachment/");
      forceDownload(downloadUrl);
    } else {
      // For images
      window.open(url, "_blank");
    }
  };

  const forceDownload = (url) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `report_${Date.now()}.pdf`;
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const handleRefresh = () => {
    if (derivedClinicId) dispatch(fetchPatients(derivedClinicId));
  };
  // const handleSearch = () => {
  //   const query = searchText.trim();
  //   if (!query) return;

  //   dispatch(
  //     searchPatientByQuery({
  //       clinicId: derivedClinicId,
  //       name: query,
  //       uhid: "",
  //     }),
  //   )
  //     .unwrap()
  //     .then(() => setIsSearchActive(true))
  //     .catch(() => setIsSearchActive(true));

  //   setShowSuggestions(false);
  // };

  const handleSearch = async () => {
    const query = searchText.trim();
    if (!query) return;

    try {
      const response = await dispatch(
        searchPatientByQuery({
          clinicId: derivedClinicId,
          name: query,
          uhid: "",
        }),
      ).unwrap();

      setPatientNotFound(false);
      setIsSearchActive(true);
    } catch (error) {
      // ✅ If API says patient not found
      if (error?.error === "patient not found") {
        setPatientNotFound(true);
      } else {
        console.error(error); // real error
      }

      setIsSearchActive(true);
    }

    setShowSuggestions(false);
  };

  const handleClearSearch = () => {
    // setSearchUhid("");
    setSearchText("");

    setIsSearchActive(false);
    setShowSuggestions(false);
  };

  // const selectSuggestion = (suggestion) => {
  //   setSearchUhid(suggestion.uhid);
  //   setShowSuggestions(false);
  //   dispatch(
  //     // searchPatientByUHID({ uhid: suggestion.uhid, clinicId: derivedClinicId }),
  //   )
  //     .unwrap()
  //     .then(() => setIsSearchActive(true));
  // };

  const displayedPatients = useMemo(() => {
    if (isSearchActive) {
      if (Array.isArray(searchedPatient)) {
        return searchedPatient; // correct: array of patients
      }
      if (searchedPatient) {
        return [searchedPatient]; // if single object
      }
    }

    return patients || [];
  }, [isSearchActive, searchedPatient, patients]);

  const formatAddress = (addr) => {
    if (!addr || typeof addr !== "object") return "-";

    return [addr.address, addr.village, addr.city, addr.state]
      .filter(Boolean)
      .join(", ");
  };

  const normalizePaymentStatus = (status) => {
    if (!status || status === "N/A") return "unpaid";
    return status.toLowerCase();
  };

  /* ------------------- JSX ------------------- */
  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Patient Management</h2>

      {/* ---------- SEARCH ---------- */}
      {/* <div style={styles.searchContainer}>
        <div style={styles.searchWrapper}>
          <input
            type="text"
            placeholder="Search by UHID (e.g. AS-2025-0001)"
            value={searchUhid}
            onChange={(e) => {
              setSearchUhid(e.target.value);
              setShowSuggestions(true);
              setIsSearchActive(false);
            }}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
            onFocus={() => searchUhid && setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            style={styles.searchInput}
          />
          <button
            onClick={handleSearch}
            disabled={searchLoading}
            style={{
              ...styles.searchBtn,
              background: searchLoading ? "#6c757d" : "#186476",
            }}
          >
            {searchLoading ? "Searching..." : "Search"}
          </button>
          {isSearchActive && (
            <button onClick={handleClearSearch} style={styles.clearBtn}>
              Clear
            </button>
          )}
        </div>

        {showSuggestions && uhidSuggestions.length > 0 && (
          <div style={styles.suggestions}>
            {uhidSuggestions.map((s) => (
              <div
                key={s._id}
                style={styles.suggestionItem}
                onMouseDown={() => selectSuggestion(s)}
              >
                <strong>{s.uhid}</strong> — {s.name}
              </div>
            ))}
          </div>
        )}
      </div> */}
      <div style={styles.searchContainer}>
        <div style={styles.searchWrapper}>
          {/* Single Search Input */}
          <input
            type="text"
            placeholder="Search by UHID or Name"
            value={searchText}
            onChange={(e) => {
              const value = e.target.value;
              setSearchText(value);

              if (value.trim().length >= 2) {
                setShowSuggestions(true);
              } else {
                setShowSuggestions(false);
              }

              setIsSearchActive(false);
            }}
            style={styles.searchInput}
          />

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={searchLoading}
            style={{
              ...styles.searchBtn,
              background: searchLoading ? "#6c757d" : "#186476",
            }}
          >
            {searchLoading ? "Searching..." : "Search"}
          </button>

          {/* Clear Search */}
          {isSearchActive && (
            <button onClick={handleClearSearch} style={styles.clearBtn}>
              Clear
            </button>
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && (
          <div style={styles.suggestions}>
            {suggestions.length > 0 ? (
              suggestions.map((p) => (
                <div
                  key={p._id}
                  style={styles.suggestionItem}
                  onMouseDown={() => {
                    setSearchText(p.uhid);
                    setShowSuggestions(false);

                    dispatch(
                      searchPatientByQuery({
                        clinicId: derivedClinicId,
                        uhid: p.uhid,
                        name: "",
                      }),
                    )
                      .unwrap()
                      .then(() => setIsSearchActive(true));
                  }}
                >
                  <strong>{p.uhid}</strong> — {p.name}
                </div>
              ))
            ) : (
              <div style={styles.noResult}>Patient Not Found</div>
            )}
          </div>
        )}
      </div>

      {/*Dialoag Box*/}
      <DialogModal
        isOpen={dialog.isOpen}
        title={dialog.title}
        message={dialog.message}
        type={dialog.type}
        onClose={closeDialog}
      />

      {isSearchActive && patientNotFound && (
        <div style={styles.searchNotFound}>Patient not found</div>
      )}

      {isSearchActive && patient && (
        <div style={styles.searchSuccess}>
          Showing results for: <strong>{patient?.name}</strong>
        </div>
      )}

      {/* ---------- ACTION BAR ---------- */}
      <div style={styles.actionBar}>
        <button style={styles.addBtn} onClick={() => setShowPatientForm(true)}>
          + Add New Patient
        </button>

        <button
          style={{
            ...styles.followUpBtn,
            opacity: followupsLoading ? 0.7 : 1,
          }}
          onClick={handleFollowUpPatients}
          disabled={followupsLoading}
        >
          Follow Up Patient
        </button>

        {(patientsLoading || followupsLoading) && (
          <span style={styles.loading}>Loading...</span>
        )}

        {/* {patientsError && <span style={styles.error}>{patientsError}</span>} */}
      </div>

      {/* ---------- HIDDEN FILE INPUT ---------- */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,application/pdf"
        style={{ display: "none" }}
        onChange={handleFileChange}
      />

      {/* ---------- TABLE ---------- */}
      <div style={styles.tableScrollContainer}>
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>S.No</th>
                <th style={styles.th}>UHID</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Age</th>
                <th style={styles.th}>Age Unit</th>
                <th style={styles.th}>Gender</th>
                <th style={styles.th}>Father Name</th>

                <th style={styles.th}>Phone</th>
                <th style={styles.th}>Address</th>
                <th style={styles.th}>Visit Type</th>
                {/* <th style={styles.th}>Status</th> */}
                {/* <th style={styles.th}>Medical History</th> */}
                {/* <th style={styles.th}>Last Prescription</th> */}
                <th style={styles.th}>Facilities Used</th>
                <th style={styles.th}>Reports</th>
                <th style={styles.th}>Payment Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(displayedPatients?.length ?? 0) === 0 && !patientsLoading ? (
                <tr>
                  <td
                    colSpan="13"
                    style={{ ...styles.td, textAlign: "center", color: "#666" }}
                  >
                    {isSearchActive
                      ? "No patient found"
                      : "No patients in clinic"}
                  </td>
                </tr>
              ) : (
                displayedPatients.map((p, index) => (
                  <tr
                    key={p._id}
                    style={isSearchActive ? { background: "#e3f2fd" } : {}}
                  >
                    <td style={styles.td}>{index + 1}</td>
                    <td style={styles.td}>{p.uhid || "-"}</td>
                    <td style={styles.td}>{p.name}</td>
                    <td style={styles.td}>{p.age}</td>
                    <td style={styles.td}>{p.ageUnit}</td>
                    <td style={styles.td}>{p.gender}</td>
                    <td style={styles.td}>{p.fatherName || "-"}</td>

                    <td style={styles.td}>{p.phone || p.mobile || "-"}</td>
                    <td style={styles.td}>{formatAddress(p.address)}</td>
                    <td style={styles.td}>{p.visitType || "-"}</td>
                    {/* <td style={styles.td}>{p.status || "N/A"}</td> */}
                    {/* <td style={styles.td}>{p.medicalHistory || "-"}</td> */}
                    {/* <td style={styles.td}>
                      {p.lastPrescription ? (
                        <div
                          style={{
                            maxWidth: 160,
                            fontSize: 12,
                            lineHeight: 1.3,
                          }}
                        >
                          {p.lastPrescription}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td> */}
                    <td style={styles.td}>
                      {Array.isArray(p.facilitiesUsed) &&
                      p.facilitiesUsed.length > 0
                        ? p.facilitiesUsed.map((f) => f.name).join(", ")
                        : "-"}
                    </td>
                    <td style={styles.td}>
                      {Array.isArray(p.reports) && p.reports.length > 0 ? (
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                          }}
                        >
                          {p.reports.slice(0, 4).map((report, index) => (
                            <button
                              key={report._id}
                              style={styles.viewBtn}
                              onClick={() => window.open(report.url, "_blank")}
                            >
                              Report {index + 1}
                            </button>
                          ))}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td style={styles.td}>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "12px",
                          fontSize: "12px",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          background:
                            normalizePaymentStatus(p.paymentStatus) === "paid"
                              ? "#E8F5E9"
                              : "#FDECEA",
                          color:
                            normalizePaymentStatus(p.paymentStatus) === "paid"
                              ? "#2E7D32"
                              : "#C62828",
                        }}
                      >
                        {normalizePaymentStatus(p.paymentStatus)}
                      </span>
                    </td>

                    <td style={styles.td}>
                      <div style={styles.actionGroup}>
                        <button
                          style={styles.editBtn}
                          onClick={() => handleEdit(p)}
                        >
                          Edit
                        </button>
                        <button
                          style={styles.bookBtn}
                          onClick={() => handleBookAppointment(p)}
                        >
                          Book
                        </button>
                        <button
                          style={styles.billBtn}
                          onClick={() => handleNewBill(p)}
                        >
                          Bill
                        </button>
                        {/* <button
                          style={{
                            ...styles.uploadBtn,
                            background:
                              uploadingId === p._id ? "#6c757d" : "#20c997",
                          }}
                          onClick={() => handleUploadClick(p)}
                          disabled={uploadingId === p._id}
                        >
                          {uploadingId === p._id ? "Uploading..." : "Upload"}
                        </button> */}
                        {Array.isArray(p.reports) && p.reports.length < 4 && (
                          <button
                            style={{
                              ...styles.uploadBtn,
                              background:
                                uploadingId === p._id ? "#6c757d" : "#20c997",
                            }}
                            onClick={() => handleUploadClick(p)}
                            disabled={uploadingId === p._id}
                          >
                            {uploadingId === p._id ? "Uploading..." : "Upload"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---------- APPOINTMENT FORM ---------- */}
      {showAppointmentForm && (
        <AppointmentForm
          initialPatient={selectedPatient}
          onClose={() => {
            setShowAppointmentForm(false);
            setSelectedPatient(null);
          }}
          defaultClinicId={derivedClinicId}
          onSuccess={() => dispatch(fetchPatients(derivedClinicId))}
          showDialog={showDialog}
        />
      )}

      {showFollowupModal && (
        <div
          style={styles.modalOverlay}
          onClick={() => setShowFollowupModal(false)}
        >
          <div
            style={{ ...styles.modal, maxWidth: 900 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={styles.modalTitle}>Today Follow-up Patients</h3>

            {/* Loading */}
            {followupsLoading && (
              <p style={{ textAlign: "center", color: "#186476" }}>
                Loading follow-ups...
              </p>
            )}

            {/* Empty state */}
            {!followupsLoading && todayFollowups.length === 0 && (
              <p style={{ textAlign: "center", color: "#666" }}>
                No follow-up patients found
              </p>
            )}

            {/* Table */}
            {!followupsLoading && todayFollowups.length > 0 && (
              <div style={styles.tableScrollContainer}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      <th style={styles.th}>UHID</th>
                      <th style={styles.th}>Name</th>
                      <th style={styles.th}>Age</th>
                      <th style={styles.th}>Gender</th>
                      <th style={styles.th}>Phone</th>
                      <th style={styles.th}>Visit Type</th>
                      {/* <th style={styles.th}>Status</th> */}
                    </tr>
                  </thead>
                  <tbody>
                    {todayFollowups.map((p) => (
                      <tr key={p._id}>
                        <td style={styles.td}>{p.uhid || "-"}</td>
                        <td style={styles.td}>{p.name}</td>
                        <td style={styles.td}>{p.age}</td>
                        <td style={styles.td}>{p.gender}</td>
                        <td style={styles.td}>{p.phone || p.mobile || "-"}</td>
                        <td style={styles.td}>{p.visitType || "Follow-up"}</td>
                        {/* <td style={styles.td}>{p.status || "-"}</td> */}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer */}
            <div style={{ marginTop: 16, textAlign: "right" }}>
              <button
                onClick={() => setShowFollowupModal(false)}
                style={{ ...styles.modalBtn, background: "#dc3545" }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- EDIT MODAL (FULLY RESPONSIVE) ---------- */}
      {editModal && editingPatient && (
        <div style={styles.modalOverlay} onClick={() => setEditModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Edit Patient</h3>

            <div style={styles.modalBody}>
              <p style={styles.uhidLabel}>
                <strong>UHID:</strong> {editingPatient.uhid}
              </p>

              {/* ---- RESPONSIVE GRID ---- */}
              <div style={styles.formGrid}>
                {/* Name */}
                <div style={styles.formField}>
                  {/* First Name */}
                  <div style={styles.formField}>
                    <label style={styles.label}>First Name *</label>
                    <input
                      type="text"
                      value={editForm.firstName}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^[A-Za-z ]*$/.test(value)) {
                          setEditForm({ ...editForm, firstName: value });
                          setNameError("");
                        } else {
                          setNameError("Only letters allowed");
                        }
                      }}
                      style={styles.modalInput}
                      placeholder="Enter first name"
                    />
                  </div>
                  {/* Gender */}
                  <div style={styles.formField}>
                    <label style={styles.label}>Gender</label>
                    <select
                      value={editForm.gender}
                      onChange={(e) =>
                        setEditForm({ ...editForm, gender: e.target.value })
                      }
                      style={styles.modalInput}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {nameError && (
                    <p style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                      {nameError}
                    </p>
                  )}

                  {nameError && (
                    <p style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                      {nameError}
                    </p>
                  )}
                </div>

                {/* Last Name */}
                <div style={styles.formField}>
                  <label style={styles.label}>Last Name</label>
                  <input
                    type="text"
                    value={editForm.lastName}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^[A-Za-z ]*$/.test(value)) {
                        setEditForm({ ...editForm, lastName: value });
                        setNameError("");
                      } else {
                        setNameError("Only letters allowed");
                      }
                    }}
                    style={styles.modalInput}
                    placeholder="Enter last name"
                  />
                </div>

                {/* Age */}
                {/* <div style={styles.formField}>
                  <label style={styles.label}>Age</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.age}
                    onChange={(e) =>
                      setEditForm({ ...editForm, age: e.target.value })
                    }
                    style={styles.modalInput}
                    placeholder="Enter age"
                  />
                </div> */}
                <div style={styles.formField}>
                  <label style={styles.label}>Father Name</label>
                  <input
                    type="text"
                    value={editForm.fatherName}
                    onChange={(e) =>
                      setEditForm({ ...editForm, fatherName: e.target.value })
                    }
                    style={styles.modalInput}
                    placeholder="Enter father name"
                  />
                </div>

                {/* Phone */}
                <div style={styles.formField}>
                  <label style={styles.label}>Phone</label>
                  <input
                    type="text"
                    value={editForm.phone}
                    onChange={(e) => {
                      let value = e.target.value;

                      // Allow only digits
                      if (!/^[0-9]*$/.test(value)) {
                        setPhoneError("Only numbers allowed");
                        return;
                      }

                      // Limit to max 10 digits
                      if (value.length > 10) {
                        value = value.slice(0, 10); // trim extra digits
                      }

                      setEditForm({ ...editForm, phone: value });

                      // Live validation
                      if (value.length === 0) {
                        setPhoneError("");
                      } else if (value.length < 10) {
                        setPhoneError("Phone number must be exactly 10 digits");
                      } else {
                        setPhoneError(""); // valid
                      }
                    }}
                    style={styles.modalInput}
                    placeholder="Enter phone number"
                  />

                  {phoneError && (
                    <p style={{ color: "red", fontSize: 12, marginTop: 4 }}>
                      {phoneError}
                    </p>
                  )}
                </div>

                {/* Address */}
                <div style={styles.formField}>
                  <label style={styles.label}>Date Of Birth</label>
                  <input
                    type="date"
                    value={editForm.dob}
                    onChange={(e) => {
                      const dob = e.target.value;
                      const { value, unit } = calculateAge(dob);

                      setEditForm({
                        ...editForm,
                        dob,
                        age: value,
                        ageUnit: unit,
                      });
                    }}
                    style={styles.modalInput}
                  />
                </div>
                <div style={styles.formField}>
                  <label style={styles.label}>Age (Auto Calculated)</label>
                  <input
                    type="text"
                    value={
                      editForm.age ? `${editForm.age} ${editForm.ageUnit}` : ""
                    }
                    readOnly
                    style={{
                      ...styles.modalInput,
                      background: "#f1f3f5",
                      cursor: "not-allowed",
                    }}
                    placeholder="Auto calculated from DOB"
                  />
                </div>

                {/* Address 1 */}
                <div style={styles.formField}>
                  <label style={styles.label}>Address 1</label>
                  <input
                    type="text"
                    value={editForm.address1}
                    onChange={(e) =>
                      setEditForm({ ...editForm, address1: e.target.value })
                    }
                    style={styles.modalInput}
                    placeholder="House / Street / Locality"
                  />
                </div>

                {/* Address 2 */}
                <div style={styles.formField}>
                  <label style={styles.label}>Address 2</label>
                  <input
                    type="text"
                    value={editForm.address2}
                    onChange={(e) =>
                      setEditForm({ ...editForm, address2: e.target.value })
                    }
                    style={styles.modalInput}
                    placeholder="Village / Area"
                  />
                </div>

                {/* City */}
                <StateCitySelect
                  countryCode="IN"
                  stateValue={editForm.state}
                  cityValue={editForm.city}
                  onStateChange={(stateCode) =>
                    setEditForm({
                      ...editForm,
                      state: stateCode,
                      city: "", // 🔥 reset city when state changes
                    })
                  }
                  onCityChange={(cityName) =>
                    setEditForm({ ...editForm, city: cityName })
                  }
                />

                {/* State */}

                {/* Category */}
                {/* <div style={styles.formField}>
                  <label style={styles.label}>Category</label>
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm({ ...editForm, category: e.target.value })
                    }
                    style={styles.modalInput}
                  >
                    <option value="">Select category</option>
                    <option value="general">General</option>
                    <option value="emeregency">Emeregency</option>
                    <option value="staff">Staff</option>
                  </select>
                </div> */}
              </div>
            </div>
            {/* <div style={styles.formField}>
              <label style={styles.label}>Visit Type</label>
              <select
                value={editForm.visitType}
                onChange={(e) =>
                  setEditForm({ ...editForm, visitType: e.target.value })
                }
                style={styles.modalInput}
              >
                <option value="">Select type</option>
                <option value="new">New Visit</option>
                <option value="followup">Follow Up</option>
                <option value="review">Review</option>
              </select>
            </div> */}

            <div style={styles.modalFooter}>
              <button
                onClick={handleSaveEdit}
                disabled={updateLoading}
                style={{
                  ...styles.modalBtn,
                  background: updateLoading ? "#6c757d" : "#186476",
                }}
              >
                {updateLoading ? "Saving..." : "Save"}
              </button>
              <button
                onClick={() => setEditModal(false)}
                style={{ ...styles.modalBtn, background: "#dc3545" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const commonActionBtn = {
  height: "44px",
  minWidth: "200px", // 👈 SAME width
  padding: "0 20px",
  borderRadius: "8px",
  fontSize: "14px",
  fontWeight: "600",
  border: "none",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};
/* ==================== STYLES ==================== */
const styles = {
  noResult: {
    padding: "12px 16px",
    color: "#6b7280",
    fontSize: "14px",
  },
  addBtn: {
    ...commonActionBtn,
    backgroundColor: "#16a34a",
    color: "#fff",
  },
  followUpBtn: {
    ...commonActionBtn,
    backgroundColor: "#f59e0b",
    color: "#fff",
  },
  card: {
    background: "#fff",
    padding: 24,
    borderRadius: 16,
    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
    marginBottom: 24,
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  title: {
    color: "#1e293b",
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
    textAlign: "center",
    letterSpacing: "-0.5px",
  },

  /* ---- SEARCH ---- */
  searchContainer: { position: "relative", marginBottom: 20 },
  searchWrapper: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    alignItems: "center",
  },
  searchInput: {
    flex: 1,
    minWidth: 240,
    padding: "12px 16px",
    borderRadius: 10,
    border: "2px solid #e2e8f0",
    fontSize: 15,
    transition: "all 0.2s",
    outline: "none",
  },
  searchBtn: {
    padding: "12px 24px",
    background: "#186476",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
    fontSize: 15,
    transition: "background 0.2s",
  },
  clearBtn: {
    padding: "12px 18px",
    background: "#dc3545",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
    fontSize: 15,
  },
  suggestions: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    background: "#fff",
    border: "1px solid #cbd5e1",
    borderRadius: 10,
    maxHeight: 220,
    overflowY: "auto",
    zIndex: 10,
    boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
    marginTop: 6,
  },
  suggestionItem: {
    padding: "12px 16px",
    borderBottom: "1px solid #f1f5f9",
    cursor: "pointer",
    fontSize: 14,
    transition: "background 0.2s",
  },

  searchError: {
    color: "#dc2626",
    background: "#fee2e2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 14,
  },
  searchNotFound: {
    color: "#92400e",
    background: "#fffbeb",
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 14,
  },
  searchSuccess: {
    color: "#186476",
    background: "#d1fae5",
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 14,
  },

  /* ---- ACTION BAR ---- */
  actionBar: {
    display: "flex",
    gap: 12,
    alignItems: "center",
    marginBottom: 20,
    flexWrap: "wrap",
  },
  refreshBtn: {
    background: "#3b82f6",
    color: "#fff",
    padding: "12px 20px",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
    fontSize: 15,
  },
  loading: { color: "#186476", fontStyle: "italic", fontSize: 14 },
  error: { color: "#dc2626", fontWeight: "500", fontSize: 14 },

  /* ---- TABLE ---- */
  tableContainer: {
    overflowX: "auto",
    borderRadius: 12,
    boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    padding: "14px 10px",
    textAlign: "left",
    fontWeight: "600",
    color: "#334155",
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  td: {
    border: "1px solid #e2e8f0",
    padding: "10px",
    verticalAlign: "top",
    fontSize: 14,
  },
  actionGroup: { display: "flex", gap: 6, flexWrap: "wrap" },

  /* ---- BUTTONS ---- */
  editBtn: {
    background: "#3b82f6",
    color: "#fff",
    padding: "6px 10px",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: "600",
    minWidth: 48,
  },
  bookBtn: {
    background: "#06b6d4",
    color: "#fff",
    padding: "6px 10px",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: "600",
    minWidth: 48,
  },
  billBtn: {
    background: "#fbbf24",
    color: "#1f2937",
    padding: "6px 10px",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: "600",
    minWidth: 48,
  },
  uploadBtn: {
    background: "#10b981",
    color: "#fff",
    padding: "6px 10px",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: "600",
    minWidth: 48,
  },
  viewBtn: {
    background: "#7c3aed",
    color: "#fff",
    padding: "5px 10px",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: "600",
  },

  /* ---- MODAL (FULLY RESPONSIVE) ---- */
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
    backdropFilter: "blur(4px)",
  },
  modal: {
    background: "#fff",
    borderRadius: 16,
    width: "90%",
    maxWidth: 480,
    margin: "0 16px",
    boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
    animation: "fadeIn 0.3s ease-out",
    // responsive padding
    padding: "28px 24px",
    "@media (max-width: 480px)": { padding: "20px 16px" },
  },
  modalTitle: {
    margin: "0 0 18px",
    fontSize: 22,
    fontWeight: "700",
    color: "#1e293b",
    "@media (max-width: 480px)": { fontSize: 19 },
  },
  uhidLabel: { margin: "0 0 16px", fontSize: 15, color: "#475569" },
  modalBody: { marginBottom: 24 },

  // RESPONSIVE GRID
  formGrid: {
    display: "grid",
    gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    "@media (max-width: 480px)": {
      gridTemplateColumns: "1fr",
    },
  },
  formField: {
    display: "flex",
    flexDirection: "column",
  },
  label: {
    display: "block",
    margin: "0 0 6px",
    fontWeight: "600",
    color: "#374151",
    fontSize: 14,
  },
  modalInput: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 10,
    border: "2px solid #e2e8f0",
    fontSize: 15,
    transition: "border 0.2s",
    outline: "none",
    boxSizing: "border-box", // <-- prevents overflow
    "@media (max-width: 480px)": { fontSize: 14 },
  },
  modalFooter: {
    display: "flex",
    gap: 12,
    justifyContent: "flex-end",
    flexWrap: "wrap",
    "@media (max-width: 480px)": { gap: 8 },
  },
  modalBtn: {
    padding: "12px 20px",
    color: "#fff",
    border: "none",
    borderRadius: 10,
    cursor: "pointer",
    fontWeight: "600",
    fontSize: 15,
    minWidth: 90,
    "@media (max-width: 480px)": {
      padding: "10px 16px",
      fontSize: 14,
      minWidth: 80,
    },
  },

  /* ---- SCROLLABLE TABLE (Shows ~10 patients) ---- */
  tableScrollContainer: {
    maxHeight: "580px", // ← Shows about 10–11 rows
    overflowY: "auto",
    borderRadius: 12,
    border: "1px solid #e2e8f0",
    background: "#fff",
    boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  },
  tableWrapper: {
    minWidth: 1200, // Ensures horizontal scroll if needed on small screens
  },
};

/* ---- GLOBAL ANIMATIONS ---- */
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-20px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  input:focus, select:focus, button:focus {
    outline: 2px solid #186476;
    outline-offset: 2px;
  }
  .suggestionItem:hover { background: #f1f5f9 !important; }

  /* Beautiful Scrollbar */
  div[style*="maxHeight"][style*="overflowY"]::-webkit-scrollbar {
    width: 10px;
  }
  div[style*="maxHeight"][style*="overflowY"]::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 10px;
  }
  div[style*="maxHeight"][style*="overflowY"]::-webkit-scrollbar-thumb {
    background: #186476;
    border-radius: 10px;
    border: 2px solid #f1f1f1;
  }
  div[style*="maxHeight"][style*="overflowY"]::-webkit-scrollbar-thumb:hover {
    background: #134d5a;
  }
`;
document.head.appendChild(styleSheet);

export default PatientManagement;

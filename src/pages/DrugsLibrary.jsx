import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { FaPills, FaSearch, FaSave, FaBars } from "react-icons/fa";
import DoctorSidebar from "./DoctorSidebar";
import axiosInstance from "../utils/axiosInstance";
import { setToken, fetchUserProfile } from "../redux/Slices/authSlice";
import { fetchClinics, setCurrentClinic } from "../redux/Slices/clinicSlice";
import { toast } from "react-toastify";

const API_BASE_URL = "https://api.mediscript.in/api";

const DrugLibrary = () => {
  const [drugs, setDrugs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [editBrand, setEditBrand] = useState("");
  const [editForm, setEditForm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [dosageValue, setDosageValue] = useState("");
  const [dosageUnit, setDosageUnit] = useState("");

  const { accessToken, user } = useSelector((state) => state.auth);
  const { clinics, currentClinic } = useSelector((state) => state.clinic);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { clinicId: urlClinicId } = useParams();

  const storedClinicId = localStorage.getItem("selectedClinicId");

  const isGenericNameExists = (name) => {
    return drugs.some(
      (d) => d.medicineName?.trim().toLowerCase() === name.trim().toLowerCase(),
    );
  };

  useEffect(() => {
    const init = async () => {
      if (!accessToken && localStorage.getItem("accessToken")) {
        dispatch(setToken(localStorage.getItem("accessToken")));
        await dispatch(fetchUserProfile());
      }

      let selectedClinicId = urlClinicId || storedClinicId || user?.clinicId;

      if (!selectedClinicId) return navigate("/clinic-management");

      const clinic =
        clinics.find((c) => (c.id || c._id) === selectedClinicId) ||
        (await dispatch(fetchClinics()).unwrap()).find(
          (c) => (c.id || c._id) === selectedClinicId,
        );

      dispatch(setCurrentClinic(clinic));
      localStorage.setItem("selectedClinicId", selectedClinicId);
      fetchDrugs(clinic.id || clinic._id);
    };

    init();
  }, []);
  const [showAddModal, setShowAddModal] = useState(false);
  const [drugId, setDoctorDrug] = useState("");
  const [errors, setErrors] = useState({});

  const [newDrug, setNewDrug] = useState({
    medicineName: "",
    brandName: "",
    route: "",
    dosage: "",
    frequency: "",
    duration: "",
    instructions: "",
  });

  const validateNewDrug = () => {
    let newErrors = {};

    if (!newDrug.medicineName.trim()) {
      newErrors.medicineName = "Generic name is required";
    }

    if (!newDrug.brandName.trim()) {
      newErrors.brandName = "Brand name is required";
    }

    if (!newDrug.form) {
      newErrors.form = "Form is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddDrug = async () => {
    try {
      if (!validateNewDrug()) {
        toast.error("Please fill all required fields");
        return;
      }

      // 🔥 NEW VALIDATION
      if (isGenericNameExists(newDrug.medicineName)) {
        toast.error("Generic name already exists in your clinic library");
        return;
      }
      const clinicId = currentClinic.id || currentClinic._id;

      await axiosInstance.post(
        `${API_BASE_URL}/clinic/drugliberary/castom?clinicId=${clinicId}`,
        newDrug,
      );

      toast.success("Drug added successfully");

      setShowAddModal(false);
      setNewDrug({
        medicineName: "",
        brandName: "",
        route: "",
        form: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
      });

      fetchDrugs(clinicId);
    } catch (err) {
      toast.error("Custom drug already exists in your clinic library");
    }
  };

  const fetchDrugs = async (clinicId) => {
    try {
      const res = await axiosInstance.get(
        `${API_BASE_URL}/clinic/drugliberary/doctor?clinicId=${clinicId}`,
      );
      setDrugs(res.data.data || []);
    } catch {
      toast.error("Failed to fetch drugs");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (index, drug) => {
    setEditIndex(index);
    setEditBrand(drug.brandName || "");
    setEditForm(drug.form || "");
  };

  const saveBrandName = async (drug) => {
    try {
      const clinicId = currentClinic.id || currentClinic._id;

      await axiosInstance.post(
        `${API_BASE_URL}/clinic/drugliberary/doctor/override`,
        {
          masterDrugId: drug.masterDrugId,
          doctorDrugId: drug.doctorDrugId,
          brandName: editBrand,
          form: editForm,
        },
        { params: { clinicId } },
      );

      const updated = [...drugs];
      updated[editIndex].brandName = editBrand;
      updated[editIndex].form = editForm;
      setDrugs(updated);

      setEditIndex(null);
      toast.success("Updated successfully");
    } catch {
      toast.error("Update failed");
    }
  };

  const filteredDrugs = drugs.filter((d) => {
    const name = d.medicineName?.toLowerCase() || "";
    const brand = d.brandName?.toLowerCase() || "";
    const term = searchTerm.toLowerCase();
    return name.includes(term) || brand.includes(term);
  });

  return (
    <>
      <style jsx>{`
       .layout {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(to right, #f8fbfd, #eef6fa);
}

/* Sidebar */
.sidebar-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  height: 100%;
  width: 250px;
  z-index: 999;
  background: #fff;
  transition: transform 0.35s ease-in-out;
  transform: translateX(-250px);
}

.sidebar-wrapper.open {
  transform: translateX(0);
}

/* Main Content */
.main-content {
  flex: 1;
  transition: margin-left 0.35s ease-in-out;
  margin-left: 0;
}

.main-content.shift {
  margin-left: 250px;
}

/* Top Bar */
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  z-index: 998;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 2rem;
  transition: left 0.35s ease-in-out;
}

.top-bar.shift {
  left: 250px;
}

/* Toggle Button */
.toggle-btn {
  background: linear-gradient(135deg, #186476, #0d3f4f);
  color: white;
  border: none;
  border-radius: 20%;
  width: 40px;
  height: 40px;
  cursor: pointer;
  display: grid;
  place-items: center;
  box-shadow: 0 4px 15px rgba(24, 100, 118, 0.4);
  transition: all 0.3s ease;
}

.toggle-btn:hover {
  background: #3fa3b9;
  transform: scale(1.1);
}

/* Page spacing under top bar */
.page {
   padding: 40px 24px;
}


     
       

      


        .header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 60px;
        }

        .header h1 {
          font-size: 2.5rem;
          font-weight: 700;
          color: #03678f;
          letter-spacing: 0.03em;
          text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.08);
        }

        .clinic-info {
          font-size: 1.1rem;
          color: #4b5c6a;
          margin-bottom: 20px;
          text-align: center;
        }

        .search-bar {
          display: flex;
          align-items: center;
          background: white;
          border: 1px solid #d0e3f0;
          border-radius: 12px;
          padding: 8px 16px;

          margin-bottom: 40px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
          transition: all 0.3s;
        }

        .search-bar:hover {
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
        }

        .search-bar input {
          flex: 1;
          border: none;
          outline: none !important;
          font-size: 1rem;
          padding: 6px;
          color: #2c3e50;
          background: transparent;
        }

        .search-bar svg {
          color: #1d9ad6;
          font-size: 18px;
        }
        .search-bar input:focus {
          outline: none !important;
          box-shadow: none !important;
        }

        .card {
          background: white;
          border-radius: 20px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 32px 28px;
          margin-bottom: 40px;
          position: relative;
          overflow: hidden;
          transition: all 0.35s ease;
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          height: 5px;
          width: 100%;
          background: linear-gradient(90deg, #1d9ad6, #44c2f5);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s ease;
        }

        .card:hover::before {
          transform: scaleX(1);
        }

        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 14px 26px rgba(0, 0, 0, 0.15);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .card-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: #025b84;
          border-bottom: 2px solid #e6f2f7;
          padding-bottom: 6px;
        }

        .form-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }

        .form-row input,
        .form-row select {
          padding: 12px 16px;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          font-size: 1rem;
          color: #2c3e50;
          background: #f9fbfc;
          transition: all 0.3s ease;
        }

        .form-row input:focus,
        .form-row select:focus {
          outline: none;
          border-color: #186476;
          box-shadow: 0 0 0 3px rgba(24, 100, 118, 0.1);
        }

        .add-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, #186476, #0d3f4f);
          border: none;
          color: white;
          padding: 12px 24px;
          font-size: 1rem;
          border-radius: 12px;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transition: all 0.3s ease;
        }

        .add-button:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        }

        table {
          width: 100%;
          border-collapse: collapse;
          border-radius: 12px;
          overflow: hidden;
        }

        th,
        td {
          padding: 14px 12px;
          border-bottom: 1px solid #e6f2f7;
          text-align: left;
        }

        th {
          background: linear-gradient(135deg, #186476, #0d3f4f);
          color: white;
          font-weight: 600;
          font-size: 0.95rem;
        }

        td input,
        td select {
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          font-size: 0.95rem;
          color: #2c3e50;
          background: #f9fbfc;
          transition: all 0.3s ease;
        }

        td input:focus,
        td select:focus {
          outline: none;
          border-color: #186476;
          box-shadow: 0 0 0 3px rgba(24, 100, 118, 0.1);
        }

        .save-btn,
        .delete-btn {
          background: linear-gradient(135deg, #186476, #0d3f4f);
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 10px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transition: all 0.3s ease;
          margin-right: 8px;
        }

        .delete-btn {
          background: linear-gradient(135deg, #d32f2f, #b71c1c);
        }

        .save-btn:hover,
        .delete-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        }

        .saved {
          font-size: 0.85rem;
          color: #1d9ad6;
          margin-left: 10px;
        }

        .note {
          font-size: 1.05rem;
          line-height: 1.65;
          color: #4b5c6a;
          text-align: center;
          margin-top: 20px;
        }

        .loading {
          text-align: center;
          padding: 24px;
          color: #666;
          font-size: 1.1rem;
        }

        @media (max-width: 768px) {
          .page {
            margin-left: 0;
            padding: 24px 16px;
          }

          .header h1 {
            font-size: 2.2rem;
            margin-bottom: 40px;
          }

          .toggle-button {
            left: 10px;
            top: 10px;
            right: auto;
          }

          .form-row {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .header h1 {
            font-size: 1.8rem;
          }

          .search-bar input,
          .form-row input,
          .form-row select,
          .save-btn,
          .delete-btn,
          .add-button {
            font-size: 0.9rem;
            padding: 10px;
          }

          th,
          td {
            padding: 8px;
          }
        }

        .action-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 10px;
          border: none;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
        }

        .action-btn.edit {
          background: linear-gradient(135deg, #1d9ad6, #1580b3);
          color: white;
        }

        .action-btn.save {
          background: linear-gradient(135deg, #2ecc71, #27ae60);
          color: white;
        }

        .action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.18);
        }

        .action-btn:active {
          transform: scale(0.96);
        }
        .brand-input {
          width: 90%;
          padding: 8px 12px;
          border-radius: 8px;
          border: 1px solid #cfdfe8;
          font-size: 0.9rem;
          background: #f8fbfd;
          transition: all 0.25s ease;
        }

        .brand-input:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29, 154, 214, 0.15);
        }

        .brand-text {
          font-weight: 500;
          color: #2c3e50;
        }
        .menu-toggle-btn {
          background: linear-gradient(135deg, #186476, #0d3f4f);
          border: none;
          color: white;
          width: 44px;
          height: 44px;
          border-radius: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
          transition: all 0.3s ease;
        }

        .menu-toggle-btn svg {
          font-size: 18px;
        }

        .menu-toggle-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 7px 20px rgba(0, 0, 0, 0.25);
        }

        .menu-toggle-btn:active {
          transform: scale(0.95);
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.45);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }

        .modal-card {
          background: white;
          width: 90%;
          max-width: 600px;
          border-radius: 18px;
          padding: 30px;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.25);
          animation: pop 0.3s ease;
        }

        @keyframes pop {
          from {
            transform: scale(0.85);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
      <div className="layout">
       <div className={`sidebar-wrapper ${isSidebarOpen ? "open" : ""}`}>
    <DoctorSidebar />
  </div>

    <div className={`top-bar ${isSidebarOpen ? "shift" : ""}`}>
    <button
      className="toggle-btn"
      onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      aria-label="Toggle sidebar"
    >
      <FaBars size={22} />
    </button>
  </div>
  <div className={`main-content ${isSidebarOpen ? "shift" : ""}`}>
        <div className="page">
        

          <div className="header">
            <FaPills size={28} />
            <h1>Drug Library</h1>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              marginBottom: "30px",
            }}
          >
            <div className="search-bar" style={{ marginBottom: 0, flex: 1 }}>
              <FaSearch />
              <input
                placeholder="Search medicine or brand..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <button
              className="add-button"
              onClick={() => setShowAddModal(true)}
            >
              ➕ Add Drug
            </button>
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Generic Name</th>
                  <th>Brand Name</th>
                  <th>Formulation</th>
                  <th>Route</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                  {/* <th>Route</th> */}
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDrugs.length === 0 ? (
                  <td>Not Found</td>
                ) : (
                  filteredDrugs.map((drug, index) => (
                    <tr key={drug.masterDrugId}>
                      <td>{drug.medicineName}</td>
                      <td>
                        {editIndex === index ? (
                          <input
                            className="brand-input"
                            type="text"
                            value={editBrand}
                            placeholder="Enter brand name"
                            onChange={(e) => setEditBrand(e.target.value)}
                          />
                        ) : (
                          <span className="brand-text">
                            {drug.brandName || "—"}
                          </span>
                        )}
                      </td>
                      <td>
                        {editIndex === index ? (
                          <select
                            className="brand-input"
                            // type="text"
                            value={editForm}
                            onChange={(e) => setEditForm(e.target.value)}
                          >
                            <option value="">Select Form</option>

                            <option value="tablet">Tablet</option>
                            <option value="capsule">Capsule</option>
                            <option value="syrup">Syrup</option>
                            <option value="suspension">Suspension</option>
                            <option value="drops">Oral Drops</option>
                            <option value="powder">Powder</option>
                            <option value="sachet">Sachet</option>

                            <option value="injection">Injection</option>
                            <option value="iv">Intravenous Injection</option>
                            <option value="im">Intramuscular Injection</option>
                            <option value="sc">Subcutaneous Injection</option>
                            <option value="iv-infusion">
                              Intravenous Infusion
                            </option>

                            <option value="nebulization">
                              Nebulization Solution
                            </option>
                            <option value="inhaler">Inhaler</option>
                            <option value="mdi">Metered Dose Inhaler</option>
                            <option value="dpi">Dry Powder Inhaler</option>
                            <option value="respule">
                              Nebulization Respule
                            </option>

                            <option value="cream">Cream</option>
                            <option value="ointment">Ointment</option>
                            <option value="gel">Gel</option>
                            <option value="lotion">Lotion</option>
                            <option value="patch">Transdermal Patch</option>
                            <option value="spray">Spray</option>

                            <option value="nasal-drops">Nasal Drops</option>
                            <option value="eye-drops">Eye Drops</option>
                            <option value="ear-drops">Ear Drops</option>

                            <option value="suppository">Suppository</option>
                            <option value="enema">Enema</option>

                            <option value="paste">Medicinal Paste</option>
                            <option value="shampoo">Medicated Shampoo</option>
                          </select>
                        ) : (
                          <span className="brand-text">
                            {drug.form
                              ? drug.form.charAt(0).toUpperCase() +
                                drug.form.slice(1).toLowerCase()
                              : "—"}
                          </span>
                        )}
                      </td>

                      <td>{drug.route}</td>
                      <td>{drug.dosage}</td>
                      <td>{drug.frequency}</td>
                      <td>{drug.duration}</td>
                      <td>{drug.instructions}</td>

                      {/* <td>
                      {editIndex === index ? (
                        <input
                          value={editBrand}
                          onChange={(e) => setEditBrand(e.target.value)}
                        />
                      ) : (
                        drug.brandName || "-"
                      )}
                    </td> */}

                      <td
                        style={{
                          display: "flex",
                          gap: "10px",
                          justifyContent: "center",
                        }}
                      >
                        {editIndex === index ? (
                          <button
                            className="action-btn save"
                            onClick={() => saveBrandName(drug)}
                          >
                            <FaSave /> Save
                          </button>
                        ) : (
                          <button
                            className="action-btn edit"
                            onClick={() => {
                              startEdit(index, drug);
                              setDoctorDrug(drug.doctorDrugId);
                            }}
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
</div>

        {showAddModal && (
          <div className="modal-overlay">
            <div className="modal-card">
              <h2 style={{ marginBottom: "20px", color: "black" }}>
                Add New Drug
              </h2>

              <div className="form-row">
                {/* Generic Name */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <input
                    placeholder="Generic Name *"
                    value={newDrug.medicineName}
                    onChange={(e) => {
                      setNewDrug({ ...newDrug, medicineName: e.target.value });
                      setErrors({ ...errors, medicineName: "" });
                    }}
                    style={{
                      borderColor: errors.medicineName ? "red" : "#e0e0e0",
                    }}
                  />
                  {errors.medicineName && (
                    <span
                      style={{
                        color: "red",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    >
                      {errors.medicineName}
                    </span>
                  )}
                </div>

                {/* Brand Name */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <input
                    placeholder="Brand Name *"
                    value={newDrug.brandName}
                    onChange={(e) => {
                      setNewDrug({ ...newDrug, brandName: e.target.value });
                      setErrors({ ...errors, brandName: "" });
                    }}
                    style={{
                      borderColor: errors.brandName ? "red" : "#e0e0e0",
                    }}
                  />
                  {errors.brandName && (
                    <span
                      style={{
                        color: "red",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    >
                      {errors.brandName}
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column" }}>
                  <select
                    value={newDrug.form}
                    onChange={(e) => {
                      setNewDrug({ ...newDrug, form: e.target.value });
                      setErrors({ ...errors, form: "" });
                    }}
                    style={{ borderColor: errors.form ? "red" : "#e0e0e0" }}
                  >
                    <option value="">Select Form *</option>

                    {/* Oral */}
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Suspension">Suspension</option>
                    <option value="Oral Drops">Oral Drops</option>
                    <option value="Powder for Oral Use">
                      Powder for Oral Use
                    </option>
                    <option value="Sachet">Sachet</option>

                    {/* Injection */}
                    <option value="Injection">Injection</option>
                    <option value="Intravenous Injection">
                      Intravenous Injection
                    </option>
                    <option value="Intramuscular Injection">
                      Intramuscular Injection
                    </option>
                    <option value="Subcutaneous Injection">
                      Subcutaneous Injection
                    </option>
                    <option value="Intravenous Infusion">
                      Intravenous Infusion
                    </option>

                    {/* Respiratory */}
                    <option value="Nebulization Solution">
                      Nebulization Solution
                    </option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Metered Dose Inhaler">
                      Metered Dose Inhaler
                    </option>
                    <option value="Dry Powder Inhaler">
                      Dry Powder Inhaler
                    </option>
                    <option value="Nebulization Respule">
                      Nebulization Respule
                    </option>

                    {/* Topical */}
                    <option value="Cream">Cream</option>
                    <option value="Ointment">Ointment</option>
                    <option value="Gel">Gel</option>
                    <option value="Lotion">Lotion</option>
                    <option value="Transdermal Patch">Transdermal Patch</option>
                    <option value="Spray">Spray</option>

                    {/* Drops */}
                    <option value="Nasal Drops">Nasal Drops</option>
                    <option value="Eye Drops">Eye Drops</option>
                    <option value="Ear Drops">Ear Drops</option>

                    {/* Others */}
                    <option value="Suppository">Suppository</option>
                    <option value="Enema">Enema</option>
                    <option value="Medicinal Paste">Medicinal Paste</option>
                    <option value="Medicated Shampoo">Medicated Shampoo</option>
                  </select>

                  {errors.form && (
                    <span
                      style={{
                        color: "red",
                        fontSize: "12px",
                        marginTop: "4px",
                      }}
                    >
                      {errors.form}
                    </span>
                  )}
                </div>

                {/* Route */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <select
                    value={newDrug.route}
                    onChange={(e) =>
                      setNewDrug({ ...newDrug, route: e.target.value })
                    }
                  >
                    <option value="">Select Route *</option>

                    <option value="Oral">Oral (by mouth)</option>
                    <option value="Sublingual">
                      Sublingual (under the tongue)
                    </option>
                    <option value="Buccal">Buccal (inside the cheek)</option>

                    <option value="Intravenous">Intravenous</option>
                    <option value="Intramuscular">Intramuscular</option>
                    <option value="Subcutaneous">Subcutaneous</option>
                    <option value="Intradermal">Intradermal</option>

                    <option value="Topical">Topical (skin application)</option>
                    <option value="Dermatological">
                      Dermatological application
                    </option>

                    <option value="Inhalation">Inhalation</option>
                    <option value="Nebulization">Nebulization</option>
                    <option value="Intranasal">Intranasal</option>

                    <option value="Ophthalmic">Ophthalmic (eye)</option>
                    <option value="Otic">Otic (ear)</option>

                    <option value="Rectal">Rectal</option>
                    <option value="Vaginal">Vaginal</option>
                    <option value="Urethral">Urethral</option>

                    <option value="Transdermal">Transdermal</option>

                    <option value="Intrathecal">Intrathecal</option>
                    <option value="Intra-articular">Intra-articular</option>
                    <option value="Intraperitoneal">Intraperitoneal</option>
                    <option value="Per rectal">Per rectal</option>
                  </select>
                </div>

                {/* Dosage */}
                <div style={{ display: "flex", gap: "8px" }}>
                  {/* Numeric value */}
                  <input
                    type="number"
                    placeholder="Dose"
                    value={dosageValue}
                    onChange={(e) => {
                      const value = e.target.value;
                      setDosageValue(value);
                      setNewDrug({
                        ...newDrug,
                        dosage:
                          value && dosageUnit ? `${value}${dosageUnit}` : "",
                      });
                    }}
                    style={{ width: "60px" }}
                  />

                  {/* Unit select */}
                  <select
                    value={dosageUnit}
                    onChange={(e) => {
                      const unit = e.target.value;
                      setDosageUnit(unit);
                      setNewDrug({
                        ...newDrug,
                        dosage:
                          dosageValue && unit ? `${dosageValue}${unit}` : "",
                      });
                    }}
                  >
                    <option value="">Unit</option>

                    {/* Weight / volume */}
                    <option value="Milligram">Milligram</option>
                    <option value="Gram">Gram</option>
                    <option value="Microgram">Microgram</option>
                    <option value="Kilogram">Kilogram</option>
                    <option value="Millilitre">Millilitre</option>
                    <option value="Litre">Litre</option>

                    {/* Units */}
                    <option value="International Units">
                      International Units
                    </option>
                    <option value="Units">Units</option>
                    <option value="Milliequivalent">Milliequivalent</option>
                    <option value="Millimole">Millimole</option>
                    <option value="Percentage">Percentage</option>

                    {/* Administration based */}
                    <option value="Drops">Drops</option>
                    <option value="Inhaler Puff">Inhaler Puff</option>
                    <option value="Spray Dose">Spray Dose</option>

                    {/* Solid forms */}
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Sachet">Sachet</option>
                    <option value="Ampoule">Ampoule</option>
                    <option value="Vial">Vial</option>

                    {/* Generic */}
                    <option value="Unit">Unit</option>
                  </select>
                </div>

                {/* Frequency */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <select
                    value={newDrug.frequency}
                    onChange={(e) =>
                      setNewDrug({ ...newDrug, frequency: e.target.value })
                    }
                  >
                    <option value="">Select Frequency *</option>

                    {/* 🔹 Daily */}
                    <option value="Once Daily">
                      Once Daily (1 time per day)
                    </option>
                    <option value="Twice Daily">
                      Twice Daily (Every 12 hours)
                    </option>
                    <option value="Thrice Daily">
                      Thrice Daily (Every 8 hours)
                    </option>
                    <option value="Four Times Daily">
                      Four Times Daily (Every 6 hours)
                    </option>

                    {/* 🔹 Time based */}
                    <option value="At Bedtime">At Bedtime</option>
                    <option value="Every Night">Every Night at Bedtime</option>
                    <option value="Every Morning">Every Morning</option>
                    <option value="Every Evening">Every Evening</option>

                    {/* 🔹 As needed */}
                    <option value="As Needed">As Needed</option>
                    <option value="When Necessary">PRN – When Necessary</option>
                    <option value="Immediately">Immediately</option>

                    {/* 🔹 Alternate / Hourly */}
                    <option value="Alternate Day">Alternate Day</option>
                    <option value="Every 4 Hours">Every 4 Hours</option>
                    <option value="Every 6 Hours">Every 6 Hours</option>
                    <option value="Every 8 Hours">Every 8 Hours</option>
                    <option value="Every 12 Hours">Every 12 Hours</option>
                    <option value="Every 24 Hours">Every 24 Hours</option>

                    {/* 🔹 Weekly */}
                    <option value="Once Weekly">Once Weekly</option>
                    <option value="Twice Weekly">Twice Weekly</option>
                    <option value="Thrice Weekly">Thrice Weekly</option>

                    {/* 🔹 Monthly / Yearly */}
                    <option value="Once Monthly">Once Monthly</option>
                    <option value="Every 3 Months">Every 3 Months</option>
                    <option value="Every 6 Months">Every 6 Months</option>
                    <option value="Once Yearly">Once Yearly</option>
                  </select>
                </div>

                {/* Duration */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <select
                    value={newDrug.duration}
                    onChange={(e) =>
                      setNewDrug({ ...newDrug, duration: e.target.value })
                    }
                  >
                    <option value="">Select Duration *</option>

                    {/* Days */}
                    <option value="1 day">Take for 1 day</option>
                    <option value="3 days">Take for 3 days</option>
                    <option value="5 days">Take for 5 days</option>
                    <option value="7 days">Take for 7 days</option>
                    <option value="10 days">Take for 10 days</option>
                    <option value="14 days">Take for 14 days</option>
                    <option value="21 days">Take for 21 days</option>

                    {/* Weeks */}
                    <option value="1 week">Take for 1 week</option>
                    <option value="2 weeks">Take for 2 weeks</option>
                    <option value="3 weeks">Take for 3 weeks</option>

                    {/* Months */}
                    <option value="1 month">Take for 1 month</option>
                    <option value="2 months">Take for 2 months</option>
                    <option value="3 months">Take for 3 months</option>
                    <option value="6 months">Take for 6 months</option>

                    {/* Long term */}
                    <option value="Continue until advised">
                      Continue until advised
                    </option>
                    <option value="Long-term / lifelong therapy">
                      Long-term / lifelong therapy
                    </option>
                  </select>
                </div>

                {/* Instructions */}
                <input
                  placeholder="Instructions"
                  value={newDrug.instructions}
                  onChange={(e) =>
                    setNewDrug({ ...newDrug, instructions: e.target.value })
                  }
                />
              </div>

              <div style={{ textAlign: "right", marginTop: "20px" }}>
                <button
                  className="delete-btn"
                  onClick={() => {
                    setErrors({});
                    setShowAddModal(false);
                  }}
                >
                  Cancel
                </button>
                <button className="save-btn" onClick={handleAddDrug}>
                  Save Drug
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default DrugLibrary;

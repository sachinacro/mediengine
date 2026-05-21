

import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
// import { useReactToPrint } from "react-to-print";

import { FaNotesMedical, FaBars } from "react-icons/fa";

import DoctorSidebar from "./DoctorSidebar";
import {
  fetchAdminTemplates,
  useAdminTemplate,
  fetchUsedTemplates,
  updateDoctorTemplate,
  createDoctorCustomTemplate,
  deleteDoctorTemplate,
  markTemplateFavourite,
  unmarkTemplateFavourite,
  fetchFavouriteTemplates,
} from "../redux/Slices/adminTemplatesSlice";
import {
  fetchSuggestedAdminTemplates,
  createDoctorSuggestedTemplate,
  updateDoctorSuggestedTemplate,
  deleteDoctorSuggestedTemplate,
} from "../redux/Slices/adminSuggestedTemplatesSlice";

import CreateTemplateModal from "./CreateTemplateModal";
import { FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import { useConfirmToast } from "../hooks/useConfirmToast";
import CreateSuggestedTemplateModal from "./CreateSuggestedTemplateModal";
import { useNavigate } from "react-router-dom";

const PrescriptionPage = () => {
  const dispatch = useDispatch();
  const [status, setStatus] = useState("");

  const { templates: adminTemplates, loading } = useSelector(
    (state) => state.adminTemplates,
  );
  const { templates: userSuggestedTemplates = [], loading: suggestedLoading } =
    useSelector((state) => state.adminSuggestedTemplates);

  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchAdminTemplates()); // existing
    dispatch(fetchSuggestedAdminTemplates(status)); // ✅ NEW
  }, [dispatch, status]);

  const [personalTemplates, setPersonalTemplates] = useState([]);

  const [isCreateMode, setIsCreateMode] = useState(false);

  const [isEditMode, setIsEditMode] = useState(false);

  const [editForm, setEditForm] = useState({
    templateName: "",
    system: "",
    disease: "",
    tags: [],
    language: "English",

    chiefComplaint: "",
    investigations: {
      lab: "",
      imaging: "",
    },
    provisionalDiagnosis: "",
    finalDiagnosis: "",

    prescription: [], // (use this instead of medicines)
    lifestyleAdvice: {
      text: "",
      images: [],
      pdfs: [],
    },
    procedures: "",
    referrals: "",
  });
  console.log("editForm", editForm);

  const [search, setSearch] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { confirm } = useConfirmToast();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSuggestedModalOpen, setIsSuggestedModalOpen] = useState(false);

  const clinicId = localStorage.getItem("selectedClinicId");

  console.log("selectedTemplate", selectedTemplate);

  useEffect(() => {
    dispatch(fetchAdminTemplates());
  }, [dispatch]);

  const templates = [...(adminTemplates || []), ...(personalTemplates || [])];
  const handleUse = async (template) => {
    if (!clinicId) {
      toast.error("Clinic ID missing");
      return;
    }

    try {
      await dispatch(
        useAdminTemplate({
          clinicId,
          templateId: template._id,
        }),
      ).unwrap();

      // 🔥 refresh used templates
      dispatch(fetchUsedTemplates(clinicId));

      toast.success(`"${template.templateName}" added successfully`);
    } catch (error) {
      toast.error(error || "Failed to use template");
    }
  };

  const handleEdit = (template) => {
    console.log("tempkkkk", template);
    setSelectedTemplate(template);

    setEditForm({
      templateName: template.templateName || "",
      system: template.system || "",
      disease: template.disease || "",
      category: template.category || "",
      tags: template.tags || [],
      language: "English", // since your object doesn't have language field

      chiefComplaint: template.chiefComplaint || "",
      investigations: {
        lab: template.investigations?.lab || "",
        imaging: template.investigations?.imaging || "",
      },

      provisionalDiagnosis: template.diagnosis?.provisional || "",
      finalDiagnosis: template.diagnosis?.final || "",

      medicines:
        template.prescription?.map((m, index) => {
          console.log(`🟢 [EDIT] Medicine ${index + 1} raw object:`, m);
          console.log(`🟢 [EDIT] timings value:`, m.timings);

          return {
            brandName: m.brandName || "",
            medicineName: m.medicineName || "",
            route: m.route || "",
            dosage: m.dosage || "",
            duration: m.duration || "",
            instructions: m.instructions || "",
            form: m.form || "",
            frequency: m.frequency || "",
            timings: m.remark || m.timings || "22",
          };
        }) || [],

      lifestyleAdvice: {
        text: template.lifestyleText || "" || "",
        // images: template.adviceImages || [],
        // pdfs: template.advicePdfs || [],
      },

      procedures: template.procedures || "",
      referrals: template.referrals || "",
    });

    setIsCreateMode(false);
    setIsEditMode(true);
  };

  const normalizeInvestigations = (inv) => {
    if (!inv) return [];

    // already array
    if (Array.isArray(inv)) return inv;

    // object { lab, imaging }
    if (typeof inv === "object") {
      return Object.entries(inv)
        .filter(([, value]) => value)
        .map(([key, value]) => ({
          name: `${key.toUpperCase()}: ${value}`,
        }));
    }

    // string
    return [{ name: inv }];
  };

  const handleSaveSuggestedTemplate = async () => {
    if (!clinicId) {
      toast.error("Clinic ID missing");
      return;
    }

    const payload = {
      system: editForm.system,
      disease: editForm.disease,
      templateName: editForm.templateName,
      tags: editForm.tags,

      templates: [
        {
          language: editForm.language,

          clinicalHistory: {
            chiefComplaint: editForm.chiefComplaint,
            investigations: editForm.investigations,
            diagnosis: {
              provisional: editForm.provisionalDiagnosis,
              final: editForm.finalDiagnosis,
            },
          },

          treatmentPlan: {
            lifestyleAdvice: {
              text: editForm.lifestyleAdvice?.text || "",
            },

            medicines: Array.isArray(editForm.medicines)
              ? editForm.medicines.map((m, i) => ({
                  serial: i + 1,
                  defaultBrandName: m.brandName || "",
                  medicineName: m.medicineName || "",
                  route: m.route || "",
                  dosage: m.unit ? `${m.dosage}${m.unit}` : m.dosage,
                  duration: m.duration || "",
                  instructions: m.instructions || "",
                  frequency: m.frequency || "",
                  form: m.form || "",
                  timings: m.remark || m.timings || "22",
                }))
              : [],

            procedures: editForm.procedures || "",
            referrals: editForm.referrals || "",
            // backend compatibility
          },
        },
      ],
    };

    try {
      // if (selectedTemplate) {
      if (selectedTemplate?._id) {
        // ✏️ UPDATE
        await dispatch(
          updateDoctorSuggestedTemplate({
            templateId: selectedTemplate._id,
            clinicId,
            payload,
          }),
        ).unwrap();

        toast.success("Suggested template updated ");
      } else {
        // ➕ CREATE
        await dispatch(
          createDoctorSuggestedTemplate({
            clinicId,
            payload,
          }),
        ).unwrap();

        toast.success("Suggested template request sent ");
      }

      setIsSuggestedModalOpen(false);
      setSelectedTemplate(null);
      dispatch(fetchSuggestedAdminTemplates(status));
    } catch (err) {
      toast.error(err || "Suggested template save failed");
    }
  };
  const handleEditSuggested = (template) => {
    setSelectedTemplate(template);
    2;
    console.log("tempsuggess", template);

    setEditForm({
      templateName: template.templateName || "",
      system: template.system || "",
      disease: template.disease || "",
      tags: template.tags || [],
      language: "English",

      chiefComplaint: template.chiefComplaint || "",
      investigations: {
        lab: template.investigations?.lab || "",
        imaging: template.investigations?.imaging || "",
      },

      provisionalDiagnosis: template.diagnosis?.provisional || "",
      finalDiagnosis: template.diagnosis?.final || "",

      medicines:
        template.prescription?.map((m) => ({
          brandName: m.brandName || "",
          medicineName: m.medicineName || "",
          route: m.route || "",
          dosage: m.unit ? `${m.dosage}${m.unit}` : m.dosage,
          duration: m.duration || "",
          instructions: m.instructions || "",
          form: m.form || "",
          frequency: m.frequency || "",
          timings: m.remark || m.timings || "22",
        })) || [],

      lifestyleAdvice: {
        text: template.lifestyleText || "" || "",
        // images: template.adviceImages || [],
        // pdfs: template.advicePdfs || [],
      },

      procedures: template.procedures || "",
      referrals: template.referrals || "",
    });

    setIsSuggestedModalOpen(true);
  };

  const handleSaveTemplate = async () => {
    if (!clinicId) {
      toast.error("Clinic ID missing");
      return;
    }

    const payload = {
      system: editForm.system,
      disease: editForm.disease,
      templateName: editForm.templateName,
      tags: editForm.tags,

      templates: [
        {
          language: editForm.language,
          clinicalHistory: {
            chiefComplaint: editForm.chiefComplaint,
            investigations: editForm.investigations,
            diagnosis: {
              provisional: editForm.provisionalDiagnosis,
              final: editForm.finalDiagnosis,
            },
          },

          treatmentPlan: {
            medicines: Array.isArray(editForm.medicines)
              ? editForm.medicines.map((m, i) => ({
                  serial: i + 1,
                  defaultBrandName: m.brandName || "",
                  medicineName: m.medicineName || "",
                  route: m.route || "",
                  // dosage: m.dosage || "",
                  dosage: m.unit ? `${m.dosage}${m.unit}` : m.dosage,
                  duration: m.duration || "",
                  instructions: m.instructions || "",
                  frequency: m.frequency || "",
                  timings: m.remark || m.timings || "22",
                  form: m.form || "",
                }))
              : [],

            lifestyleAdvice: {
              text: editForm.lifestyleAdvice?.text || "",
            },

            procedures: editForm.procedures,
            referrals: editForm.referrals,
          },
        },
      ],
    };

    try {
      if (isCreateMode) {
        await dispatch(
          createDoctorCustomTemplate({
            clinicId,
            payload,
          }),
        ).unwrap();

        toast.success("Custom template created successfully ");
      } else {
        // ✅ PUT — UPDATE
        await dispatch(
          updateDoctorTemplate({
            templateId: selectedTemplate._id,
            clinicId,
            payload,
          }),
        ).unwrap();

        toast.success("Template updated successfully ");
      }

      setIsEditMode(false);
      setIsCreateMode(false);
      setIsPreviewModalOpen(false);
      setIsCreateModalOpen(false);

      dispatch(fetchUsedTemplates(clinicId));
    } catch (err) {
      toast.error(err || "Save failed");
    }
  };

  const addMedicine = () => {
    setEditForm((prev) => ({
      ...prev,
      medicines: [
        ...(prev.medicines || []),
        {
          brandName: "",
          medicineName: "",
          route: "",
          dosage: "",
          duration: "",
          timings: "",
          unit: "",
          notes: "",
        },
      ],
    }));
  };

  const updateMedicine = (index, field, value) => {
    const updated = [...(editForm.medicines || [])];
    updated[index][field] = value;
    setEditForm({ ...editForm, medicines: updated });
  };

  const removeMedicine = (index) => {
    const updated = (editForm.medicines || []).filter((_, i) => i !== index);
    setEditForm({ ...editForm, medicines: updated });
  };

  const handleDelete = (templateId) => {
    if (!clinicId) {
      toast.error("Clinic ID missing");
      return;
    }

    confirm("Are you sure you want to delete this template?", async () => {
      try {
        await dispatch(
          deleteDoctorTemplate({
            templateId,
            clinicId,
          }),
        ).unwrap();

        toast.success("Template deleted successfully");
      } catch (err) {
        toast.error(err || "Delete failed");
      }
    });
  };

  const handleDeleteSuggestedTemplate = (templateId) => {
    if (!clinicId) {
      toast.error("Clinic ID missing");
      return;
    }

    confirm("Are you sure you want to delete this template?", async () => {
      try {
        await dispatch(
          deleteDoctorSuggestedTemplate({
            templateId,
            clinicId,
          }),
        ).unwrap();

        toast.success("Template deleted successfully");
      } catch (err) {
        toast.error(err || "Delete failed");
      }
    });
  };

  const handleFavorite = async (template) => {
    if (!clinicId) {
      toast.error("Clinic ID missing");
      return;
    }

    try {
      if (template.isFavourite) {
        // ❌ UNFAVOURITE
        await dispatch(
          unmarkTemplateFavourite({
            templateId: template._id,
            clinicId,
          }),
        ).unwrap();

        toast.info("Removed from favourites");
      } else {
        // ⭐ FAVOURITE
        await dispatch(
          markTemplateFavourite({
            templateId: template._id,
            clinicId,
          }),
        ).unwrap();

        toast.success("Added to favourites");
      }
    } catch (err) {
      toast.error(err || "Favourite action failed");
    }
  };

  const { favouriteTemplates } = useSelector((state) => state.adminTemplates);

  useEffect(() => {
    if (clinicId) {
      console.log("Clinic ID 👉", clinicId);
      dispatch(fetchUsedTemplates(clinicId));
      dispatch(fetchFavouriteTemplates(clinicId));
    }
  }, [clinicId, dispatch]);

  const { usedTemplates } = useSelector((state) => state.adminTemplates);
  console.log("usedTemplates", usedTemplates);

  console.log("suggestedTemplate", userSuggestedTemplates);

  const getLifestyleAdvice = (template) => {
    if (!template) return "";

    return (
      template.advice ||
      template.lifestyleText ||
      template.lifestyleAdvice ||
      template.notes ||
      ""
    );
  };

  const handlePreview = (template) => {
    console.log("templatesss", template);
    (template.prescription || []).forEach((m, i) => {
      console.log(`🧪 Medicine ${i + 1}`, m);
    });
    console.log("Templatewwgdf", template);
    setSelectedTemplate({
      _id: template._id,
      templateName: template.templateName || "",
      system: template.system || "",
      disease: template.disease || "",
      category: template.category || "",
      usage: template.usage || "",
      tags: template.tags || [],
      lifestyleText: template.lifestyleText || "",
      advice: template.advice || "",

      chiefComplaint: template.chiefComplaint || "",
      investigations: normalizeInvestigations(template.investigations),

      diagnosis: {
        provisional: template?.diagnosis?.provisional || "",
        final: template?.diagnosis?.final || "",
      },

      // 🔥 FIX IS HERE
      medicines: (template.prescription || []).map((m) => ({
        brandName: m.brandName || "",
        medicineName: m.medicineName || m.generic || "",
        route: m.route || m.form || "",
        dosage: m.dose || m.dosage || "",
        duration: m.duration || "",
        timings: m.remark || m.timings || "22",
        form: m.form || "",
        unit: m.unit || "20",
        // notes: m.notes || "",
        instructions: m.instructions || "",
        frequency: m.frequency || "",
      })),

      lifestyleAdvice: {
        text: template.lifestyleText || "",
        images: template.adviceImages || [],
        pdfs: template.advicePdfs || [],
      },

      procedures: template.procedures || "",
      referrals: template.referrals || "",
    });

    setIsPreviewModalOpen(true);
  };

  const filteredTemplates = templates.filter((t) =>
    search
      ? t.templateName?.toLowerCase().includes(search.toLowerCase()) ||
        t.category?.toLowerCase().includes(search.toLowerCase())
      : true,
  );

  const styles = {
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
      gap: "16px",
      marginBottom: "30px",
    },
    card: {
      background: "#ffffff",
      borderRadius: "12px",
      padding: "16px",
      boxShadow: "0 6px 14px rgba(0, 0, 0, 0.08)",
      transition: "transform 0.25s ease, box-shadow 0.25s ease",
    },
    cardHeader: {
      marginBottom: "12px",
    },
    title: {
      margin: 0,
      fontSize: "15px",
      fontWeight: 600,
      color: "#05668d",
    },
    meta: {
      fontSize: "13px",
      color: "#666",
    },
    actions: {
      display: "flex",
      gap: "8px",
      marginTop: "12px",
    },
    previewBtn: {
      flex: 1,
      background: "#05668d",
      color: "#fff",
      border: "none",
      padding: "6px",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "13px",
    },
    editBtn: {
      flex: 1,
      background: "#6c757d",
      color: "#fff",
      border: "none",
      padding: "6px",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "13px",
    },
    emptyState: {
      padding: "20px",
      border: "1px dashed #ccc",
      borderRadius: "10px",
      textAlign: "center",
      color: "#666",
      background: "#fff",
      marginBottom: "30px",
    },
  };

  return (
    <>
      {/* ───────────────── CSS ───────────────── */}
      <style>{`
        .layout {
          display: flex;
          min-height: 100vh;
          background: #f4f9fc;
        }

        .page {
          flex: 1;
          padding: 30px;
          transition: margin-left 0.3s ease;
        }

        .toggle-btn {
          position: fixed;
          top: 15px;
          right: 15px;
          background: #05668d;
          color: white;
          border: none;
          padding: 10px;
          border-radius: 6px;
          cursor: pointer;
          z-index: 1000;
        }

        h1 {
          text-align: center;
          color: #05668d;
          margin-bottom: 30px;
        }

        
         

       
.template-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 15px;
}

/* Responsive fallback */
@media (max-width: 1024px) {
  .template-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .template-grid {
    grid-template-columns: 1fr;
  }
}


/* CARD */
.template-card-item {
  background: #ffffff;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.08);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.template-card-item:hover {
  transform: translateY(-6px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
}

/* TITLE */
.template-card-item h4 {
  margin: 0 0 6px;
  font-size: 16px;
  color: #05668d;
}

/* META */
.template-meta {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

/* ACTIONS */
.card-actions {
  display: flex;
  gap: 8px;
}

.card-actions button {
  flex: 1;
  background: #05668d;
  border: none;
  color: white;
  padding: 6px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
}

.card-actions button:hover {
  background: #0288d1;
}

.card-actions .favorite {
  background: #ffd700;
  color: #333;
}


.preview-modal {
  position: relative;
  max-height: 90vh;      /* screen ke andar rahe */
  overflow-y: auto;      /* content scroll ho */
}

        .modal-overlay {
  position: fixed;          /* ✅ MOST IMPORTANT */
  top: 0;
  
  left: 0;
  overflow-y:auto;
  
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;            /* sidebar se upar */
}


        .modal {
          background: white;
          padding: 25px;
          border-radius: 10px;
          max-width: 600px;
          margin-top:30%;
          width: 90%;
        }

        .modal pre {
          background: #f4f4f4;
          padding: 15px;
          border-radius: 6px;
          max-height: 400px;
          overflow-y: auto;
        }

        .close-btn {
          background: #dc3545;
          color: white;
          border: none;
          padding: 6px 12px;
          border-radius: 5px;
          cursor: pointer;
          float: right;
          
        }

        .card-actions button:nth-child(3) {
  background: #6c757d;
}

.card-actions button:nth-child(3):hover {
  background: #5a6268;
}


.prescription-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

.prescription-table th,
.prescription-table td {
  border: 1px solid #ccc;
  padding: 6px;
  font-size: 13px;
}

.image-preview img {
  max-width: 120px;
  margin-right: 8px;
  border-radius: 6px;
}
.prescription-table thead {
  display: table-header-group !important;
}
const btnStyle = {
  background: "#05668d",
  color: "#fff",
  border: "none",
  padding: "6px 10px",
  borderRadius: "6px",
  cursor: "pointer",
  marginRight: "8px",
};


@media print {
  body * {
    visibility: hidden;
  }

  .print-area,
  .print-area * {
    visibility: visible;
  }

  .print-area {
    position: absolute;
    inset: 0;
    padding: 20px;
    font-size: 13px;
  }

  .close-btn,
  button {
    display: none !important;
  }

  .prescription-table {
    width: 100%;
    border-collapse: collapse;
  }

  .prescription-table th,
  .prescription-table td {
    border: 1px solid #000;
    padding: 6px;
  }
}

.card {
  display: flex;
   justify-content:end;   

  align-items: center;
  padding: 16px 20px;
  // background: #ffffff;
  border-radius: 10px;
  // box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

/* Search box */
.search-box {
  padding: 10px 14px;
  font-size: 14px;
  border-radius: 6px;
  border: 1px solid #d0d5dd;
  width: 90%;
}

/* Buttons wrapper */
.action-buttons {
  display: flex;
  gap: 12px;
}

/* Primary button */
.create-temp-button {
  padding: 10px 16px;
  border-radius: 6px;
  border: none;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  background-color: #2563eb;
  color: #ffffff;
}

/* Secondary button */
.suggested-temp-button {
  padding: 10px 16px;
  border-radius: 6px;
  border: 1px solid #2563eb;
  background-color: #ffffff;
  color: #2563eb;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}

/* Hover effects */
.create-temp-button:hover {
  background-color: #1e40af;
}

.suggested-temp-button:hover {
  background-color: #eff6ff;
}

/* 📱 Responsive */
@media (max-width: 768px) {
  .card {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    justify-content: flex-end;
    flex-wrap: wrap;
  }
}








        @media (max-width: 768px) {
          .page {
            padding: 20px 12px;
          }
        }

.searchh {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}


.layout {
  display: flex;
  min-height: 100vh;
  background: #f4f9fc;
}

/* Sidebar */
.sidebar-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  height: 100%;
  width: 250px;
  z-index: 999;
  transition: transform 0.35s ease-in-out;
  transform: translateX(-250px);
}

/* 👇 when open */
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

/* Top bar */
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

/* Toggle button */
.toggle-btn {
  background: #186476;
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

/* Page padding below top bar */
.page {
  padding-top: 90px;
}


      `}</style>

      {/* ───────────────── UI ───────────────── */}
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
        
          {/* <div className="back-btn-wrapper">
            <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
            </div> */}

          <h1>
            <FaNotesMedical /> Prescription Library
          </h1>

          {loading && <p>Loading admin templates...</p>}
          <div className="card">
            {/* <input
              className="search-box"
              placeholder="Search templates..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            /> */}

            <div className="action-buttons">
              {/* <button
                className="create-temp-button"
                onClick={() => {
                  setEditForm({
                    templateName: "",
                    system: "",
                    disease: "",
                    tags: [],
                    language: "English",
                    chiefComplaint: "",
                    investigations: "",
                    provisionalDiagnosis: "",
                    finalDiagnosis: "",
                    medicines: [],
                    lifestyleAdvice: {
                      text: "",
                      images: [],
                      pdfs: [],
                    },
                    procedures: "",
                    referrals: "",
                  });

                  setIsCreateModalOpen(true);
                  setIsCreateMode(true) // ✅ ONLY CUSTOM MODAL
                }}
              >
                + Create Custom Template
              </button> */}

              <button
                className="create-temp-button"
                onClick={() => {
                  setSelectedTemplate(null); // 🔥 MOST IMPORTANT LINE
                  setEditForm({
                    templateName: "",
                    system: "",
                    disease: "",
                    tags: [],
                    language: "English",
                    chiefComplaint: "",
                    investigations: "",
                    provisionalDiagnosis: "",
                    finalDiagnosis: "",
                    medicines: [],
                    lifestyleAdvice: {
                      text: "",
                      images: [],
                      pdfs: [],
                    },
                    procedures: "",
                    referrals: "",
                  });

                  setIsSuggestedModalOpen(true); // ✅ ONLY SUGGESTED MODAL
                }}
              >
                Create Doctor Reward Prescription
              </button>
            </div>
          </div>

          <h3 style={{ marginBottom: "12px" }}>Used Templates</h3>

          {!usedTemplates || usedTemplates.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No templates used yet.</p>
            </div>
          ) : (
            <div style={styles.grid}>
              {usedTemplates.map((t) => (
                <div key={t._id} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <h4 style={styles.title}>{t.templateName}</h4>
                    <span style={styles.meta}>
                      {t.system} • {t.disease}
                    </span>
                  </div>

                  <div style={styles.actions}>
                    <button
                      style={styles.previewBtn}
                      onClick={() => handlePreview(t)}
                    >
                      Preview
                    </button>

                    <button
                      style={styles.editBtn}
                      onClick={() => handleEdit(t)}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(t._id)}
                      title="Delete Template"
                      style={{
                        background: "#dc3545",
                        color: "#fff",
                        border: "none",
                        padding: "6px",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h3 style={{ margin: 0 }}>Request Templates</h3>

            <select
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                fontSize: "14px",
                cursor: "pointer",
              }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {" "}
              <option value="">Select status</option>
              {/* <option value="approved">Approved</option> */}
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {!userSuggestedTemplates || userSuggestedTemplates.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No suggested templates yet.</p>
            </div>
          ) : (
            <div style={styles.grid}>
              {userSuggestedTemplates.map((t) => (
                <div key={t._id} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <h4 style={styles.title}>{t.templateName}</h4>
                    <span style={styles.meta}>
                      {t.system} • {t.disease}
                    </span>
                  </div>

                  <div style={styles.actions}>
                    <button
                      style={styles.previewBtn}
                      onClick={() => handlePreview(t)}
                    >
                      Preview
                    </button>

                    <button
                      style={styles.editBtn}
                      onClick={() => handleEditSuggested(t)}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeleteSuggestedTemplate(t._id)}
                      title="Delete Template"
                      style={{
                        background: "#dc3545",
                        color: "#fff",
                        border: "none",
                        padding: "6px",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <h3 style={{ marginBottom: "12px" }}> Favourite Templates</h3>

          {!favouriteTemplates || favouriteTemplates.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No favourite templates yet.</p>
            </div>
          ) : (
            <div style={styles.grid}>
              {favouriteTemplates.map((t) => (
                <div key={t._id} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <h4 style={styles.title}>{t.templateName}</h4>
                    <span style={styles.meta}>
                      {t.system} • {t.disease}
                    </span>
                  </div>

                  <div style={styles.actions}>
                    <button
                      style={styles.previewBtn}
                      onClick={() => handlePreview(t)}
                    >
                      Preview
                    </button>

                    <button
                      style={styles.editBtn}
                      onClick={() => handleEdit(t)}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleFavorite(t)}
                      className="favorite"
                      style={{
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        outline: "none",
                        borderRadius: "5px",
                      }}
                      title="Remove Favourite"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="template-card">
            <div className="searchh">
              <h3>All Templates</h3>

              <div className="">
                <input
                  className="search-box"
                  placeholder="Search templates..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {filteredTemplates.length === 0 ? (
              <p>No templates found.</p>
            ) : (
              <div className="template-grid">
                {filteredTemplates.map((t) => (
                  <div key={t._id} className="template-card-item">
                    <h4>{t.templateName || t.name}</h4>

                    <div className="template-meta">
                      {t.category} • {t.usage}
                    </div>

                    <div className="card-actions">
                      <button onClick={() => handlePreview(t)}>Preview</button>

                      <button onClick={() => handleUse(t)}>Use</button>

                      {/* <button onClick={() => handleEdit(t)}>Edit</button> */}

                      <button
                        className={t.isFavourite ? "favorite" : ""}
                        onClick={() => handleFavorite(t)}
                        title={
                          t.isFavourite ? "Remove Favourite" : "Mark Favourite"
                        }
                      >
                        {t.isFavourite ? "★" : "☆"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        </div>
      </div>










      {isPreviewModalOpen && selectedTemplate && (
        <div className="modal-overlay">
          <div className="modal preview-modal">
            <button
              className="close-btn"
              onClick={() => setIsPreviewModalOpen(false)}
            >
              ✖
            </button>

            {/* ===== HEADER ===== */}
            <h2>{selectedTemplate.templateName}</h2>

            <p>
              <strong>Disease:</strong> {selectedTemplate.disease || "—"}
            </p>
            <p>
              <strong>System:</strong> {selectedTemplate.system || "—"}
            </p>
            <p>
              <strong>Category:</strong> {selectedTemplate.category || "—"}
            </p>
            <p>
              <strong>Usage:</strong> {selectedTemplate.usage || "—"}
            </p>

            <hr />

            {/* ===== CLINICAL HISTORY ===== */}
            <h3>Clinical History</h3>

            <p>
              <strong>Chief Complaint:</strong>
            </p>
            {isEditMode ? (
              <textarea
                value={editForm.chiefComplaint}
                onChange={(e) =>
                  setEditForm({ ...editForm, chiefComplaint: e.target.value })
                }
                rows={3}
                style={{ width: "100%", padding: "8px" }}
              />
            ) : (
              <p style={{ whiteSpace: "pre-line" }}>
                {selectedTemplate.chiefComplaint || "—"}
              </p>
            )}

            <p>
              <strong>Provisional Diagnosis:</strong>
            </p>
            <p>{selectedTemplate.diagnosis?.provisional || "—"}</p>

            <p>
              <strong>Final Diagnosis:</strong>
            </p>
            {isEditMode ? (
              <input
                value={editForm.diagnosis?.final || ""}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    diagnosis: {
                      ...editForm.diagnosis,
                      final: e.target.value,
                    },
                  })
                }
                style={{ width: "100%", padding: "8px" }}
              />
            ) : (
              <p>{selectedTemplate.diagnosis?.final || "—"}</p>
            )}

            <p>
              <strong>Investigations:</strong>
            </p>
            {Array.isArray(selectedTemplate.investigations) &&
            selectedTemplate.investigations.length > 0 ? (
              <ul>
                {selectedTemplate.investigations.map((inv, index) => (
                  <li key={index}>{inv.name}</li>
                ))}
              </ul>
            ) : (
              <p>—</p>
            )}

            <hr />

            {/* ===== PRESCRIPTION ===== */}
            <h3>Prescription</h3>

            <table className="prescription-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Generic Name</th>
                  <th>Brand Name</th>
                  <th>Formulation</th>
                  <th>Route</th>
                  <th>Dose Strength</th>
                  <th>Frequency</th>

                  <th>Timings</th>
                  <th>Duration</th>
                  <th>Instructions</th>
                  {/* <th>Notes</th> */}
                  {isEditMode && <th>Action</th>}
                </tr>
              </thead>

              <tbody>
                {selectedTemplate.medicines?.length > 0 ? (
                  selectedTemplate.medicines.map((m, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{m.medicineName}</td>
                      <td>{m.brandName}</td>
                      <td>{m.form || ""}</td>

                      <td>{m.route}</td>
                      <td>{m.dosage}</td>
                      <td>{m.frequency}</td>
                      <td>{m.timings}</td>
                      <td>{m.duration}</td>

                      <td>{m.instructions}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" style={{ textAlign: "center" }}>
                      No medicines found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <hr />

            {/* ===== LIFESTYLE ADVICE ===== */}
            {/* <h3>Lifestyle Advice</h3>
            <p style={{ whiteSpace: "pre-line" }}>
              {selectedTemplate.lifestyleText|| "—"}
            </p> */}
            <h3>Lifestyle Advice</h3>
            <p style={{ whiteSpace: "pre-line" }}>
              {selectedTemplate.advice || selectedTemplate.lifestyleText || "—"}
            </p>

            {selectedTemplate.lifestyleAdvice?.images?.length > 0 && (
              <div className="image-preview">
                {selectedTemplate.lifestyleAdvice.images.map((img, i) => (
                  <img key={i} src={img} alt={`Advice ${i}`} />
                ))}
              </div>
            )}

            {selectedTemplate.lifestyleAdvice?.pdfs?.length > 0 && (
              <ul>
                {selectedTemplate.lifestyleAdvice.pdfs.map((pdf, i) => (
                  <li key={i}>
                    <a href={pdf} target="_blank" rel="noopener noreferrer">
                      View PDF {i + 1}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <hr />

            <h3>Procedures</h3>
            <p>{selectedTemplate.procedures || "—"}</p>

            <h3>Referrals</h3>
            <p>{selectedTemplate.referrals || "—"}</p>
          </div>
        </div>
      )}

      <CreateTemplateModal
        isOpen={isCreateModalOpen || isEditMode}
        onClose={() => {
          setIsCreateModalOpen(false);
          setIsEditMode(false);
        }}
        editForm={editForm}
        setEditForm={setEditForm}
        addMedicine={addMedicine}
        updateMedicine={updateMedicine}
        removeMedicine={removeMedicine}
        onSave={handleSaveTemplate}
      />
      <CreateSuggestedTemplateModal
        isOpen={isSuggestedModalOpen}
        onClose={() => {
          setIsSuggestedModalOpen(false);
          setSelectedTemplate(null); // ✅ IMPORTANT
        }}
        editForm={editForm}
        setEditForm={setEditForm}
        addMedicine={addMedicine}
        updateMedicine={updateMedicine}
        removeMedicine={removeMedicine}
        onSave={handleSaveSuggestedTemplate}
      />
    </>
  );
};

export default PrescriptionPage;

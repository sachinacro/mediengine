import React, { useState, useEffect, useCallback } from "react";
import {
  FaHeartbeat,
  FaStethoscope,
  FaLungs,
  FaCapsules,
  FaBaby,
  FaAllergies,
  FaNotesMedical,
  FaStar,
  FaBars,
  FaPrint,
  FaWhatsapp,
  FaEnvelope,
  FaEdit,
  FaHeart,
} from "react-icons/fa";
import DoctorSidebar from "./DoctorSidebar";
import axiosInstance from "../utils/axiosInstance";
import { toast, Toaster } from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import debounce from "lodash.debounce";

// Modal Component
const Modal = ({ isOpen, onClose, title, children, width = "750px" }) => {
  if (!isOpen) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0, 0, 0, 0.6)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          padding: "28px",
          borderRadius: "18px",
          maxWidth: width,
          width: "90%",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "relative",
          boxShadow: "0 6px 20px rgba(0,0,0,0.2)",
          animation: "fadeIn 0.3s ease-out",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            background: "none",
            border: "none",
            fontSize: "20px",
            cursor: "pointer",
            color: "#333",
          }}
          onClick={onClose}
        >
          &times;
        </button>
        <h3
          style={{
            fontSize: "22px",
            fontWeight: 600,
            marginBottom: "18px",
            color: "#2b2b2b",
          }}
        >
          {title}
        </h3>
        {children}
      </div>
    </div>
  );
};

const PrescriptionPage = () => {
  const [templates, setTemplates] = useState([]);
  const [myTemplates, setMyTemplates] = useState([]);
  const [usedTemplates, setUsedTemplates] = useState([]);
  const [favoriteTemplates, setFavoriteTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [previewLang, setPreviewLang] = useState("en");
  const [search, setSearch] = useState("");
  const [selectedSystem, setSelectedSystem] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [error, setError] = useState("");
  const [formTemplate, setFormTemplate] = useState({
    _id: null,
    templateName: "",
    disease: "",
    system: "",
    speciality: "",
    usage: "",
    customizedTemplate: "",
    newMedicines: [],
    doctorComments: "",
    chiefComplaints: "",
    hpi: "",
    pastMedicalHistory: "",
    allergies: "",
    vitals: {
      heightCm: "",
      weightKg: "",
      bmi: "",
      bp: "",
      pulse: "",
      temperature: "",
      respiration: "",
      spo2: "",
    },
    investigations: [],
    provisionalDiagnosis: "",
    treatmentPlan: "",
    followUp: { notes: "", nextAppointmentDate: "" },
  });

  

  const { accessToken, user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();

  // Check token and initialize
  useEffect(() => {
    const token = accessToken || localStorage.getItem("token");
    if (!token && location.pathname !== "/Signin") {
      localStorage.setItem("intendedRoute", location.pathname);
      navigate("/Signin");
      toast.error("Authentication required. Please sign in.");
    } else {
      fetchAllData();
    }
  }, [accessToken, location.pathname, navigate]);

  // Fetch all templates
  const fetchAllData = useCallback(async () => {
    if (location.pathname === "/Signin") return;
    const token = accessToken || localStorage.getItem("token");
    if (!token) {
      localStorage.setItem("intendedRoute", location.pathname);
      navigate("/Signin");
      toast.error("Authentication required. Please sign in.");
      return;
    }

    setLoading(true);
    try {
      const [templatesRes, myTemplatesRes, usedTemplatesRes, favoritesRes] =
        await Promise.all([
          axiosInstance.get("/api/admin/templates").catch((err) => ({
            error: err,
            data: { success: false, data: [] },
          })),
          axiosInstance.get("/api/doctor/prescriptions").catch((err) => ({
            error: err,
            data: { success: false, data: [] },
          })),
          axiosInstance.get("/api/doctor/prescriptions").catch((err) => ({
            error: err,
            data: { success: false, data: [] },
          })),
          axiosInstance
            .get("/api/doctor/prescriptions/templates/favorites")
            .catch((err) => ({
              error: err,
              data: { success: false, data: [] },
            })),
        ]);

      console.log("data logs ", templatesRes.data);

      if (templatesRes.data.success) {
        setTemplates(
          templatesRes.data.data.map((t) => ({ ...t, isFavorite: false }))
        );
      } else {
        console.warn("Templates response invalid:", templatesRes.data);
      }

      if (myTemplatesRes.data.success) {
        const doctorId = user?._id || "68f07cc1b6c77201a09fe27a";
        const myTemplates = myTemplatesRes.data.data.filter(
          (t) => t.createdBy?._id === doctorId
        );
        setMyTemplates(myTemplates);
      } else {
        console.warn("My Templates response invalid:", myTemplatesRes.data);
      }

      if (usedTemplatesRes.data.success) {
        setUsedTemplates(usedTemplatesRes.data.data);
      } else {
        console.warn("Used Templates response invalid:", usedTemplatesRes.data);
      }

      if (favoritesRes.data.success) {
        setFavoriteTemplates(favoritesRes.data.data);
      } else {
        console.warn("Favorites response invalid:", favoritesRes.data);
      }

      if (
        templatesRes.data.data.length === 0 &&
        myTemplatesRes.data.data.length === 0
      ) {
        console.warn("No templates found");
        toast("No templates available. Please create a new template.", {
          style: {
            background: "#fff3cd",
            color: "#856404",
            border: "1px solid #ffeeba",
          },
          icon: "⚠️",
        });
      }
    } catch (err) {
      const message =
        err.response?.data?.error || "Unexpected error fetching data";
      console.error("FetchAllData error:", {
        status: err.response?.status,
        message,
        response: err.response?.data,
      });
      if (message.includes("Authentication")) {
        setError(message);
        toast.error(message);
      } else {
        toast("Some data could not be fetched. Please try again later.", {
          style: {
            background: "#fff3cd",
            color: "#856404",
            border: "1px solid #ffeeba",
          },
          icon: "⚠️",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [accessToken, location.pathname, user?._id, navigate]);

  // Debounced search handler
  const debouncedSetSearch = useCallback(
    debounce((value) => setSearch(value), 300),
    []
  );

  // Helper function to get template display name
  const getTemplateDisplayName = (template) => {
    return (
      template?.templateName ||
      template?.provisionalDiagnosis ||
      template?.disease ||
      template?.templateUsed?.disease ||
      "Custom Template"
    );
  };

  // Render Preview
  const renderPreview = (tmpl) => {
    if (!tmpl) return "<p>No template selected</p>";
    const content = Array.isArray(tmpl.templates)
      ? tmpl.templates.find((t) => t.language === previewLang) ||
        tmpl.templates[0]
      : {
          treatmentPlan: { prescription: tmpl.customizedMedicines || [] },
          clinicalHistory: {
            chiefComplaint: tmpl.chiefComplaints || "",
            hpi: tmpl.hpi || "",
            pastMedicalHistory: tmpl.pastMedicalHistory || "",
            allergies: tmpl.allergies || "",
          },
        };
    if (!content) return "<p>No content available</p>";
    const { clinicalHistory = {}, treatmentPlan = {} } = content;
    const sanitize = (str) =>
      str ? String(str).replace(/</g, "&lt;").replace(/>/g, "&gt;") : "";
    return `
      <div style="font-family: 'Segoe UI', sans-serif; max-width: 800px; margin: 20px auto; padding: 30px; border: 3px solid #05668d; border-radius: 16px; background: #f8fdff; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #0288d1; font-size: 28px; margin: 0;">${sanitize(
            getTemplateDisplayName(tmpl)
          )}</h2>
          <p style="color: #555; margin: 5px 0;">
            <strong>System:</strong> ${sanitize(tmpl.system || "N/A")} |
            <strong>Date:</strong> ${new Date().toLocaleDateString()}
          </p>
        </div>
        ${
          clinicalHistory.chiefComplaint || tmpl.chiefComplaints
            ? `
          <div style="background: #e3f2fd; padding: 15px; border-radius: 10px; margin: 15px 0;">
            <h3 style="color: #1565c0; margin: 0 0 10px 0;">Chief Complaint</h3>
            <p>${sanitize(
              clinicalHistory.chiefComplaint || tmpl.chiefComplaints
            )}</p>
          </div>
        `
            : ""
        }
        ${
          clinicalHistory.hpi || tmpl.hpi
            ? `
          <div style="background: #e3f2fd; padding: 15px; border-radius: 10px; margin: 15px 0;">
            <h3 style="color: #1565c0; margin: 0 0 10px 0;">History of Present Illness</h3>
            <p>${sanitize(clinicalHistory.hpi || tmpl.hpi)}</p>
          </div>
        `
            : ""
        }
        ${
          clinicalHistory.pastMedicalHistory || tmpl.pastMedicalHistory
            ? `
          <div style="background: #e3f2fd; padding: 15px; border-radius: 10px; margin: 15px 0;">
            <h3 style="color: #1565c0; margin: 0 0 10px 0;">Past Medical History</h3>
            <p>${sanitize(
              clinicalHistory.pastMedicalHistory || tmpl.pastMedicalHistory
            )}</p>
          </div>
        `
            : ""
        }
        ${
          clinicalHistory.allergies || tmpl.allergies
            ? `
          <div style="background: #e3f2fd; padding: 15px; border-radius: 10px; margin: 15px 0;">
            <h3 style="color: #1565c0; margin: 0 0 10px 0;">Allergies</h3>
            <p>${sanitize(clinicalHistory.allergies || tmpl.allergies)}</p>
          </div>
        `
            : ""
        }
        ${
          tmpl.vitals && Object.values(tmpl.vitals).some((v) => v)
            ? `
          <div style="background: #e3f2fd; padding: 15px; border-radius: 10px; margin: 15px 0;">
            <h3 style="color: #1565c0; margin: 0 0 10px 0;">Vitals</h3>
            <p>
              ${
                tmpl.vitals.heightCm
                  ? `Height: ${sanitize(tmpl.vitals.heightCm)} cm<br>`
                  : ""
              }
              ${
                tmpl.vitals.weightKg
                  ? `Weight: ${sanitize(tmpl.vitals.weightKg)} kg<br>`
                  : ""
              }
              ${tmpl.vitals.bmi ? `BMI: ${sanitize(tmpl.vitals.bmi)}<br>` : ""}
              ${tmpl.vitals.bp ? `BP: ${sanitize(tmpl.vitals.bp)}<br>` : ""}
              ${
                tmpl.vitals.pulse
                  ? `Pulse: ${sanitize(tmpl.vitals.pulse)}<br>`
                  : ""
              }
              ${
                tmpl.vitals.temperature
                  ? `Temperature: ${sanitize(tmpl.vitals.temperature)}°F<br>`
                  : ""
              }
              ${
                tmpl.vitals.respiration
                  ? `Respiration: ${sanitize(tmpl.vitals.respiration)}<br>`
                  : ""
              }
              ${
                tmpl.vitals.spo2
                  ? `SpO2: ${sanitize(tmpl.vitals.spo2)}%<br>`
                  : ""
              }
            </p>
          </div>
        `
            : ""
        }
        ${
          treatmentPlan.lifestyleAdvice || tmpl.followUp?.notes
            ? `
          <div style="background: #e8f5e8; padding: 15px; border-radius: 10px; margin: 15px 0;">
            <h3 style="color: #2e7d32; margin: 0 0 10px 0;">Lifestyle Advice</h3>
            <p style="white-space: pre-line;">${sanitize(
              (
                treatmentPlan.lifestyleAdvice?.text ||
                tmpl.followUp?.notes ||
                ""
              ).replace(/\n/g, "<br>")
            )}</p>
          </div>
        `
            : ""
        }
        <h3 style="color: #05668d; border-bottom: 2px solid #0288d1; padding-bottom: 8px;">Prescription</h3>
        <table style="width: 100%; border-collapse: collapse; margin: 15px 0;">
          <thead>
            <tr style="background: #05668d; color: white;">
              <th style="padding: 12px; text-align: left;">Brand</th>
              <th style="padding: 12px; text-align: left;">Generic</th>
              <th style="padding: 12px; text-align: left;">Dose</th>
              <th style="padding: 12px; text-align: left;">Frequency</th>
              <th style="padding: 12px; text-align: left;">Notes</th>
            </tr>
          </thead>
          <tbody>
            ${
              treatmentPlan.prescription
                ?.map(
                  (m) => `
              <tr style="border-bottom: 1px solid #ddd;">
                <td style="padding: 10px;">${sanitize(m.brandName || "-")}</td>
                <td style="padding: 10px;">${sanitize(
                  m.genericName || m.name || m.medicineName
                )}</td>
                <td style="padding: 10px;">${sanitize(m.dose || m.dosage)}</td>
                <td style="padding: 10px;">${sanitize(
                  m.timings || m.frequency
                )}</td>
                <td style="padding: 10px; font-size: 0.9em;">${sanitize(
                  m.notes || ""
                )}</td>
              </tr>
            `
                )
                .join("") ||
              tmpl.customizedMedicines
                ?.map(
                  (m) => `
              <tr style="border-bottom: 1px solid #ddd;">
                <td style="padding: 10px;">${sanitize("-")}</td>
                <td style="padding: 10px;">${sanitize(m.name)}</td>
                <td style="padding: 10px;">${sanitize(m.dosage)}</td>
                <td style="padding: 10px;">${sanitize(m.frequency)}</td>
                <td style="padding: 10px;">${sanitize(m.notes || "")}</td>
              </tr>
            `
                )
                .join("") ||
              "<tr><td colspan='5' style='text-align: center; padding: 20px; color: #999;'>No medicines prescribed</td></tr>"
            }
          </tbody>
        </table>
        ${
          treatmentPlan.provisionalDiagnosis || tmpl.provisionalDiagnosis
            ? `
          <p><strong>Provisional Diagnosis:</strong> ${sanitize(
            treatmentPlan.provisionalDiagnosis ||
              tmpl.provisionalDiagnosis ||
              "N/A"
          )}</p>
        `
            : ""
        }
        ${
          treatmentPlan.referrals
            ? `
          <p><strong>Referrals:</strong> ${sanitize(
            treatmentPlan.referrals
          )}</p>
        `
            : ""
        }
        ${
          tmpl.doctorComments
            ? `
          <p style="background: #fff3e0; padding: 12px; border-radius: 8px; margin-top: 20px;">
            <strong>Doctor Notes:</strong> ${sanitize(tmpl.doctorComments)}
          </p>
        `
            : ""
        }
        <hr style="margin: 30px 0; border: 1px dashed #0288d1;">
        <p style="text-align: center; color: #666; font-size: 13px;">
          Generated via <strong>MediScript Pro</strong> • ${new Date().toLocaleString()}
        </p>
      </div>
    `;
  };

  // Use Template
  const handleUse = async (template) => {
    try {
      const payload = {
        uhid: "KH,-2025-0001",
        chiefComplaints: template.chiefComplaints || "Not specified",
        hpi: template.hpi || "Not specified",
        pastMedicalHistory: template.pastMedicalHistory || "None",
        allergies: template.allergies || "None",
        vitals: template.vitals || {
          heightCm: 0,
          weightKg: 0,
          bmi: 0,
          bp: "0/0",
          pulse: 0,
          temperature: 0,
          respiration: 0,
          spo2: 0,
        },
        investigations:
          template.investigations?.map((item) => ({
            name: item.name || item,
          })) || [],
        provisionalDiagnosis: template.provisionalDiagnosis || "Not specified",
        treatmentPlan: template.treatmentPlan || "Not specified",
        followUp: template.followUp || { notes: "", nextAppointmentDate: "" },
        templateUsed: template._id,
        customizedTemplate: template.customizedTemplate || "",
        customizedMedicines: template.customizedMedicines || [],
        doctorComments: template.doctorComments || "",
      };
      const clinicId = localStorage.getItem("selectedClinicId");
      const res = await axiosInstance.post(
        "/api/doctor/prescriptions",
        payload,
        {
          params: { clinicId },
        }
      );
      if (res.data.success) {
        toast.success("Template used! Draft created.");
        setSelectedTemplate(res.data.data);
        fetchAllData();
      } else {
        throw new Error(res.data.error || "Response not successful");
      }
    } catch (err) {
      const message = err.response?.data?.error || "Error using template";
      console.error("Use template error:", {
        status: err.response?.status,
        message,
        response: err.response?.data,
      });
      toast.error(message);
    }
  };

  // Toggle Favorite
  const handleFavorite = async (template) => {
    try {
      const res = await axiosInstance.patch(
        `/api/doctor/prescriptions/templates/${template._id}/favourite`,
        {}
      );
      if (res.data.success) {
        toast.success(
          template.isFavorite
            ? "Removed from favorites"
            : "Added to favorites ❤️"
        );
        setFavoriteTemplates((prev) => {
          if (template.isFavorite) {
            return prev.filter((f) => f._id !== template._id);
          }
          return [
            ...prev.filter((f) => f._id !== res.data.data._id),
            res.data.data,
          ];
        });
        setTemplates((prev) =>
          prev.map((t) =>
            t._id === template._id ? { ...t, isFavorite: !t.isFavorite } : t
          )
        );
        fetchAllData();
      } else {
        throw new Error(res.data.error || "Response not successful");
      }
    } catch (err) {
      const message = err.response?.data?.error || "Error favoriting template";
      console.error("Favorite template error:", {
        status: err.response?.status,
        message,
        response: err.response?.data,
      });
      toast.error(message);
    }
  };

  // Open Form for Edit
  const handleEdit = (template) => {
    setFormTemplate({
      _id: template._id || null,
      templateName: template.templateName || "",
      disease: template.disease || template.provisionalDiagnosis || "",
      system: template.system || "",
      speciality: template.createdBy?.specialization || "",
      usage: template.usage || "",
      customizedTemplate: template.customizedTemplate || "",
      newMedicines: template.customizedMedicines || [],
      doctorComments: template.doctorComments || "",
      chiefComplaints: template.chiefComplaints || "",
      hpi: template.hpi || "",
      pastMedicalHistory: template.pastMedicalHistory || "",
      allergies: template.allergies || "",
      vitals: template.vitals || {
        heightCm: "",
        weightKg: "",
        bmi: "",
        bp: "",
        pulse: "",
        temperature: "",
        respiration: "",
        spo2: "",
      },
      investigations: template.investigations || [],
      provisionalDiagnosis: template.provisionalDiagnosis || "",
      treatmentPlan: template.treatmentPlan || "",
      followUp: template.followUp || { notes: "", nextAppointmentDate: "" },
    });
    setIsEditMode(true);
    setShowForm(true);
  };

  // Open Form for Create
  const handleCreate = () => {
    setFormTemplate({
      _id: null,
      templateName: "",
      disease: "",
      system: "",
      speciality: "",
      usage: "",
      customizedTemplate: "",
      newMedicines: [],
      doctorComments: "",
      chiefComplaints: "",
      hpi: "",
      pastMedicalHistory: "",
      allergies: "",
      vitals: {
        heightCm: "",
        weightKg: "",
        bmi: "",
        bp: "",
        pulse: "",
        temperature: "",
        respiration: "",
        spo2: "",
      },
      investigations: [],
      provisionalDiagnosis: "",
      treatmentPlan: "",
      followUp: { notes: "", nextAppointmentDate: "" },
    });
    setIsEditMode(false);
    setShowForm(true);
  };

  // Add Medicine
  const addMedicine = () => {
    setFormTemplate((prev) => ({
      ...prev,
      newMedicines: [
        ...prev.newMedicines,
        { name: "", dosage: "", frequency: "" },
      ],
    }));
  };

  // Update Medicine
  const updateMedicine = (index, field, value) => {
    const updated = [...formTemplate.newMedicines];
    updated[index] = { ...updated[index], [field]: value };
    setFormTemplate((prev) => ({ ...prev, newMedicines: updated }));
  };

  // Remove Medicine
  const removeMedicine = (index) => {
    setFormTemplate((prev) => ({
      ...prev,
      newMedicines: prev.newMedicines.filter((_, i) => i !== index),
    }));
  };

  // Update Form Field
  const updateFormField = (field, value) => {
    if (field === "investigations") {
      const investigations = value
        .split(", ")
        .filter(Boolean)
        .map((item) => ({ name: item }));
      setFormTemplate((prev) => ({ ...prev, investigations }));
    } else {
      setFormTemplate((prev) => ({ ...prev, [field]: value }));
    }
  };

  // Save Form (Create or Edit)
  const saveForm = async () => {
    try {
      if (
        !formTemplate.templateName ||
        !formTemplate.disease ||
        !formTemplate.system
      ) {
        const message = "Template Name, Disease, and System are required.";
        console.error("Validation error:", message);
        toast.error(message);
        return;
      }

      const payload = {
        uhid: "KH,-2025-0001",
        updatedTemplate:
          formTemplate.customizedTemplate || "Customized by doctor",
        customMedicines: formTemplate.newMedicines.filter(
          (m) => m.name && m.dosage && m.frequency
        ),
        comments: formTemplate.doctorComments,
        templateName: formTemplate.templateName,
        disease: formTemplate.disease,
        system: formTemplate.system,
        speciality: formTemplate.speciality,
        usage: formTemplate.usage,
        chiefComplaints: formTemplate.chiefComplaints,
        hpi: formTemplate.hpi,
        pastMedicalHistory: formTemplate.pastMedicalHistory,
        allergies: formTemplate.allergies,
        vitals: formTemplate.vitals,
        investigations: formTemplate.investigations,
        provisionalDiagnosis: formTemplate.provisionalDiagnosis,
        treatmentPlan: formTemplate.treatmentPlan,
        followUp: formTemplate.followUp,
      };
      console.log("Saving template with payload:", payload);

      let res;
      if (formTemplate._id) {
        res = await axiosInstance.patch(
          `/api/doctor/prescriptions/templates/${formTemplate._id}/edit`,
          payload
        );
      } else {
        res = await axiosInstance.post("/api/doctor/prescriptions", payload);
      }
      if (res.data.success) {
        toast.success(
          formTemplate._id ? "Template updated!" : "Template created!"
        );
        setShowForm(false);
        setFormTemplate({
          _id: null,
          templateName: "",
          disease: "",
          system: "",
          speciality: "",
          usage: "",
          customizedTemplate: "",
          newMedicines: [],
          doctorComments: "",
          chiefComplaints: "",
          hpi: "",
          pastMedicalHistory: "",
          allergies: "",
          vitals: {
            heightCm: "",
            weightKg: "",
            bmi: "",
            bp: "",
            pulse: "",
            temperature: "",
            respiration: "",
            spo2: "",
          },
          investigations: [],
          provisionalDiagnosis: "",
          treatmentPlan: "",
          followUp: { notes: "", nextAppointmentDate: "" },
        });
        fetchAllData();
      } else {
        throw new Error(res.data.error || "Response not successful");
      }
    } catch (err) {
      const message = err.response?.data?.error || "Error saving template";
      console.error("Save form error:", {
        status: err.response?.status,
        message,
        response: err.response?.data,
      });
      toast.error(message);
    }
  };

  // Print Template
  const handlePrint = (tmpl) => {
    if (!tmpl) {
      toast.error("No template selected for printing.");
      return;
    }
    const content = renderPreview(tmpl);
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(
        `<html><head><title>Prescription</title></head><body>${content}</body></html>`
      );
      win.document.close();
      win.print();
    } else {
      toast.error("Unable to open print window.");
    }
  };

  // Placeholder for WhatsApp sharing
  const handleWhatsApp = (tmpl) => {
    if (!tmpl) {
      toast.error("No template selected for sharing.");
      return;
    }
    toast(
      "WhatsApp sharing not implemented yet. Use Web Share API or backend endpoint.",
      {
        style: {
          background: "#fff3cd",
          color: "#856404",
          border: "1px solid #ffeeba",
        },
        icon: "⚠️",
      }
    );
  };

  // Placeholder for Email sharing
  const handleEmail = (tmpl) => {
    if (!tmpl) {
      toast.error("No template selected for sharing.");
      return;
    }
    toast(
      "Email sharing not implemented yet. Use backend endpoint for email.",
      {
        style: {
          background: "#fff3cd",
          color: "#856404",
          border: "1px solid #ffeeba",
        },
        icon: "⚠️",
      }
    );
  };

  useEffect(() => {
    console.log("templatestemplatestemplates_____________________", templates);
  }, [templates]);

  // Filter templates
  const filteredTemplates = templates.filter((t) => {
    const lowerSearch = search.toLowerCase();
    return (
      t.templateName?.toLowerCase().includes(lowerSearch) ||
      t.disease?.toLowerCase().includes(lowerSearch) ||
      t.usage?.toLowerCase().includes(lowerSearch) ||
      t.system?.toLowerCase().includes(lowerSearch) ||
      t.speciality?.toLowerCase().includes(lowerSearch) ||
      t.tags?.some((tag) => tag.toLowerCase().includes(lowerSearch)) ||
      t.doctorComments?.toLowerCase().includes(lowerSearch) ||
      t.provisionalDiagnosis?.toLowerCase().includes(lowerSearch) ||
      t.chiefComplaints?.toLowerCase().includes(lowerSearch) ||
      t.templateUsed?.disease?.toLowerCase().includes(lowerSearch)
    );
  });

  const systems = [...new Set(templates.map((t) => t.system).filter(Boolean))];

  return (
    <>
      <Toaster position="top-right" />
      <style jsx>{`
        .layout {
          display: flex;
          min-height: 100vh;
        }
        .page {
          padding: 40px 24px;
          font-family: "Segoe UI", sans-serif;
          background: linear-gradient(to right, #f8fbfd, #eef6fa);
          color: #2c3e50;
          flex: 1;
          transition: margin-left 0.3s ease;
          margin-left: ${isSidebarOpen ? "250px" : "0"};
        }
        .toggle-button {
          position: fixed;
          top: 20px;
          right: 20px;
          background: #186476;
          color: white;
          border: none;
          border-radius: 50%;
          padding: 12px;
          cursor: pointer;
          z-index: 1000;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        }
        h1 {
          font-size: 2.8rem;
          text-align: center;
          color: #03678f;
          margin-bottom: 30px;
        }
        .card {
          background: white;
          padding: 25px;
          border-radius: 16px;
          margin-bottom: 25px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
          transition: all 0.3s;
        }
        .card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
        }
        .template-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 20px;
        }
        .template-item {
          border: 1px solid #ddd;
          border-radius: 12px;
          padding: 16px;
          background: #fafafa;
          transition: all 0.2s;
        }
        .template-item:hover {
          background: #f0f9fb;
          border-color: #0288d1;
        }
        .action-btn {
          padding: 8px 12px;
          margin: 5px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9em;
        }
        .btn-use {
          background: #4caf50;
          color: white;
        }
        .btn-fav {
          background: #ff9800;
          color: white;
        }
        .btn-edit {
          background: #2196f3;
          color: white;
        }
        .btn-preview {
          background: #9c27b0;
          color: white;
        }
        .error-message {
          background: #ffebee;
          color: #c62828;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
          text-align: center;
        }
        .edit-template-container {
          background: #ffffff;
          max-width: 600px;
          margin: 0 auto;
          padding: 0 10px;
        }
        .edit-template-container label {
          font-weight: 600;
          font-size: 14px;
          margin-top: 16px;
          display: block;
          color: #004d47;
        }
        .edit-template-container textarea {
          height: 80px;
          resize: vertical;
        }
        .edit-template-container input:focus,
        .edit-template-container textarea:focus {
          border-color: #009688;
          background: #ffffff;
          box-shadow: 0 0 10px rgba(0, 150, 136, 0.25);
          outline: none;
        }
        .medicine-row input {
          padding: 9px 12px;
          font-size: 13px;
          border-radius: 10px;
        }
        .edit-template-container textarea,
        .edit-template-container input {
          width: 100%;
          padding: 10px 14px;
          border-radius: 10px;
          border: 1.4px solid #d8e5e3;
          font-size: 13.5px;
          background: #f6fffe;
          transition: 0.3s;
          display: block;
        }
        .edit-template-container textarea:focus,
        .edit-template-container input:focus {
          border-color: #009688;
          background: #ffffff;
          box-shadow: 0 0 12px rgba(0, 150, 136, 0.25);
          outline: none;
        }
        .medicine-row {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          padding: 16px;
          border: 1.5px solid #d9efec;
          border-radius: 14px;
          background: rgba(240, 255, 253, 0.8);
          margin-bottom: 14px;
          transition: 0.3s;
        }
        .medicine-row:hover {
          box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);
          border-color: #bfe8e2;
          background: #f2fffd;
        }
        .medicine-row input {
          flex: 1;
        }
        .remove-btn {
          background: linear-gradient(145deg, #ff6b6b, #e84141);
          border: none;
          color: #fff;
          border-radius: 8px;
          padding: 9px 13px;
          cursor: pointer;
          transition: 0.25s;
          font-size: 13px;
          white-space: nowrap;
          box-shadow: 0 4px 10px rgba(255, 100, 100, 0.25);
        }
        .remove-btn:hover {
          transform: scale(1.05);
          background: linear-gradient(145deg, #e84141, #cc2d2d);
        }
        .btn-add {
          background: linear-gradient(135deg, #00b7a0, #008b7f);
          color: #fff;
          padding: 10px 16px;
          border-radius: 12px;
          font-size: 14px;
          border: none;
          cursor: pointer;
          margin-top: 12px;
          font-weight: 600;
          box-shadow: 0 5px 14px rgba(0, 150, 136, 0.35);
          transition: 0.3s;
        }
        .btn-add:hover {
          transform: translateY(-2px);
          background: linear-gradient(135deg, #009e8a, #00796f);
        }
        .action-row {
          display: flex;
          justify-content: flex-end;
          gap: 18px;
          margin-top: 36px;
        }
        .btn-cancel,
        .btn-submit {
          padding: 12px 28px;
          font-size: 14px;
          border-radius: 40px;
          border: none;
          cursor: pointer;
          transition: 0.35s;
          font-weight: 600;
          letter-spacing: 0.3px;
        }
        .btn-cancel {
          background: #ececec;
          color: #333;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
        }
        .btn-cancel:hover {
          background: #d9d9d9;
          transform: translateY(-2px);
        }
        .btn-submit {
          background: linear-gradient(135deg, #009688, #00695c);
          color: #fff;
          box-shadow: 0 6px 16px rgba(0, 150, 136, 0.45);
        }
        .btn-submit:hover {
          background: linear-gradient(135deg, #00887a, #00584e);
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(0, 150, 136, 0.55);
        }
      `}</style>
      <div className="layout">
        {isSidebarOpen && <DoctorSidebar />}
        <div className="page">
          <button
            className="toggle-button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <FaBars size={24} />
          </button>
          <h1>
            <FaNotesMedical /> Prescription Template Library
          </h1>
          {error.includes("Authentication") && (
            <div className="error-message">
              {error}
              <button
                style={{
                  marginLeft: "10px",
                  padding: "8px 16px",
                  background: "#2196f3",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                }}
                onClick={() => fetchAllData()}
              >
                Retry
              </button>
            </div>
          )}
          <div className="card">
            <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Search templates by name, disease, usage..."
                value={search}
                onChange={(e) => debouncedSetSearch(e.target.value)}
                style={{
                  flex: 1,
                  minWidth: "300px",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                }}
              />
              <select
                value={selectedSystem}
                onChange={(e) => setSelectedSystem(e.target.value)}
                style={{
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                }}
              >
                <option value="">All Systems</option>
                {systems.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                onClick={handleCreate}
                className="action-btn"
                style={{ background: "#4caf50", color: "white" }}
              >
                Create New Template
              </button>
            </div>
          </div>
          {/* Modal for Create/Edit Form */}
          <Modal
            isOpen={showForm}
            onClose={() => setShowForm(false)}
            title={`${isEditMode ? "Edit" : "Create"} Template: ${
              formTemplate.templateName || "New Template"
            }`}
            width="750px"
          >
            <div className="edit-template-container">
              <label>Template Name</label>
              <input
                value={formTemplate.templateName}
                onChange={(e) =>
                  updateFormField("templateName", e.target.value)
                }
                placeholder="Enter template name..."
              />
              <label>Disease</label>
              <input
                value={formTemplate.disease}
                onChange={(e) => updateFormField("disease", e.target.value)}
                placeholder="Enter disease..."
              />
              <label>System</label>
              <input
                value={formTemplate.system}
                onChange={(e) => updateFormField("system", e.target.value)}
                placeholder="Enter system (e.g., Cardiovascular)..."
              />
              <label>Speciality</label>
              <input
                value={formTemplate.speciality}
                onChange={(e) => updateFormField("speciality", e.target.value)}
                placeholder="Enter speciality..."
              />
              <label>Usage</label>
              <input
                value={formTemplate.usage}
                onChange={(e) => updateFormField("usage", e.target.value)}
                placeholder="Enter usage..."
              />
              <label>Chief Complaints</label>
              <textarea
                value={formTemplate.chiefComplaints}
                onChange={(e) =>
                  updateFormField("chiefComplaints", e.target.value)
                }
                placeholder="Enter chief complaints..."
              />
              <label>History of Present Illness</label>
              <textarea
                value={formTemplate.hpi}
                onChange={(e) => updateFormField("hpi", e.target.value)}
                placeholder="Enter history of present illness..."
              />
              <label>Past Medical History</label>
              <textarea
                value={formTemplate.pastMedicalHistory}
                onChange={(e) =>
                  updateFormField("pastMedicalHistory", e.target.value)
                }
                placeholder="Enter past medical history..."
              />
              <label>Allergies</label>
              <textarea
                value={formTemplate.allergies}
                onChange={(e) => updateFormField("allergies", e.target.value)}
                placeholder="Enter allergies..."
              />
              <label>Vitals</label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <input
                  value={formTemplate.vitals.heightCm}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, heightCm: e.target.value },
                    }))
                  }
                  placeholder="Height (cm)"
                  type="number"
                />
                <input
                  value={formTemplate.vitals.weightKg}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, weightKg: e.target.value },
                    }))
                  }
                  placeholder="Weight (kg)"
                  type="number"
                />
                <input
                  value={formTemplate.vitals.bmi}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, bmi: e.target.value },
                    }))
                  }
                  placeholder="BMI"
                  type="number"
                />
                <input
                  value={formTemplate.vitals.bp}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, bp: e.target.value },
                    }))
                  }
                  placeholder="Blood Pressure (e.g., 120/80)"
                />
                <input
                  value={formTemplate.vitals.pulse}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, pulse: e.target.value },
                    }))
                  }
                  placeholder="Pulse"
                  type="number"
                />
                <input
                  value={formTemplate.vitals.temperature}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, temperature: e.target.value },
                    }))
                  }
                  placeholder="Temperature (°F)"
                  type="number"
                />
                <input
                  value={formTemplate.vitals.respiration}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, respiration: e.target.value },
                    }))
                  }
                  placeholder="Respiration"
                  type="number"
                />
                <input
                  value={formTemplate.vitals.spo2}
                  onChange={(e) =>
                    setFormTemplate((prev) => ({
                      ...prev,
                      vitals: { ...prev.vitals, spo2: e.target.value },
                    }))
                  }
                  placeholder="SpO2 (%)"
                  type="number"
                />
              </div>
              <label>Investigations</label>
              <textarea
                value={formTemplate.investigations
                  .map((item) => item.name)
                  .join(", ")}
                onChange={(e) =>
                  updateFormField("investigations", e.target.value)
                }
                placeholder="Enter investigations (comma-separated, e.g., CBC, X-Ray)..."
              />
              <label>Provisional Diagnosis</label>
              <textarea
                value={formTemplate.provisionalDiagnosis}
                onChange={(e) =>
                  updateFormField("provisionalDiagnosis", e.target.value)
                }
                placeholder="Enter provisional diagnosis..."
              />
              <label>Treatment Plan</label>
              <textarea
                value={formTemplate.treatmentPlan}
                onChange={(e) =>
                  updateFormField("treatmentPlan", e.target.value)
                }
                placeholder="Enter treatment plan..."
              />
              <label>Follow-Up Notes</label>
              <textarea
                value={formTemplate.followUp.notes}
                onChange={(e) =>
                  setFormTemplate((prev) => ({
                    ...prev,
                    followUp: { ...prev.followUp, notes: e.target.value },
                  }))
                }
                placeholder="Enter follow-up notes..."
              />
              <label>Next Appointment Date</label>
              <input
                value={formTemplate.followUp.nextAppointmentDate}
                onChange={(e) =>
                  setFormTemplate((prev) => ({
                    ...prev,
                    followUp: {
                      ...prev.followUp,
                      nextAppointmentDate: e.target.value,
                    },
                  }))
                }
                placeholder="Enter next appointment date..."
                type="date"
              />
              <label>Customized Template</label>
              <textarea
                value={formTemplate.customizedTemplate}
                onChange={(e) =>
                  updateFormField("customizedTemplate", e.target.value)
                }
                placeholder="Enter customized template..."
              />
              <label>Doctor Comments</label>
              <textarea
                value={formTemplate.doctorComments}
                onChange={(e) =>
                  updateFormField("doctorComments", e.target.value)
                }
                placeholder="Enter doctor comments..."
              />
              <label>Medicines</label>
              {formTemplate.newMedicines.map((medicine, index) => (
                <div key={index} className="medicine-row">
                  <input
                    value={medicine.name}
                    onChange={(e) =>
                      updateMedicine(index, "name", e.target.value)
                    }
                    placeholder="Medicine Name"
                  />
                  <input
                    value={medicine.dosage}
                    onChange={(e) =>
                      updateMedicine(index, "dosage", e.target.value)
                    }
                    placeholder="Dosage"
                  />
                  <input
                    value={medicine.frequency}
                    onChange={(e) =>
                      updateMedicine(index, "frequency", e.target.value)
                    }
                    placeholder="Frequency"
                  />
                  <button
                    className="remove-btn"
                    onClick={() => removeMedicine(index)}
                  >
                    Remove
                  </button>
                </div>
              ))} 
              <button className="btn-add" onClick={addMedicine}>
                Add Medicine
              </button>
              <div className="action-row">
                <button
                  className="btn-cancel"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button className="btn-submit" onClick={saveForm}>
                  {isEditMode ? "Update" : "Create"} Template
                </button>
              </div>
            </div>
          </Modal>
          {/* Used Templates */}
          {loading ? (
            <div
              style={{ textAlign: "center", padding: "50px", color: "#555" }}
            >
              Loading templates...
            </div>
          ) : (
            <>
              <div className="card">
                <h2
                  style={{
                    fontSize: "1.8rem",
                    color: "#03678f",
                    marginBottom: "20px",
                  }}
                >
                  Used Templates
                </h2>
                {usedTemplates.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#999" }}>
                    No used templates found.
                  </p>
                ) : (
                  <div className="template-grid">
                    {usedTemplates
                      .filter(
                        (t) => !selectedSystem || t.system === selectedSystem
                      )
                      .map((template) => (
                        <div key={template._id} className="template-item">
                          <h3
                            style={{
                              fontSize: "1.2rem",
                              color: "#2c3e50",
                              marginBottom: "10px",
                            }}
                          >
                            {getTemplateDisplayName(template)}
                          </h3>
                          <p style={{ color: "#555", marginBottom: "5px" }}>
                            <strong>Disease:</strong>{" "}
                            {template.disease ||
                              template.provisionalDiagnosis ||
                              "N/A"}
                          </p>
                          <p style={{ color: "#555", marginBottom: "5px" }}>
                            <strong>System:</strong> {template.system || "N/A"}
                          </p>
                          <p style={{ color: "#555", marginBottom: "10px" }}>
                            <strong>Speciality:</strong>{" "}
                            {template.speciality ||
                              template.createdBy?.specialization ||
                              "N/A"}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "8px",
                            }}
                          >
                            <button
                              className="action-btn btn-use"
                              onClick={() => handleUse(template)}
                            >
                              <FaNotesMedical /> Use
                            </button>
                            <button
                              className="action-btn btn-fav"
                              onClick={() => handleFavorite(template)}
                            >
                              <FaStar />{" "}
                              {favoriteTemplates.some(
                                (f) => f._id === template._id
                              )
                                ? "Unfavorite"
                                : "Favorite"}
                            </button>
                            <button
                              className="action-btn btn-edit"
                              onClick={() => handleEdit(template)}
                            >
                              <FaEdit /> Edit
                            </button>
                            <button
                              className="action-btn btn-preview"
                              onClick={() => setSelectedTemplate(template)}
                            >
                              <FaHeart /> Preview
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Available Templates */}
              <div className="card">
                <h2
                  style={{
                    fontSize: "1.8rem",
                    color: "#03678f",
                    marginBottom: "20px",
                  }}
                >
                  Available Templates
                </h2>
                {filteredTemplates.length === 0 ? (
                  <p style={{ textAlign: "center", color: "#999" }}>
                    No templates found matching your criteria.
                  </p>
                ) : (
                  <div className="template-grid">
                    {filteredTemplates
                      .filter(
                        (t) => !selectedSystem || t.system === selectedSystem
                      )
                      .map((template) => (
                        <div key={template._id} className="template-item">
                          <h3
                            style={{
                              fontSize: "1.2rem",
                              color: "#2c3e50",
                              marginBottom: "10px",
                            }}
                          >
                            {getTemplateDisplayName(template)}
                          </h3>
                          <p style={{ color: "#555", marginBottom: "5px" }}>
                            <strong>Disease:</strong>{" "}
                            {template.disease ||
                              template.provisionalDiagnosis ||
                              "N/A"}
                          </p>
                          <p style={{ color: "#555", marginBottom: "5px" }}>
                            <strong>System:</strong> {template.system || "N/A"}
                          </p>
                          <p style={{ color: "#555", marginBottom: "10px" }}>
                            <strong>Speciality:</strong>{" "}
                            {template.speciality ||
                              template.createdBy?.specialization ||
                              "N/A"}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "8px",
                            }}
                          >
                            <button
                              className="action-btn btn-use"
                              onClick={() => handleUse(template)}
                            >
                              <FaNotesMedical /> Use
                            </button>
                            <button
                              className="action-btn btn-fav"
                              onClick={() => handleFavorite(template)}
                            >
                              <FaStar />{" "}
                              {favoriteTemplates.some(
                                (f) => f._id === template._id
                              )
                                ? "Unfavorite"
                                : "Favorite"}
                            </button>
                            <button
                              className="action-btn btn-edit"
                              onClick={() => handleEdit(template)}
                            >
                              <FaEdit /> Edit
                            </button>
                            <button
                              className="action-btn btn-preview"
                              onClick={() => setSelectedTemplate(template)}
                            >
                              <FaHeart /> Preview
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
              {/* Favorite Templates */}
              {favoriteTemplates.length > 0 && (
                <div className="card">
                  <h2
                    style={{
                      fontSize: "1.8rem",
                      color: "#03678f",
                      marginBottom: "20px",
                    }}
                  >
                    Favorite Templates
                  </h2>
                  <div className="template-grid">
                    {favoriteTemplates
                      .filter(
                        (t) => !selectedSystem || t.system === selectedSystem
                      )
                      .map((template) => (
                        <div key={template._id} className="template-item">
                          <h3
                            style={{
                              fontSize: "1.2rem",
                              color: "#2c3e50",
                              marginBottom: "10px",
                            }}
                          >
                            {getTemplateDisplayName(template)}
                          </h3>
                          <p style={{ color: "#555", marginBottom: "5px" }}>
                            <strong>Disease:</strong>{" "}
                            {template.disease ||
                              template.provisionalDiagnosis ||
                              "N/A"}
                          </p>
                          <p style={{ color: "#555", marginBottom: "5px" }}>
                            <strong>System:</strong> {template.system || "N/A"}
                          </p>
                          <p style={{ color: "#555", marginBottom: "10px" }}>
                            <strong>Speciality:</strong>{" "}
                            {template.speciality ||
                              template.createdBy?.specialization ||
                              "N/A"}
                          </p>
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: "8px",
                            }}
                          >
                            <button
                              className="action-btn btn-use"
                              onClick={() => handleUse(template)}
                            >
                              <FaNotesMedical /> Use
                            </button>
                            <button
                              className="action-btn btn-fav"
                              onClick={() => handleFavorite(template)}
                            >
                              <FaStar /> Unfavorite
                            </button>
                            <button
                              className="action-btn btn-edit"
                              onClick={() => handleEdit(template)}
                            >
                              <FaEdit /> Edit
                            </button>
                            <button
                              className="action-btn btn-preview"
                              onClick={() => setSelectedTemplate(template)}
                            >
                              <FaHeart /> Preview
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
              {/* Preview Modal */}
              <Modal
                isOpen={!!selectedTemplate}
                onClose={() => setSelectedTemplate(null)}
                title={`Preview: ${getTemplateDisplayName(selectedTemplate)}`}
                width="850px"
              >
                <div
                  style={{ display: "flex", gap: "10px", marginBottom: "20px" }}
                >
                  <select
                    value={previewLang}
                    onChange={(e) => setPreviewLang(e.target.value)}
                    style={{
                      padding: "8px",
                      borderRadius: "6px",
                      border: "1px solid #ccc",
                    }}
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                  </select>
                  <button
                    className="action-btn"
                    style={{ background: "#4caf50", color: "white" }}
                    onClick={() => handlePrint(selectedTemplate)}
                  >
                    <FaPrint /> Print
                  </button>
                  <button
                    className="action-btn"
                    style={{ background: "#25D366", color: "white" }}
                    onClick={() => handleWhatsApp(selectedTemplate)}
                  >
                    <FaWhatsapp /> Share via WhatsApp
                  </button>
                  <button
                    className="action-btn"
                    style={{ background: "#D81B60", color: "white" }}
                    onClick={() => handleEmail(selectedTemplate)}
                  >
                    <FaEnvelope /> Share via Email
                  </button>
                </div>
                <div
                  dangerouslySetInnerHTML={{
                    __html: renderPreview(selectedTemplate),
                  }}
                  style={{
                    background: "#fff",
                    padding: "20px",
                    borderRadius: "12px",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                  }}
                />
              </Modal>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default PrescriptionPage;

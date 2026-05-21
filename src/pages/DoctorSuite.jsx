import React, { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchAllPatients,
  fetchPatientLastVisitHistory,
} from "../redux/Slices/patientSlice";
import { FaUserMd } from "react-icons/fa";
import AddPatientForm from "./Doctor/AddPatientForm";
import ClinicalHistorySection from "./Doctor/ClinicalHistorySection";
import VitalsSection from "./Doctor/VitalsSection";
import InvestigationsSection from "./Doctor/InvestigationsSection";
import DiagnosisSection from "./Doctor/DiagnosisSection";
import AdminTemplateSection from "./Doctor/AdminTemplateSection";
import PrescriptionBuilder from "./Doctor/PrescriptionBuilder";
import TreatmentPlanSection from "./Doctor/TreatmentPlanSection";
import FollowUpSection from "./Doctor/FollowUpSection";
import PrescriptionPreview from "./Doctor/PrescriptionPreview";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-toastify";
import UploadSection from "./Doctor/UploadSection";
import RedFlag from "./Doctor/RedFlag";
import { useLocation, useNavigate } from "react-router-dom";
import { useReactToPrint } from "react-to-print";
import html2pdf from "html2pdf.js";
import { FaFilePdf, FaPrint, FaSave, FaWhatsapp } from "react-icons/fa";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const PrescriptionManagement = () => {
  const topRef = useRef(null);
  const dispatch = useDispatch();
  const prescriptionRef = useRef(null);
  const templateSectionRef = useRef(null);
  const prescriptionPreviewSectionRef = useRef(null);

  const [selectedPatient, setSelectedPatient] = useState(null);
  // const [emrMedicines, setEmrMedicines] = useState([]);

  const [selectedLanguage, setSelectedLanguage] = useState("en");

  const [templates, setTemplates] = useState([]);
  const clinicId = localStorage.getItem("selectedClinicId");
  const [prescriptions, setPrescriptions] = useState([]);
  const [searchDrug, setSearchDrug] = useState("");
  const [selectedDrug, setSelectedDrug] = useState("");
  const [drugs, setDrugs] = useState([]);
  const [search, setSearch] = useState("");
  const [existingPrescriptionId, setExistingPrescriptionId] = useState(null);
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const patientIdFromQuery = query.get("patientId");
  const [refresh, setRefresh] = useState(false);
  const [clinicDetails, setClinicDetails] = useState(null);
  const [isEditingVisit, setIsEditingVisit] = useState(false);
  const [visitType, setVisitType] = useState("");
  const [useLastPrescription, setUseLastPrescription] = useState(false);

  const [clinicSettings, setClinicSettings] = useState(null);

  const [searchResults, setSearchResults] = useState([]);
  const navigate = useNavigate();

  const [showAddForm, setShowAddForm] = useState(false);

  console.log("selectedPatient", selectedPatient);
  console.log("prescriptionspppppp", prescriptions);

  const isInConsultation =
    selectedPatient?.appointmentStatus === "IN_CONSULTATION";
  // const [prescription, setPrescription] = useState({
  //   uhid: "",
  //   chiefComplaints: "",
  //   hpi: "",
  //   pastMedicalHistory: "",
  //   pastSurgicalHistory: "",
  //   familyHistory: "",
  //   allergies: "",
  //   socialHistory: "",

  //   vitals: {
  //     heightCm: "",
  //     weightKg: "",
  //     bmi: "",
  //     bp: "",
  //     pulse: "",
  //     temperature: "",
  //     respiration: "",
  //     spo2: "",
  //   },

  //   examinationFindings: "",
  //   investigations: [],

  //   provisionalDiagnosis: "",
  //   finalDiagnosis: "",

  //   customizedMedicines: [],

  //   treatmentPlan: {
  //     lifestyleAdvice: "",
  //     procedures: "",
  //     referrals: "",
  //     notes: "",
  //   },

  //   prescriptionText: "",
  //   doctorComments: "",

  //   redFlags: {
  //     isPresent: false,
  //     notes: "",
  //   },

  //   followUp: {
  //     nextAppointmentDate: "",
  //     reminder: {
  //       sms: false,
  //       whatsapp: false,
  //     },
  //   },

  //   status: "draft",
  // });
  console.log("existingPrescriptionId", existingPrescriptionId);
  console.log("searchDrug", searchDrug);
  const [showTopBtn, setShowTopBtn] = useState(false);

  const { list: consultationPatients } = useSelector((state) => state.patients);

  // 🔥 THIS IS THE CONDITION
  const hasActiveConsultation = consultationPatients.length > 0;

  useEffect(() => {
    const handleScroll = () => {
      setShowTopBtn(window.scrollY > 400); // 400px ke baad show
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [prescription, setPrescription] = useState({
    language: "en", // 🔥 ADD THIS
    chiefComplaintsByTemplate: {},
    provisionalByTemplate: {},
    finalByTemplate: {},
    commentsByTemplate: {},
    treatmentByTemplate: {},
    uhid: "",
    chiefComplaints: "",
    patientIllness: "",
    hpi: "",

    pastMedicalHistory: "",
    pastSurgicalHistory: "",
    familyHistory: "",
    allergies: "",
    socialHistory: "",

    vitals: {
      heightCm: "",
      weightKg: "",
      weight: "",
      bmi: "",
      bp: "",
      pulse: "",
      temperature: "",
      respiration: "",
      spo2: "",
    },

    examinationFindings: "",
    investigations: [],

    provisionalDiagnosis: "",
    finalDiagnosis: "",

    customizedMedicines: [],

    treatmentPlan: {
      lifestyleAdvice: "",
      procedures: "",
      referrals: "",
      notes: "",
    },

    prescriptionText: "",
    doctorComments: "",

    redFlags: {
      isPresent: false,
      notes: "",
    },

    followUp: {
      nextAppointmentDate: "",
      reminder: {
        sms: false,
        whatsapp: false,
      },
    },

    status: "draft",
  });

  console.log("Prescription Data:", prescription);

  useEffect(() => {
    console.log("UPDATED prescription:", prescription);
  }, [prescription]);

  const getDraftKey = (patientId) =>
    `PRESCRIPTION_DRAFT_${clinicId}_${patientId}`;

  useEffect(() => {
    fetchClinicDetails();
  }, []);

  useEffect(() => {
    if (!clinicId) return;
    const token = localStorage.getItem("token");
    axios
      .get(`https://api.mediscript.in/api/prescription-setting/${clinicId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setClinicSettings(res.data.settings);
      })
      .catch((err) => {
        console.error("Prescription settings error:", err);
      });
  }, [clinicId]);

  // useEffect(() => {
  //   if (!selectedPatient?._id) return;

  //   const key = getDraftKey(selectedPatient._id);

  //   const timer = setTimeout(() => {
  //     localStorage.setItem(key, JSON.stringify(prescription));
  //     console.log("Draft auto-saved");
  //   }, 800); // debounce

  //   return () => clearTimeout(timer);
  // }, [prescription, selectedPatient]);

  // useEffect(() => {
  //   if (!selectedPatient?._id) return;

  //   const key = getDraftKey(selectedPatient._id);
  //   const savedDraft = localStorage.getItem(key);

  //   if (savedDraft) {
  //     try {
  //       setPrescription(JSON.parse(savedDraft));
  //       toast.info("Draft restored");
  //     } catch (e) {
  //       console.error("Draft restore failed", e);
  //     }
  //   }
  // }, [selectedPatient]);

  useEffect(() => {
    if (!selectedPatient?._id) return;

    const key = selectedPatient?._id && getDraftKey(selectedPatient._id);
    const savedDraft = localStorage.getItem(key);

    if (savedDraft) {
      try {
        const parsed = JSON.parse(savedDraft);

        setPrescription((prev) => ({
          ...prev,
          ...parsed,
        }));

        toast.info("Draft restored");
      } catch (e) {
        console.error("Draft restore failed", e);
      }
    }
  }, [selectedPatient]);

  const normalizeInvestigationsForPrescription = (inv) => {
    if (!inv) return [];

    // already correct format
    if (Array.isArray(inv) && inv[0]?.type) return inv;

    // case: [{ name: { lab, imaging } }]
    if (Array.isArray(inv) && typeof inv[0]?.name === "object") {
      return Object.entries(inv[0].name)
        .filter(([, value]) => value)
        .map(([key, value]) => ({
          type: key === "lab" ? "Lab" : "Imaging",
          name: value,
          result: "",
          recommendation: "",
        }));
    }

    return [];
  };

  const fetchClinicDetails = async () => {
    try {
      const res = await axiosInstance.get(`/api/clinic/${clinicId}`);
      setClinicDetails(res.data.doctor || {});
      console.log("clinicDetails", res.clinic);
    } catch (error) {
      console.log("Error", error);
    }
  };

  const fetchPrescriptionById = async () => {
    if (!selectedPatient?._id || !visitType) return;

    try {
      const res = await axiosInstance.get(
        `/api/doctor/prescriptions/patient/history?patientId=${selectedPatient._id}&visitType=${visitType}`,
      );

      const list = res.data?.data || [];
      console.log("list", list);

      // if(list.length>0){
      //    toast.info("You have already Prescrition")

      // }

      if (!list.length) {
        // toast.info("You have already Prescrition")
        return;
      }

      const p = list[0]; // latest snapshot

      console.log("Loaded prescription:", p);

      setExistingPrescriptionId(
        p.prescriptionId || p.prescriptionMongoId || null,
      );
      setPrescriptions(list);

      setPrescription({
        uhid: selectedPatient.uhid || "",

        chiefComplaints: p.chiefComplaints || "",
        hpi: p.hpi || "",
        pastMedicalHistory: p.pastMedicalHistory || "",
        pastSurgicalHistory: p.pastSurgicalHistory || "",
        familyHistory: p.familyHistory || "",
        allergies: p.allergies || "",
        socialHistory: p.socialHistory || "",

        vitals: {
          heightCm: p.vitals?.heightCm || "",
          weightKg: p.vitals?.weightKg || "",
          bmi: p.vitals?.bmi || "",
          bp: p.vitals?.bp || "",
          pulse: p.vitals?.pulse || "",
          temperature: p.vitals?.temperature || "",
          respiration: p.vitals?.respiration || "",
          spo2: p.vitals?.spo2 || "",
        },

        examinationFindings: p.examinationFindings || "",
        investigations: Array.isArray(p.investigations)
          ? p.investigations
          : p.investigations
            ? [{ name: p.investigations }]
            : [],

        provisionalDiagnosis: p.provisionalDiagnosis || "",
        finalDiagnosis: p.finalDiagnosis || "",

        customizedMedicines: p.customizedMedicines || [],

        treatmentPlan: {
          lifestyleAdvice: p.treatmentPlan?.lifestyleAdvice || "",
          procedures: p.treatmentPlan?.procedures || "",
          referrals: p.treatmentPlan?.referrals || "",
          notes: p.treatmentPlan?.notes || "",
        },

        prescriptionText: p.prescriptionText || "",
        doctorComments: p.doctorComments || "",

        redFlags: {
          isPresent: p.redFlags?.isPresent || false,
          notes: p.redFlags?.notes || "",
        },

        followUp: {
          nextAppointmentDate: p.followUp?.nextAppointmentDate || "",
          reminder: {
            sms: p.followUp?.reminder?.sms || false,
            whatsapp: p.followUp?.reminder?.whatsapp || false,
          },
        },

        status: p.prescriptionId?.status || "draft",
      });
    } catch (error) {
      console.log("fetchPrescription error", error);
    }
  };

  const handleScrollToPreview = () => {
    prescriptionPreviewSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const fetchTemplates = async () => {
    try {
      const res = await axiosInstance.get(
        `/api/doctor/prescriptions/clinic/${clinicId}`,
      );
      setTemplates(res.data || []);
      console.log("dataaaaa", res.data);
    } catch (error) {
      console.log("error", error);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchDrug();
    }, 400);

    return () => clearTimeout(debounce);
  }, [selectedDrug, searchDrug]);

  const fetchDrug = async () => {
    try {
      const res = await axiosInstance.get(
        `/api/clinic/drugliberary/doctor?clinicId=${clinicId}&search=${searchDrug}`,
      );
      setDrugs(res.data.data || []);
    } catch (error) {
      console.log("Error", error);
    }
  };

  useEffect(() => {
    if (!useLastPrescription || !selectedPatient) return;

    // 1️⃣ force visitType
    setVisitType("last-visit");

    // 2️⃣ fetch last prescription
    dispatch(
      fetchPatientLastVisitHistory({
        patientId: selectedPatient._id,
      }),
    )
      .unwrap()
      .then((res) => {
        const list = res?.data || res || [];
        if (!list.length) {
          toast.info("No last prescription found");
          return;
        }

        const p = list[0]; // latest

        // 3️⃣ Autofill prescription
        setPrescription((prev) => ({
          ...prev,

          chiefComplaints: p.chiefComplaints || "",
          hpi: p.hpi || "",
          pastMedicalHistory: p.pastMedicalHistory || "",
          pastSurgicalHistory: p.pastSurgicalHistory || "",
          familyHistory: p.familyHistory || "",
          allergies: p.allergies || "",
          socialHistory: p.socialHistory || "",

          vitals: p.vitals || prev.vitals,
          examinationFindings: p.examinationFindings || "",
          investigations: normalizeInvestigationsForPrescription(
            p.investigations,
          ),

          provisionalDiagnosis: p.provisionalDiagnosis || "",
          finalDiagnosis: p.finalDiagnosis || "",
          // ✅ FIX HERE

          customizedMedicines: p.customizedMedicines || [],

          treatmentPlan: p.treatmentPlan || prev.treatmentPlan,

          doctorComments: p.doctorComments || "",
          redFlags: p.redFlags || prev.redFlags,
          followUp: p.followUp || prev.followUp,

          status: "draft",
        }));

        toast.success("Last prescription loaded");
      })
      .catch(() => {
        toast.error("Failed to load last prescription");
      });
  }, [useLastPrescription, selectedPatient]);

  const mapMedicines = (medicines = []) => {
    console.log("medicines", medicines);

    return medicines.map((med, index) => ({
      id: index + 1,

      // ✅ CORRECT FIELD NAMES
      medicineName: med.medicineName || "",
      brandName: med.defaultBrandName || "",

      dosage: med.dosage || "",
      route: med.route || "",

      // 🔥 THIS WAS THE BIG ISSUE
      frequency: med.frequency || "",
      unit: med.unit || "",

      form: med.form || "",
      duration: med.duration || "",

      remark: med.timings,
      instructions: med.instructions || "",
    }));
  };

  // const mapMedicines = (medicines = []) => {
  //   console.log("map",medicines)
  //   return medicines.map((med, index) => ({
  //     id: index + 1,

  //     medicineName: med.medicineName || "",
  //     brandName: med.defaultBrandName || "",
  //     dosage: med.dosage || "",
  //     route: med.route || "",

  //     // 🚫 DO NOT bind API free-text to dropdown
  //     frequency: med.frequency,
  //     instructions: med.instructions|| "",

  //     // ✅ ALWAYS SHOW INSTRUCTIONS

  //     form: med.form || "",
  //     duration: med.duration || "",
  //     remark: "",
  //   }));
  // };

  const {
    list: patients,
    loading,
    error,
  } = useSelector((state) => state.patients);
  console.log("patients array?", patients, Array.isArray(patients));

  const { clinic, accessToken } = useSelector((state) => state.auth);
  const {
    currentClinic,
    loading: clinicLoading,
    error: clinicError,
    message: clinicMessage,
  } = useSelector((state) => state.clinic);
  const [selectedTemplates, setSelectedTemplates] = useState([]);
  // Inside PrescriptionManagement component
  // const handleToggleTemplate = (templates) => {
  //   setSelectedTemplates(templates);

  //   const allMedicines = [];
  //   let doctorComments = "";
  //   const allProvisionalDiagnosis = [];
  //   const allFinalDiagnosis = [];

  //   templates.forEach((template) => {
  //     if (!template.templates?.length) return;

  //     const tempData = template.templates[0];

  //     // Medicines
  //     const mapped = mapMedicines(tempData.treatmentPlan?.medicines || []);
  //     allMedicines.push(...mapped);
  //     console.log("All Medicine", allMedicines);

  //     // Doctor comments
  //     if (template.doctorComments) {
  //       doctorComments += template.doctorComments + "\n";
  //     }

  //     // Provisional Diagnosis
  //     const provisional = tempData.diagnosis?.provisional;
  //     if (provisional) {
  //       if (Array.isArray(provisional)) {
  //         allProvisionalDiagnosis.push(...provisional);
  //       } else {
  //         allProvisionalDiagnosis.push(provisional);
  //       }
  //     }

  //     // Final Diagnosis
  //     const finalDiag = tempData.diagnosis?.final;
  //     if (finalDiag) {
  //       if (Array.isArray(finalDiag)) {
  //         allFinalDiagnosis.push(...finalDiag);
  //       } else {
  //         allFinalDiagnosis.push(finalDiag);
  //       }
  //     }
  //   });

  //   console.log("allProvisionalDiagnosis", allProvisionalDiagnosis);

  //   //  SINGLE SOURCE OF TRUTH
  //   setPrescription((prev) => ({
  //     ...prev,

  //     customizedMedicines: allMedicines,
  //     doctorComments: doctorComments.trim(),

  //     // 🔥 STRING FORMAT (NO SPACE)
  //     provisionalDiagnosis: allProvisionalDiagnosis.join(","),
  //     finalDiagnosis: allFinalDiagnosis.join(","),
  //   }));
  // };
  const handleToggleTemplate = (templates) => {
    setSelectedTemplates(templates);
  };

  useEffect(() => {
    if (!selectedPatient?._id) return;

    const key = getDraftKey(selectedPatient._id);

    const timer = setTimeout(() => {
      localStorage.setItem(key, JSON.stringify(prescription));
      console.log("Draft auto-saved");
    }, 800);

    return () => clearTimeout(timer);
  }, [prescription, selectedPatient?._id]);

  // useEffect(() => {
  //   if (!selectedPatient?._id) return;

  //   const key = getDraftKey(selectedPatient._id);
  //   const savedDraft = localStorage.getItem(key);

  //   if (savedDraft) {
  //     try {
  //       setPrescription(JSON.parse(savedDraft));
  //       toast.info("Draft restored");
  //     } catch (e) {
  //       console.error("Draft restore failed", e);
  //     }
  //   }
  // }, [selectedPatient]);

  // Add a small helper to reset prescription if needed
  const resetPrescription = () => {
    setPrescription((prev) => ({
      ...prev,
      customizedMedicines: [],
      doctorComments: "",
    }));
  };

  // const autofillPrescription = (template) => {

  //   if (!template?.templates?.length) return;

  //   const tempData = template.templates[0];
  //   console.log("tempData123", tempData);

  //   const mappedMedicines = mapMedicines(
  //     tempData.treatmentPlan?.medicines || []
  //   );

  //   setPrescription((prev) => ({
  //     ...prev,

  //     doctorComments: template.doctorComments || "",

  //     chiefComplaints: tempData.clinicalHistory?.chiefComplaint || "",

  //     provisionalDiagnosis: tempData.diagnosis?.provisional || "",

  //     finalDiagnosis: tempData.diagnosis?.final || "",

  //     // investigations: tempData.clinicalHistory?.investigations
  //     //   ? [tempData.clinicalHistory.investigations]
  //     //   : [],

  //     treatmentPlan: {
  //       lifestyleAdvice: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
  //       procedures: tempData.treatmentPlan?.procedures || "",
  //       referrals: tempData.treatmentPlan?.referrals || "",
  //       notes: "",
  //     },

  //     // 🔥 MAIN FIX — SINGLE SOURCE OF TRUTH
  //     customizedMedicines: mappedMedicines,

  //     followUp: {
  //       ...prev.followUp,
  //       proceduresAdvised: tempData.treatmentPlan?.procedures || "",
  //       referrals: tempData.treatmentPlan?.referrals || "",
  //     },
  //   }));
  // };

  // console.log("currentClinic",currentClinic)

  // const autofillPrescription = ({ template, action }) => {
  //   if (!template?.templates?.length) return;

  //   const tempData = template.templates[0];

  //   const tid = template._id;

  //   setPrescription((prev) => {
  //     // 🧱 SAFETY: normalize old / partial prescriptions
  //     prev = {
  //       ...prev,
  //       chiefComplaintsByTemplate: prev.chiefComplaintsByTemplate || {},
  //       provisionalByTemplate: prev.provisionalByTemplate || {},
  //       finalByTemplate: prev.finalByTemplate || {},
  //       commentsByTemplate: prev.commentsByTemplate || {},
  //       treatmentByTemplate: prev.treatmentByTemplate || {},
  //     };

  //     let next = { ...prev };

  //     // 🧹 REMOVE MODE
  //     if (action === "remove") {
  //       delete next.chiefComplaintsByTemplate[tid];
  //       delete next.provisionalByTemplate[tid];
  //       delete next.finalByTemplate[tid];
  //       delete next.commentsByTemplate[tid];
  //       delete next.treatmentByTemplate[tid];

  //       next.customizedMedicines = prev.customizedMedicines.filter(
  //         (m) => m._sourceTemplate !== tid
  //       );
  //     }

  //     // ➕ ADD MODE
  //     else {
  //       next.chiefComplaintsByTemplate[tid] =
  //         tempData.clinicalHistory?.chiefComplaint || "";

  //       // 🧠 FIXED DIAGNOSIS UPDATE
  //       // const newProvisional = tempData.diagnosis?.provisional || "";
  //       // const newFinal = tempData.diagnosis?.final || "";

  //       // next.provisionalByTemplate = {
  //       //   ...next.provisionalByTemplate,
  //       //   [tid]: newProvisional
  //       // };

  //       // next.finalByTemplate = {
  //       //   ...next.finalByTemplate,
  //       //   [tid]: newFinal
  //       // };
  //       // next.chiefComplaintsByTemplate[tid] =
  //       //     tempData.clinicalHistory?.chiefComplaint || "";

  //       next.provisionalByTemplate[tid] =
  //         tempData.clinicalHistory.diagnosis?.provisional || "";

  //       next.finalByTemplate[tid] =
  //         tempData.clinicalHistory.diagnosis?.final || "";

  //       next.commentsByTemplate[tid] = template.doctorComments || "";

  //       next.commentsByTemplate[tid] = template.doctorComments || "";

  //       next.treatmentByTemplate[tid] = {
  //         lifestyle: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
  //         procedures: tempData.treatmentPlan?.procedures || "",
  //         referrals: tempData.treatmentPlan?.referrals || "",
  //       };

  //       const meds = tempData.treatmentPlan?.medicines || [];

  //       next.customizedMedicines = [
  //         ...prev.customizedMedicines,
  //         ...meds.map((m) => ({
  //           ...mapMedicines([m])[0],
  //           _sourceTemplate: tid,
  //         })),
  //       ];
  //     }

  //     // 🔗 MERGE VIEW FOR UI
  //     const mergedProvisional = Object.values(next.provisionalByTemplate).join(
  //       ", "
  //     );
  //     const mergedFinal = Object.values(next.finalByTemplate).join(", ");

  //     next = {
  //       ...next,
  //       chiefComplaints: Object.values(next.chiefComplaintsByTemplate).join(
  //         " | "
  //       ),
  //       provisionalDiagnosis: mergedProvisional,
  //       finalDiagnosis: mergedFinal,
  //       doctorComments: Object.values(next.commentsByTemplate).join("\n"),
  //     };

  //     const allTreatments = Object.values(next.treatmentByTemplate);

  //     next.treatmentPlan = {
  //       ...prev.treatmentPlan,
  //       lifestyleAdvice: allTreatments
  //         .map((t) => t.lifestyle)
  //         .filter(Boolean)
  //         .join(" | "),
  //       procedures: allTreatments
  //         .map((t) => t.procedures)
  //         .filter(Boolean)
  //         .join(" | "),
  //       referrals: allTreatments
  //         .map((t) => t.referrals)
  //         .filter(Boolean)
  //         .join(" | "),
  //     };

  //     return next;
  //   });
  // };

  // const autofillPrescription = ({ template, action }) => {
  //   if (!template?.templates?.length) return;

  //   const tempData = template.templates[0];
  //   const tid = template._id;

  //   setPrescription((prev) => {
  //     // 🧱 Normalize state
  //     prev = {
  //       ...prev,
  //       chiefComplaintsByTemplate: prev.chiefComplaintsByTemplate || {},
  //       provisionalByTemplate: prev.provisionalByTemplate || {},
  //       finalByTemplate: prev.finalByTemplate || {},
  //       commentsByTemplate: prev.commentsByTemplate || {},
  //       treatmentByTemplate: prev.treatmentByTemplate || {},
  //       customizedMedicines: prev.customizedMedicines || [],
  //       treatmentPlan: prev.treatmentPlan || {},
  //     };

  //     let next = { ...prev };

  //     // 🧹 REMOVE MODE
  //     if (action === "remove") {
  //       delete next.chiefComplaintsByTemplate[tid];
  //       delete next.provisionalByTemplate[tid];
  //       delete next.finalByTemplate[tid];
  //       delete next.commentsByTemplate[tid];
  //       delete next.treatmentByTemplate[tid];

  //       next.customizedMedicines = prev.customizedMedicines.filter(
  //         (m) => m._sourceTemplate !== tid,
  //       );
  //       next.investigations = prev.investigations.filter(
  //         (i) => i._sourceTemplate !== tid,
  //       );
  //     }

  //     // ➕ ADD MODE
  //     else {
  //       // --- Chief Complaints
  //       next.chiefComplaintsByTemplate[tid] = [
  //         prev.chiefComplaints,
  //         tempData.clinicalHistory?.chiefComplaint,
  //       ]
  //         .filter(Boolean)

  //         .join(", ");

  //       // --- Diagnosis
  //       next.provisionalByTemplate[tid] = [
  //         prev.provisionalDiagnosis,
  //         tempData.clinicalHistory?.diagnosis?.provisional,
  //       ]
  //         .filter(Boolean)
  //         .join(", ");

  //       next.finalByTemplate[tid] = [
  //         prev.finalDiagnosis,
  //         tempData.clinicalHistory?.diagnosis?.final,
  //       ]
  //         .filter(Boolean)
  //         .join(", ");

  //       // --- Doctor Comments
  //       next.commentsByTemplate[tid] = [
  //         prev.doctorComments,
  //         template.doctorComments,
  //       ]
  //         .filter(Boolean)
  //         .join("\n");

  //       // --- Treatment by template
  //       next.treatmentByTemplate[tid] = {
  //         lifestyle: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
  //         procedures: tempData.treatmentPlan?.procedures || "",
  //         referrals: tempData.treatmentPlan?.referrals || "",
  //       };

  //       // ✅ INVESTIGATIONS FIX
  //       const investigation = tempData.clinicalHistory?.investigations;

  //       if (investigation) {
  //         next.investigations = [
  //           ...(prev.investigations || []),
  //           {
  //             name: investigation,
  //             _sourceTemplate: tid, // ✅ REQUIRED
  //           },
  //         ];
  //       }

  //       // --- Medicines
  //       // --- Medicines (✅ DUPLICATE SAFE)
  //       const meds = mapMedicines(tempData.treatmentPlan?.medicines || []);

  //       // 🔑 DUPLICATE KEY (NO NORMALIZATION, as you asked)
  //       const makeKey = (m) => `${m.medicineName}_${m.dosage}_${m.unit}`;

  //       // 🔍 Filter unique medicines
  //       const uniqueMeds = meds.filter(
  //         (newMed) =>
  //           !prev.customizedMedicines.some(
  //             (existing) => makeKey(existing) === makeKey(newMed),
  //           ),
  //       );

  //       next.customizedMedicines = [
  //         ...prev.customizedMedicines,
  //         ...uniqueMeds.map((m) => ({
  //           ...m,
  //           _sourceTemplate: tid,
  //         })),
  //       ];
  //     }

  //     // 🔗 MERGED VIEW FOR UI
  //     next.chiefComplaints = Object.values(next.chiefComplaintsByTemplate)
  //       .filter(Boolean)
  //       .join(", ");

  //     next.provisionalDiagnosis = Object.values(next.provisionalByTemplate)
  //       .filter(Boolean)
  //       .join(", ");

  //     next.finalDiagnosis = Object.values(next.finalByTemplate)
  //       .filter(Boolean)
  //       .join(", ");

  //     next.doctorComments = Object.values(next.commentsByTemplate)
  //       .filter(Boolean)
  //       .join("\n");

  //     // 🧪 Treatment: merge user + templates
  //     const allTreatments = Object.values(next.treatmentByTemplate);

  //     const templateLifestyle = allTreatments
  //       .map((t) => t.lifestyle)
  //       .filter(Boolean)
  //       .join(", ");

  //     const templateProcedures = allTreatments
  //       .map((t) => t.procedures)
  //       .filter(Boolean)
  //       .join(", ");

  //     const templateReferrals = allTreatments
  //       .map((t) => t.referrals)
  //       .filter(Boolean)
  //       .join(", ");

  //     next.treatmentPlan = {
  //       ...prev.treatmentPlan,
  //       lifestyleAdvice: [prev.treatmentPlan.lifestyleAdvice, templateLifestyle]
  //         .filter(Boolean)
  //         .join(", "),
  //       procedures: [prev.treatmentPlan.procedures, templateProcedures]
  //         .filter(Boolean)
  //         .join(", "),
  //       referrals: [prev.treatmentPlan.referrals, templateReferrals]
  //         .filter(Boolean)
  //         .join(", "),
  //     };

  //     return next;
  //   });
  // };

  const autofillPrescription = ({ template, action }) => {
    if (!template?.templates?.length) return;

    const tempData = template.templates[0];
    const tid = template._id;

    setPrescription((prev) => {
      // 🧱 Normalize state
      prev = {
        ...prev,
        chiefComplaintsByTemplate: prev.chiefComplaintsByTemplate || {},
        provisionalByTemplate: prev.provisionalByTemplate || {},
        finalByTemplate: prev.finalByTemplate || {},
        commentsByTemplate: prev.commentsByTemplate || {},
        treatmentByTemplate: prev.treatmentByTemplate || {},
        customizedMedicines: prev.customizedMedicines || [],
        investigations: prev.investigations || [], // ✅ FIX 1
        treatmentPlan: prev.treatmentPlan || {},
      };

      let next = { ...prev };
      if (
        action === "add" &&
        tempData?.treatmentPlan?.medicines?.length === 0
      ) {
        return prev; // ❌ empty template se overwrite mat karo
      }

      if (action === "update-language") {
        next.chiefComplaintsByTemplate = { ...prev.chiefComplaintsByTemplate };
        next.provisionalByTemplate = { ...prev.provisionalByTemplate };
        next.finalByTemplate = { ...prev.finalByTemplate };
        next.commentsByTemplate = { ...prev.commentsByTemplate };
        next.treatmentByTemplate = { ...prev.treatmentByTemplate };

        delete next.chiefComplaintsByTemplate[tid];
        delete next.provisionalByTemplate[tid];
        delete next.finalByTemplate[tid];
        delete next.commentsByTemplate[tid];
        delete next.treatmentByTemplate[tid];

        next.customizedMedicines = prev.customizedMedicines.filter(
          (m) => m._sourceTemplate !== tid,
        );

        next.investigations = prev.investigations.filter(
          (i) => i._sourceTemplate !== tid,
        );

        action = "add"; // treat as fresh add
      }

      // ================= REMOVE =================
      if (action === "remove") {
        delete next.chiefComplaintsByTemplate[tid];
        delete next.provisionalByTemplate[tid];
        delete next.finalByTemplate[tid];
        delete next.commentsByTemplate[tid];
        delete next.treatmentByTemplate[tid];

        next.customizedMedicines = prev.customizedMedicines.filter(
          (m) => m._sourceTemplate !== tid,
        );

        next.investigations = prev.investigations.filter(
          (i) => i._sourceTemplate !== tid,
        );
      }

      // ================= ADD =================
      else {
        const activeLanguage =
          template.language || template.selectedLanguage || "English";

        // 1️⃣ template ki purani medicines hatao
        const cleanedMedicines = prev.customizedMedicines.filter(
          (m) => m._sourceTemplate !== tid,
        );

        // 2️⃣ sirf selected language ki medicines map karo
        const meds = mapMedicines(tempData.treatmentPlan?.medicines || []).map(
          (m) => ({
            ...m,
            _sourceTemplate: tid,
            _language: activeLanguage,
          }),
        );

        // 3️⃣ FINAL SET (sirf ek baar)
        next.customizedMedicines = [...cleanedMedicines, ...meds];

        // ===== other template data =====
        next.chiefComplaintsByTemplate[tid] =
          tempData.clinicalHistory?.chiefComplaint || "";

        next.provisionalByTemplate[tid] =
          tempData.clinicalHistory?.diagnosis?.provisional || "";

        next.finalByTemplate[tid] =
          tempData.clinicalHistory?.diagnosis?.final || "";

        next.commentsByTemplate[tid] = template.doctorComments || "";

        next.treatmentByTemplate[tid] = {
          lifestyle: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
          procedures: tempData.treatmentPlan?.procedures || "",
          referrals: tempData.treatmentPlan?.referrals || "",
        };

        const investigation = tempData.clinicalHistory?.investigations;
        if (investigation) {
          next.investigations = [
            ...prev.investigations.filter((i) => i._sourceTemplate !== tid),
            {
              name: investigation,
              _sourceTemplate: tid,
            },
          ];
        }
      }

      // ================= MERGED VIEW =================
      next.chiefComplaints = Object.values(next.chiefComplaintsByTemplate)
        .filter(Boolean)
        .join(", ");

      next.provisionalDiagnosis = Object.values(next.provisionalByTemplate)
        .filter(Boolean)
        .join(", ");

      next.finalDiagnosis = Object.values(next.finalByTemplate)
        .filter(Boolean)
        .join(", ");

      next.doctorComments = Object.values(next.commentsByTemplate)
        .filter(Boolean)
        .join("\n");

      // ✅ FIX 2: rebuild treatment only from active templates
      const allTreatments = Object.values(next.treatmentByTemplate);

      next.treatmentPlan = {
        ...prev.treatmentPlan,
        lifestyleAdvice: allTreatments
          .map((t) => t.lifestyle)
          .filter(Boolean)
          .join(", "),
        procedures: allTreatments
          .map((t) => t.procedures)
          .filter(Boolean)
          .join(", "),
        referrals: allTreatments
          .map((t) => t.referrals)
          .filter(Boolean)
          .join(", "),
      };

      return next;
    });
  };

  // const [searchResults, setSearchResults] = useState([]);
  // const navigate = useNavigate();

  // const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    fetchPrescriptionById();
  }, [selectedPatient, refresh, visitType]);

  // ================= FETCH PATIENTS =================
  useEffect(() => {
    const clinicId = clinic?.id || localStorage.getItem("selectedClinicId");
    if (clinicId) {
      dispatch(fetchAllPatients())
        .unwrap()
        .then((res) => console.log("Fetched patients:", res))
        .catch((err) => console.error("Fetch patients error:", err));
    }
  }, [clinic?.id, dispatch, refresh]);

  // ================= SEARCH LOGIC =================
  useEffect(() => {
    const query = search.trim().toLowerCase();

    const safePatients = Array.isArray(patients) ? patients : [];

    let results = [];

    if (!query) {
      results = safePatients;
    } else {
      results = safePatients.filter((p) => {
        const name = (p.name || p.fullName || "").toLowerCase();
        const uhid = (p.uhid || p.uhidNumber || "").toLowerCase();
        const phone = (p.phone || p.mobile || "").toString();

        return (
          name.includes(query) || uhid.includes(query) || phone.includes(query)
        );
      });
    }

    console.log("Search:", query, "Results:", results);
    setSearchResults(results);
  }, [search, patients]);

  useEffect(() => {
    if (!useLastPrescription) {
      setVisitType("");
      setExistingPrescriptionId(null);
      resetPrescription();
    }
  }, [useLastPrescription]);

  // ================= ADD PATIENT CALLBACK =================
  const handleSavePatient = () => {
    setShowAddForm(false);
    if (clinic?.id && accessToken) dispatch(fetchAllPatients());
  };

  // ================= FILE UPLOAD =================

  const formatVisitType = (type) => {
    if (!type) return "-";
    return type
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };
  // console.log("Selected",selectedPatient)
  // const handleSavePrescription = async () => {
  //   // const key = getDraftKey(selectedPatient._id);
  //   // localStorage.removeItem(key);
  //   // toast.success("Prescription created successfully ");
  //   // localStorage.removeItem(getDraftKey(selectedPatient._id));

  //   if (!selectedPatient) {
  //     toast.error("Please select patient");
  //     return;
  //   }

  //   const payload = {
  //     patientId: selectedPatient._id,
  //     clinicId: clinic?.id || currentClinic?._id,
  //     ...prescription,
  //     status: prescription.status || "draft",
  //     visitType: visitType || selectedPatient.visitType,
  //   };

  //   try {
  //     let res;

  //     if (existingPrescriptionId) {
  //       //  UPDATE (PUT)
  //       res = await axiosInstance.put(
  //         `/api/doctor/prescriptions/${existingPrescriptionId}`, // path tum change kar sakte ho
  //         payload,
  //         {
  //           headers: {
  //             Authorization: `Bearer ${accessToken}`,
  //           },
  //         },
  //       );
  //       toast.success("Prescription updated successfully ");
  //     } else {
  //       //  CREATE (POST)
  //       res = await axiosInstance.post("/api/doctor/prescriptions", payload, {
  //         headers: {
  //           Authorization: `Bearer ${accessToken}`,
  //         },
  //       });
  //       toast.success("Prescription created successfully ");
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     toast.error(
  //       err?.response?.data?.message || "Failed to save prescription ❌",
  //     );
  //   }
  // };

  const getEmptyPrescription = () => ({
    chiefComplaintsByTemplate: {},
    provisionalByTemplate: {},
    finalByTemplate: {},
    commentsByTemplate: {},
    treatmentByTemplate: {},

    uhid: "",
    chiefComplaints: "",
    patientIllness: "",
    hpi: "",

    pastMedicalHistory: "",
    pastSurgicalHistory: "",
    familyHistory: "",
    allergies: "",
    socialHistory: "",

    vitals: {
      heightCm: "",
      weightKg: "",
      weight: "",
      bmi: "",
      bp: "",
      pulse: "",
      temperature: "",
      respiration: "",
      spo2: "",
    },

    examinationFindings: "",
    investigations: [],

    provisionalDiagnosis: "",
    finalDiagnosis: "",

    customizedMedicines: [],

    treatmentPlan: {
      lifestyleAdvice: "",
      procedures: "",
      referrals: "",
      notes: "",
    },

    prescriptionText: "",
    doctorComments: "",

    redFlags: {
      isPresent: false,
      notes: "",
    },

    followUp: {
      nextAppointmentDate: "",
      reminder: {
        sms: false,
        whatsapp: false,
      },
    },

    status: "draft",
  });

  const handleSavePrescription = async () => {
    if (!selectedPatient) {
      toast.error("Please select patient");
      return;
    }

    const payload = {
      patientId: selectedPatient._id,
      clinicId: clinic?.id || currentClinic?._id,
      appointmentId: selectedPatient.appointmentId || "",
      ...prescription,
      status: prescription.status || "draft",
      visitType: visitType || selectedPatient.visitType,
    };

    try {
      let res;

      if (existingPrescriptionId) {
        // UPDATE
        res = await axiosInstance.put(
          `/api/doctor/prescriptions/${existingPrescriptionId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );
        toast.success("Prescription updated successfully ");
      } else {
        // CREATE
        res = await axiosInstance.post("/api/doctor/prescriptions", payload, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        toast.success("Prescription created successfully ");
        if (selectedPatient?._id) {
          localStorage.removeItem(getDraftKey(selectedPatient._id));
        }
      }

      // 🔥 IMPORTANT PART
      const prescriptionId = res?.data?.data?.prescriptionId;

      if (prescriptionId) {
        setSelectedPatient((prev) => ({
          ...prev,
          prescriptionId,
        }));
      }
    } catch (err) {
      console.error(err);
      toast.error(
        err?.response?.data?.message || "Failed to save prescription ❌",
      );
    }
  };

  console.log("Selected Patient", selectedPatient);

  // console.log("selectedPatientss",selectedPatient)
  useEffect(() => {
    if (!patientIdFromQuery || !patients.length) return;

    const patient = patients.find(
      (p) =>
        p._id === patientIdFromQuery ||
        p.uhid === patientIdFromQuery ||
        p.uhidNumber === patientIdFromQuery,
    );

    if (!patient) return;

    setSelectedPatient(patient);

    // Autofill uhid
    setPrescription((prev) => ({
      ...prev,
      uhid: patient.uhid || patient.uhidNumber || "",
    }));
  }, [patientIdFromQuery, patients]);

  // const handleDownloadPDF = useReactToPrint({
  //   contentRef: prescriptionRef,
  //   documentTitle: `Prescription_${selectedPatient?.name || "Patient"}`,
  //   removeAfterPrint: true,
  //   pageStyle: `
  //   @page {
  //     size: A4;
  //     margin: 0;
  //   }
  //   body {
  //     margin: 0;
  //     -webkit-print-color-adjust: exact;
  //     print-color-adjust: exact;
  //   }
  // `,
  // });
  const handleDownloadPDF = useReactToPrint({
  contentRef: prescriptionRef,
  documentTitle: `Prescription_${selectedPatient?.name || "Patient"}`,
  removeAfterPrint: true,
  pageStyle: `
    @page {
      size: A4;
      margin: 35mm 10mm 15mm 10mm;
    }

    body {
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .prescription-header {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      background: white !important;
      z-index: 9999 !important;
      padding: 10px 40px !important;
      border-bottom: 2px solid #1a3c5e !important;
      width: 100% !important;
      box-sizing: border-box !important;
    }

    .prescription-body-content {
      margin-top: 130px !important;
    }
  `,
});

  const [visitTypeDraft, setVisitTypeDraft] = useState(
    selectedPatient?.visitType || "",
  );
  const handleSaveVisitType = async (apId) => {
    try {
      await axiosInstance.post(
        `/api/reception/appointments?clinicId=${clinicId}`,
        {
          visitType: visitTypeDraft,
          patientId: selectedPatient._id,
          // appointmentId:selectedPatient.appointmentId
        },
      );

      setSelectedPatient((prev) => ({
        ...prev,
        visitType: visitTypeDraft,
      }));

      toast.success("Visit type updated");
      setIsEditingVisit(false);
    } catch (err) {
      toast.error("Failed to update visit type");
    }
  };

  useEffect(() => {
    if (selectedPatient) {
      setVisitTypeDraft(selectedPatient.visitType || "");
    }
  }, [selectedPatient]);

  // const downloadPDF = () => {
  //   if (!prescriptionRef.current) {
  //     toast.error("Prescription not ready");
  //     return;
  //   }

  //   const element = prescriptionRef.current;

  //   const opt = {
  //     margin: 0,
  //     filename: `Prescription_${
  //       selectedPatient?.name || "Patient"
  //     }_${Date.now()}.pdf`,
  //     image: { type: "jpeg", quality: 0.98 },
  //     html2canvas: { scale: 2, useCORS: true },
  //     jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  //   };

  //   html2pdf().set(opt).from(element).save();
  // };

  // const downloadPDF = async () => {
  //   if (!prescriptionRef.current) {
  //     toast.error("Prescription not ready");
  //     return;
  //   }

  //   const element = prescriptionRef.current;

  //   // Force PDF mode
  //   element.classList.add("pdf-mode");

  //   try {
  //     // ✅ wait for images
  //     const images = element.querySelectorAll("img");

  //     await Promise.all(
  //       Array.from(images).map(
  //         (img) =>
  //           new Promise((resolve) => {
  //             if (img.complete) resolve();
  //             else img.onload = img.onerror = resolve;
  //           }),
  //       ),
  //     );

  //     const opt = {
  //       margin: [12, 12, 12, 12], // top, left, bottom, right in mm
  //       filename: `Prescription_${selectedPatient?.name || "Patient"}_${new Date().toISOString().split("T")[0]}.pdf`,
  //       image: {
  //         type: "jpeg",
  //         quality: 0.98,
  //       },
  //       html2canvas: {
  //         scale: 2, // Higher scale for better quality
  //         useCORS: true,
  //         logging: false,
  //         allowTaint: true,
  //         backgroundColor: "#ffffff", // Ensure white background
  //       },
  //       jsPDF: {
  //         unit: "mm",
  //         format: "a4",
  //         orientation: "portrait",
  //         compress: true, // Compress PDF for smaller file size
  //       },
  //       pagebreak: {
  //         mode: ["avoid-all", "css", "legacy"],
  //         before: ".page-break-before",
  //         after: ".page-break-after",
  //         avoid: ["tr", ".no-break"],
  //       },
  //     };

  //     await html2pdf().set(opt).from(element).save();

  //     toast.success("PDF downloaded successfully!");
  //   } catch (error) {
  //     console.error("PDF error:", error);
  //     toast.error("Failed to generate PDF. Please try again.");
  //   } finally {
  //     element.classList.remove("pdf-mode");
  //   }
  // };
//  const downloadPDF = async () => {
//   const element = prescriptionRef.current;

//   if (!element) {
//     toast.error("Prescription not ready");
//     return;
//   }

//   try {
//     // wait for layout
//     await new Promise(resolve => setTimeout(resolve, 300));

//     const canvas = await html2canvas(element, {
//       scale: 3,
//       useCORS: true,
//       backgroundColor: "#ffffff",
//       width: element.scrollWidth,
//       height: element.scrollHeight,
//     });

//     const imgData = canvas.toDataURL("image/jpeg", 1.0);

//     const pdf = new jsPDF({
//       orientation: "portrait",
//       unit: "px",
//       format: [794, 1123],
//     });

//     pdf.addImage(
//       imgData,
//       "JPEG",
//       0,
//       0,
//       794,
//       1123,
//       undefined,
//       "FAST"
//     );

//     pdf.save(`Prescription_${selectedPatient?.name}.pdf`);

//     toast.success("PDF downloaded successfully");

//   } catch (error) {
//     console.error(error);
//     toast.error("PDF failed");
//   }
// };
const preloadImages = async (element) => {
  const images = element.querySelectorAll("img");

  const promises = Array.from(images).map((img) => {
    return new Promise((resolve) => {
      if (img.complete && img.naturalHeight !== 0) {
        resolve();
      } else {
        img.crossOrigin = "anonymous";
        img.onload = resolve;
        img.onerror = resolve;
      }
    });
  });

  return Promise.all(promises);
};

// const downloadPDF = async () => {

//   const element = prescriptionRef.current;

//   if (!element) {
//     toast.error("Prescription not ready");
//     return;
//   }

//   try {

//     await new Promise(resolve => setTimeout(resolve, 500));

//     //----------------------------------
//     // PRELOAD IMAGES (S3 SAFE)
//     //----------------------------------

//     const images = element.querySelectorAll("img");

//     await Promise.all(
//       Array.from(images).map(img =>
//         new Promise(resolve => {

//           if (img.complete && img.naturalHeight !== 0) {
//             resolve();
//           } else {
//             img.crossOrigin = "anonymous";
//             img.onload = resolve;
//             img.onerror = resolve;
//           }

//         })
//       )
//     );


//     //----------------------------------
//     // CANVAS CAPTURE
//     //----------------------------------

//     const canvas = await html2canvas(element, {

//       scale: 2, // safer than 3 (prevents provider crash)

//       useCORS: true,

//       allowTaint: true,

//       backgroundColor: "#ffffff",

//       scrollY: -window.scrollY

//     });


//     const imgData =
//       canvas.toDataURL("image/jpeg", 1.0);


//     //----------------------------------
//     // PDF CONFIG
//     //----------------------------------

//     const pageWidth = 794;
//     const pageHeight = 1123;

//     const marginTop = 40;
//     const marginBottom = 80;
//     const marginLeft = 40;
//     const marginRight = 40;

//     const usableWidth =
//       pageWidth - marginLeft - marginRight;

//     const usableHeight =
//       pageHeight - marginTop - marginBottom;


//     //----------------------------------
//     // IMAGE SCALE
//     //----------------------------------

//     const imgWidth = usableWidth;

//     const imgHeight =
//       (canvas.height * imgWidth) /
//       canvas.width;


//     //----------------------------------
//     // CREATE PDF
//     //----------------------------------

//     const pdf =
//       new jsPDF("p", "px", [pageWidth, pageHeight]);


//     //----------------------------------
//     // PAGINATION ENGINE (FIXED)
//     //----------------------------------
// //----------------------------------
// // PAGINATION ENGINE (FIXED WITH TOP SPACE ONLY FROM PAGE 2)
// //----------------------------------
// //----------------------------------
// // PAGINATION ENGINE (TRUE FIX)
// // spacing only from page 2 onward
// //----------------------------------

// let renderedHeight = 0;
// let pageNumber = 0;

// const nextPageTopSpace = 40;

// while (renderedHeight < canvas.height) {

//   if (pageNumber > 0) {
//     pdf.addPage();
//   }

//   //----------------------------------
//   // calculate crop height in canvas scale
//   //----------------------------------

//   const pageCanvasHeight =
//     (usableHeight * canvas.width) / usableWidth;

//   //----------------------------------
//   // create temp canvas for this page
//   //----------------------------------

//   const pageCanvas = document.createElement("canvas");
//   const pageCtx = pageCanvas.getContext("2d");

//   pageCanvas.width = canvas.width;
//   pageCanvas.height = Math.min(
//     pageCanvasHeight,
//     canvas.height - renderedHeight
//   );

//   //----------------------------------
//   // crop from main canvas
//   //----------------------------------

//   pageCtx.drawImage(
//     canvas,
//     0,
//     renderedHeight,
//     canvas.width,
//     pageCanvas.height,
//     0,
//     0,
//     canvas.width,
//     pageCanvas.height
//   );

//   //----------------------------------
//   // convert to image
//   //----------------------------------

//   const pageImg = pageCanvas.toDataURL("image/jpeg", 1.0);

//   //----------------------------------
//   // spacing logic
//   //----------------------------------

//   const topSpace = pageNumber === 0
//     ? marginTop
//     : marginTop + nextPageTopSpace;

//   //----------------------------------
//   // add image to pdf
//   //----------------------------------

//   const pageImgHeight =
//     (pageCanvas.height * usableWidth) /
//     pageCanvas.width;

//   pdf.addImage(
//     pageImg,
//     "JPEG",
//     marginLeft,
//     topSpace,
//     usableWidth,
//     pageImgHeight,
//     undefined,
//     "FAST"
//   );

//   //----------------------------------

//   renderedHeight += pageCanvasHeight;
//   pageNumber++;
// }



//     //----------------------------------
//     // SAVE
//     //----------------------------------

//     pdf.save(
//       `Prescription_${selectedPatient?.name}.pdf`
//     );

//     toast.success("PDF downloaded");

//   }

//   catch (error) {

//     console.error(error);

//     toast.error("PDF failed");

//   }

// };
const toBase64 = async (url) => {

  const res = await fetch(url, {
    mode: "cors",
    cache: "no-cache"
  });

  const blob = await res.blob();

  return new Promise((resolve) => {

    const reader = new FileReader();

    reader.onloadend = () =>
      resolve(reader.result);

    reader.readAsDataURL(blob);

  });

};
const prepareElementForPDF = async (element) => {

  const clone =
    element.cloneNode(true);

  const images =
    clone.querySelectorAll("img");

  for (const img of images) {

    try {

      const base64 =
        await toBase64(img.src);

      img.src = base64;

      await new Promise(res => {
        img.onload = res;
        img.onerror = res;
      });

    }
    catch (e) {

      console.warn(
        "Image failed:",
        img.src
      );

    }

  }

  return clone;

};
const downloadPDF = async () => {
  const element = prescriptionRef.current;
  if (!element) {
    toast.error("Not ready");
    return;
  }

  try {
    // STEP 1: PREPARE SAFE ELEMENT
    const safeElement = await prepareElementForPDF(element);
    document.body.appendChild(safeElement);
    safeElement.style.position = "fixed";
    safeElement.style.left = "-99999px";
    safeElement.style.top = "0";
    safeElement.style.width = "794px";

    await new Promise(resolve => setTimeout(resolve, 500));

    // STEP 2: CAPTURE FULL DOCUMENT
    const fullCanvas = await html2canvas(safeElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff"
    });

    document.body.removeChild(safeElement);

    // STEP 3: HEADER HEIGHT DETECT KARO fullCanvas SE
    // header = 140px rendered height * scale = 140 * 2 = 280 canvas pixels
    const headerHeightPx = 175; // PDF px mein
    const scale = 714 / fullCanvas.width; // usableWidth / canvasWidth
    const headerCanvasHeight = Math.round(headerHeightPx / scale); // canvas pixels mein

    // STEP 4: PDF CREATION
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [794, 1123]
    });

    const marginLeft = 40;
    const usableWidth = 714;
    const pageHeight = 1003; // 1123 - 40 top - 80 bottom

    let currentPos = 0;
    let pageNum = 0;

    while (currentPos < fullCanvas.height) {
      if (pageNum > 0) {
        pdf.addPage();
      }

      if (pageNum === 0) {
        // PAGE 1: Pura content as-is
        const availableCanvasHeight = Math.round(pageHeight / scale);
        const cropHeight = Math.min(availableCanvasHeight, fullCanvas.height - currentPos);

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = fullCanvas.width;
        pageCanvas.height = cropHeight;

        const ctx = pageCanvas.getContext("2d");
        ctx.drawImage(fullCanvas, 0, currentPos, fullCanvas.width, cropHeight, 0, 0, fullCanvas.width, cropHeight);

        pdf.addImage(
          pageCanvas.toDataURL("image/jpeg", 1.0),
          "JPEG",
          marginLeft, 40,
          usableWidth, cropHeight * scale
        );

        currentPos += cropHeight;
      } else {
        // PAGE 2+: fullCanvas ke TOP se header crop karo
        const scaledHeaderHeight = headerCanvasHeight * scale; // PDF px mein

        // Header - fullCanvas ke top se lelo (0 se headerCanvasHeight tak)
        const headerCanvas = document.createElement("canvas");
        headerCanvas.width = fullCanvas.width;
        headerCanvas.height = headerCanvasHeight;

        const hCtx = headerCanvas.getContext("2d");
        hCtx.drawImage(
          fullCanvas,
          0, 0,                          // source: fullCanvas ka top
          fullCanvas.width, headerCanvasHeight,
          0, 0,
          fullCanvas.width, headerCanvasHeight
        );

        pdf.addImage(
          headerCanvas.toDataURL("image/jpeg", 1.0),
          "JPEG",
          marginLeft, 15,
          usableWidth, scaledHeaderHeight
        );

        // Content
        const contentTopPad = 20;
        const availableForContent = pageHeight - scaledHeaderHeight - 15 - contentTopPad;
        const contentCanvasHeight = Math.round(availableForContent / scale);
        const cropHeight = Math.min(contentCanvasHeight, fullCanvas.height - currentPos);

        if (cropHeight <= 0) break;

        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = fullCanvas.width;
        pageCanvas.height = cropHeight;

        const ctx = pageCanvas.getContext("2d");
        ctx.drawImage(fullCanvas, 0, currentPos, fullCanvas.width, cropHeight, 0, 0, fullCanvas.width, cropHeight);

        pdf.addImage(
          pageCanvas.toDataURL("image/jpeg", 1.0),
          "JPEG",
          marginLeft, 15 + scaledHeaderHeight + contentTopPad,
          usableWidth, cropHeight * scale
        );

        currentPos += cropHeight;
      }

      pageNum++;
    }

    pdf.save(`Prescription_${selectedPatient?.name || 'Patient'}.pdf`);
    toast.success("✅ PDF ready!");

  } catch (error) {
    console.error("PDF Error:", error);
    toast.error("❌ PDF generation failed");
  }
};



[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": [
      "http://localhost:5173",
      "https://mediscript.in",
      "https://doctor.mediscript.in",
      "https://app.mediscript.in"
    ],
    "ExposeHeaders": [
      "ETag",
      "Content-Length",
      "Content-Type",
      "x-amz-request-id",
      "x-amz-id-2"
    ],
    "MaxAgeSeconds": 3000
  }
]




  const handleShareWhatsApp = () => {
    const message = `Hello ${
      selectedPatient?.name || ""
    }, your prescription is ready. Please find the attached PDF.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const safePatients = Array.isArray(patients) ? patients : [];
  console.log("safePatients", safePatients);

  // ================= RENDER =================
  return (
    <div className="page">
      {/* <div className="back-btn-wrapper">
            <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
            </div> */}
      {/* <h1 className="header">Prescription Management</h1> */}
      <div ref={topRef}></div>
      <h1
        className="header"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
        }}
      >
        <FaUserMd
          style={{
            color: "#186476",
            fontSize: "2.4rem",
          }}
        />
        Doctor Suite
      </h1>

      {/* ================= PATIENT SELECTION ================= */}
      <div className="card">
        <div className="patient-header">
          <h2 className="section-title">1. Patient Selection</h2>

          {!hasActiveConsultation && (
            <button
              className="button primary-button"
              onClick={() => setShowAddForm(true)}
            >
              + Add Patient
            </button>
          )}
        </div>

        {loading && <p>Loading patients...</p>}
        {error && <p className="error-text">{error}</p>}

        {/* 🔥 REMOVE THE SEARCH RESULTS DROPDOWN COMPLETELY */}
        {/* Show patient list only when NO patient is selected */}
        {!selectedPatient && !loading && safePatients.length > 0 && (
          <div className="patients-list">
            {safePatients.map((p) => (
              <div
                key={p._id || p.id}
                className="patient-list-item"
                onClick={() => {
                  setSelectedPatient(p);
                  setPrescription((prev) => ({
                    ...prev,
                    uhid: p.uhid || p.uhidNumber || "",
                  }));

                  const params = new URLSearchParams();
                  params.set("patientId", p._id);
                  navigate({ search: params.toString() }, { replace: true });
                }}
              >
                <strong>{p.name || p.fullName || "Unnamed"}</strong> —{" "}
                {p.uhid || p.uhidNumber || "-"} — {p.phone || p.mobile || "-"}
              </div>
            ))}
          </div>
        )}

        {!loading && !selectedPatient && safePatients.length === 0 && (
          <p>No patients found.</p>
        )}

        {/* Show selected patient info */}
        {selectedPatient && (
          <div className="patient-info">
            <p>
              <strong>Name:</strong> {selectedPatient.name || "-"}
            </p>
            <p>
              <strong>UHID:</strong> {selectedPatient.uhid || "-"}
            </p>
            <p>
              <strong>Age / Gender:</strong> {selectedPatient.age || "-"}{" "}
              {selectedPatient.ageUnit} / {selectedPatient.gender || "-"}
            </p>
            <p>
              <strong>Mobile:</strong> {selectedPatient.phone || "-"}
            </p>
            <p>
              <div className="visit-editor">
                <strong>Visit Type:</strong>{" "}
                {!isEditingVisit ? (
                  <>
                    <span
                      className={`visit-badge ${
                        selectedPatient?.visitType === "first-visit"
                          ? "visit-first"
                          : selectedPatient?.visitType === "follow-up"
                            ? "visit-follow"
                            : selectedPatient?.visitType === "review"
                              ? "visit-review"
                              : selectedPatient?.visitType === "emergency"
                                ? "visit-emergency"
                                : "visit-default"
                      }`}
                    >
                      {formatVisitType(selectedPatient?.visitType)}
                    </span>

                    <button
                      className="btn edit-btn"
                      onClick={() => setIsEditingVisit(true)}
                    >
                      Edit
                    </button>
                    <label style={{ marginLeft: 12, fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={useLastPrescription}
                        onChange={(e) =>
                          setUseLastPrescription(e.target.checked)
                        }
                        style={{ marginRight: 6 }}
                      />
                      Last Prescription
                    </label>
                  </>
                ) : (
                  <>
                    <select
                      className="visit-select"
                      value={visitTypeDraft}
                      onChange={(e) => setVisitTypeDraft(e.target.value)}
                    >
                      <option value="">Select Visit Type</option>
                      <option value="first-visit">First Visit</option>
                      <option value="follow-up">Follow-up</option>
                    </select>

                    <button
                      className="btn save-btn"
                      onClick={() =>
                        handleSaveVisitType(selectedPatient?.appointmentId)
                      }
                    >
                      Save
                    </button>

                    <button
                      className="btn reset-btn"
                      onClick={() => setIsEditingVisit(false)}
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </p>
            <div className="patient-actions">
              <button
                className="button reset-button"
                onClick={() => {
                  if (selectedPatient?._id) {
                    localStorage.removeItem(getDraftKey(selectedPatient._id));
                  }

                  setSelectedPatient(null);
                  resetPrescription();
                  setPrescription(getEmptyPrescription());
                  setUseLastPrescription(false);
                  setSelectedTemplates([]);

                  dispatch(fetchAllPatients())
                    .unwrap()
                    .catch(() => {});
                }}
              >
                Clear Patient
              </button>

              <button
                className="button fast-emr-button"
                onClick={() => {
                  toast.info("Fast EMR started pls choose the template");

                  setPrescription((prev) => ({
                    ...prev,
                    chiefComplaints: "",
                    provisionalDiagnosis: "",
                    finalDiagnosis: "",
                    customizedMedicines: [],
                    status: "draft",
                  }));

                  setTimeout(() => {
                    templateSectionRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                  }, 150);
                }}
              >
                Fast EMR
              </button>
            </div>
          </div>
        )}
      </div>

      {showAddForm && (
        <AddPatientForm
          onClose={() => setShowAddForm(false)}
          isLoading={false}
          refresh={refresh}
          setRefresh={setRefresh}
        />
      )}

      {/* ================= PRESCRIPTION FLOW ================= */}
      {selectedPatient && (
        <>
          <ClinicalHistorySection
            prescription={prescription}
            setPrescription={setPrescription}
          />
          <VitalsSection
            prescription={prescription}
            setPrescription={setPrescription}
          />
          <InvestigationsSection
            prescription={prescription}
            setPrescription={setPrescription}
          />
          <UploadSection
            selectedPatient={selectedPatient}
            prescriptions={prescriptions}
            refresh={refresh}
            setRefresh={setRefresh}
          />

          <DiagnosisSection
            prescription={prescription}
            setPrescription={setPrescription}
          />
          <div ref={templateSectionRef}>
            <AdminTemplateSection
              setSelectedLanguage={setSelectedLanguage}
              emrMedicines={prescription.customizedMedicines}
              templates={templates}
              onAutofillTemplate={autofillPrescription}
              loading={loading}
              selectedTemplates={selectedTemplates}
              onToggleTemplate={handleToggleTemplate}
            />
          </div>

          <PrescriptionBuilder
            selectedDrug={selectedDrug}
            setSelectedDrug={setSelectedDrug}
            setSearchDrug={setSearchDrug}
            searchDrug={searchDrug}
            prescription={prescription}
            setPrescription={setPrescription}
            drugs={drugs}
            onPreview={handleScrollToPreview}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
          />
          <TreatmentPlanSection
            prescription={prescription}
            setPrescription={setPrescription}
          />
          <FollowUpSection
            prescription={prescription}
            setPrescription={setPrescription}
          />
          <RedFlag
            prescription={prescription}
            setPrescription={setPrescription}
          />

          <div className="card" ref={prescriptionPreviewSectionRef}>
            <h2 className="section-title">Prescription Preview</h2>

            <PrescriptionPreview
              selectedLanguage={selectedLanguage}
              // ref={prescriptionRef}
              // prescriptionId={existingPrescriptionId}
              clinicDetails={clinicDetails}
              clinicSettings={clinicSettings}
              selectedPatient={selectedPatient}
              prescriptionMedicines={prescription.customizedMedicines}
              prescription={prescription}
              setPrescription={setPrescription}
              writtenPrescription=""
              token={accessToken}
              clinicId={clinic?.id}
              clinic={currentClinic}
              autoReminder="none"
            />
            <div className="pdf-render">
              <PrescriptionPreview
                selectedLanguage={selectedLanguage}
                ref={prescriptionRef}
                className="pdf-container"
                prescriptionId={existingPrescriptionId}
                clinicDetails={clinicDetails}
                selectedPatient={selectedPatient}
                clinicSettings={clinicSettings}
                prescriptionMedicines={prescription.customizedMedicines}
                prescription={prescription}
                clinic={currentClinic}
              />
            </div>

            {/* <div className="button-group">
              <button className="btn save-btn" onClick={handleSavePrescription}>
                <FaSave style={{ marginRight: 6 }} /> Save
              </button>

              <button className="btn edit-btn" onClick={handleDownloadPDF}>
                <FaPrint style={{ marginRight: 6 }} /> Print
              </button>

              <button className="btn edit-btn" onClick={downloadPDF}>
                <FaFilePdf style={{ marginRight: 6 }} /> Download PDF
              </button>

              {/* <button
                onClick={handleShareWhatsApp}
                style={{
                  backgroundColor: "#25D366",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px 20px",
                  fontSize: "14px",
                  fontWeight: "600",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  boxShadow: "0 4px 10px rgba(37, 211, 102, 0.3)",
                  transition: "all 0.2s ease",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.backgroundColor = "#1EBE5D")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.backgroundColor = "#25D366")
                }
              >
                <FaWhatsapp /> Send on WhatsApp
              </button> */}
            {/* </div> */} 
            <div className="button-group">
  <button className="btn save-btn" onClick={handleSavePrescription}>
    <FaSave style={{ marginRight: 6 }} /> Save
  </button>

  <button className="btn edit-btn" onClick={handleDownloadPDF}>
    <FaPrint style={{ marginRight: 6 }} /> Print
  </button>

  <button className="btn edit-btn" onClick={downloadPDF}>
    <FaFilePdf style={{ marginRight: 6 }} /> Download PDF
  </button>
</div>
          </div>
        </>
      )}

      {/* 🔝 BACK TO TOP BUTTON — YAHAN */}
      {showTopBtn && (
        <button className="back-to-top" onClick={scrollToTop}>
          ⬆
        </button>
      )}

      <style jsx>{`
        /* Patient List Styling */
        .patients-list {
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          max-height: 400px;
          overflow-y: auto;
          margin-top: 16px;
          background: #fff;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        .patient-list-item {
          padding: 14px 18px;
          cursor: pointer;
          border-bottom: 1px solid #f0f0f0;
          transition: all 0.2s ease;
          font-size: 14px;
          color: #333;
        }

        .patient-list-item:last-child {
          border-bottom: none;
        }

        .patient-list-item:hover {
          background: #e3f2fd;
          transform: translateX(4px);
          border-left: 3px solid #0d4f6c;
        }

        .patient-list-item strong {
          color: #0d4f6c;
          font-size: 15px;
          font-weight: 600;
        }

        /* Scrollbar styling for patient list */
        .patients-list::-webkit-scrollbar {
          width: 6px;
        }

        .patients-list::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }

        .patients-list::-webkit-scrollbar-thumb {
          background: #0d4f6c;
          border-radius: 10px;
        }

     .pdf-container {
  width: 794px !important;
  min-height: 1123px !important;

  padding: 40px !important;

  box-sizing: border-box;
  background: white;

  overflow: visible !important;
}



        .patients-list::-webkit-scrollbar-thumb:hover {
          background: #0b415a;
        }
      .pdf-render {
  position: fixed;

  top: -9999px;   /* ✅ screen ke bahar le jao */
  left: -9999px;

  width: 794px;
  min-height: 1123px;

  visibility: visible;   /* ✅ MUST BE visible */
  opacity: 1;            /* ✅ MUST NOT be 0 */

  pointer-events: none;

  background: white;

  z-index: 9999;
}


        .patient-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .section-title {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #0f172a;
        }

        .back-to-top {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 46px;
          height: 46px;
          border-radius: 50%;
          border: none;
          background: #0d4f6c;
          color: #fff;
          font-size: 18px;
          font-weight: bold;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
          transition: all 0.3s ease;
          z-index: 9999;
        }

        .back-to-top:hover {
          background: #0b415a;
          transform: translateY(-4px);
        }
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      .pdf-container {
  width: 794px !important;
  min-height: 1123px !important;

  padding: 40px !important;

  box-sizing: border-box;
  background: white;

  overflow: visible !important;
}


        @media print {
          body {
            -webkit-print-color-adjust: exact;
          }
        }

        .prescription-container {
          width: 210mm;
          min-height: 297mm !important;
          overflow: visible;
        }

        .page {
          padding: 40px;
          font-family: "Segoe UI", sans-serif;
          background: #f4f9fc;
          min-height: 100vh;
        }

        .header {
          text-align: center;
          color: #035f7b;
          margin-bottom: 40px;
          font-size: 2.2rem;
        }

        .card {
          background: white;
          padding: 24px;
          border-radius: 16px;
          // max-width: 800px;
          margin: 0 auto 24px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
        }

        .section-title {
          color: #024f6d;
          margin-bottom: 16px;
          font-size: 1.4rem;
        }

        .patient-search {
          display: flex;
          gap: 12px;
        }

        .input {
          flex: 1;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid #ccc;
          font-size: 1rem;
        }

        .button {
          padding: 10px 18px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }

        .primary-button {
          background: #186476;
          color: white;
        }

        .primary-button:hover {
          background: #3fa3b9;
        }

        .reset-button {
          background: #dc3545;
          color: white;
        }

        .reset-button:hover {
          background: #c82333;
        }

        .search-results {
          border: 1px solid #ddd;
          margin-top: 10px;
          border-radius: 8px;
          overflow: hidden;
        }

        .result-item {
          padding: 10px 14px;
          cursor: pointer;
          border-bottom: 1px solid #eee;
        }

        .result-item:hover {
          background: #eef7ff;
        }

        .patient-info {
          background: #eef7ff;
          padding: 14px;
          border-radius: 10px;
          margin-top: 16px;
        }
        .visit-badge {
          display: inline-block;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          margin-left: 6px;
        }

        .visit-first {
          background-color: #e3f2fd;
          color: #1565c0;
        }

        .visit-follow {
          background-color: #e8f5e9;
          color: #2e7d32;
        }

        .visit-review {
          background-color: #fff8e1;
          color: #f9a825;
        }

        .visit-emergency {
          background-color: #fdecea;
          color: #c62828;
        }

        .visit-default {
          background-color: #f5f5f5;
          color: #616161;
        }
        .button-group {
          display: flex;
          gap: 16px; /* buttons ke beech gap */
          margin-top: 20px;
        }

        .btn {
          padding: 10px 24px;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          color: white;
        }

        /* Save button style */
        .save-btn {
          background: #28a745;
        }

        .save-btn:hover {
          background: #218838;
          transform: translateY(-2px);
          box-shadow: 0 4px 10px rgba(40, 167, 69, 0.3);
        }

        /* Edit button style */
        .edit-btn {
          background: #007bff;
        }

        .edit-btn:hover {
          background: #0069d9;
          transform: translateY(-2px);
          box-shadow: 0 4px 10px rgba(0, 123, 255, 0.3);
        }
        .visit-badge {
          display: inline-block;
          padding: 6px 14px;
          border-radius: 14px;
          font-size: 13px;
          font-weight: 600;
          line-height: 1;
        }

        /* Colors */
        .visit-first {
          background: #e3f2fd;
          color: #1565c0;
        }

        .visit-follow {
          background: #e8f5e9;
          color: #2e7d32;
        }

        .visit-review {
          background: #fff8e1;
          color: #f9a825;
        }

        .visit-emergency {
          background: #fdecea;
          color: #c62828;
        }

        .visit-default {
          background: #eeeeee;
          color: #555;
        }

        /* Buttons */
        .btn {
          padding: 6px 14px;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s;
        }

        .edit-btn {
          background: #0d4f6c;
          color: #fff;
        }

        .edit-btn:hover {
          background: #0b415a;
        }

        .save-btn {
          background: #28a745;
          color: #fff;
        }

        .save-btn:hover {
          background: #218838;
        }

        .reset-btn {
          background: #6c757d;
          color: #fff;
        }

        .reset-btn:hover {
          background: #5a6268;
        }

        /* Select */
        .input {
          padding: 6px 10px;
          border-radius: 6px;
          border: 1px solid #ccc;
          font-size: 13px;
        }
        .visit-editor {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 6px;
        }

        .visit-select {
          padding: 6px 10px;
          border-radius: 6px;
          border: 1px solid #cfd8dc;
          font-size: 13px;
          outline: none;
        }

        .visit-select:focus {
          border-color: #0d4f6c;
          box-shadow: 0 0 0 1px rgba(13, 79, 108, 0.2);
        }

        /* Button tweaks */
        .btn {
          padding: 6px 14px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
        }

        .edit-btn {
          background: #0d4f6c;
          color: #fff;
        }

        .edit-btn:hover {
          background: #0b415a;
        }

        .save-btn {
          background: #28a745;
          color: #fff;
        }

        .save-btn:hover {
          background: #218838;
        }

        .reset-btn {
          background: #e0e0e0;
          color: #333;
        }

        .reset-btn:hover {
          background: #d5d5d5;
        }
        .patient-section {
          background: rgba(255, 255, 255, 0.85);
          padding: 18px 20px;
          border-radius: 14px;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);

          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .section-title {
          font-size: 18px;
          font-weight: 800;
          color: #186476;
        }

        .patient-controls {
          display: flex;
          gap: 12px;
        }

        .select-wrapper {
          position: relative;
          min-width: 220px;
        }

        .select-wrapper select {
          width: 100%;
          padding: 10px 14px;
          border-radius: 12px;
          border: 1.5px solid #cbd5e1;
          background: #f8fafc;
          font-size: 14px;
          font-weight: 600;
          color: #334155;
          outline: none;
          transition: 0.3s;
          appearance: none;
        }

        .select-wrapper::after {
          content: "▼";
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 12px;
          color: #64748b;
          pointer-events: none;
        }

        .select-wrapper select:focus {
          border-color: #0ea5e9;
          box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
          background: white;
        }

        .patient-actions {
          display: flex;
          gap: 12px;
          margin-top: 14px;
          flex-wrap: wrap;
        }
        .patient-actions .button {
          min-width: 140px;
        }

        /* Fast EMR button */
        .fast-emr-button {
          background: linear-gradient(135deg, #ff9800, #f57c00);
          color: #fff;
        }

        .fast-emr-button:hover {
          background: linear-gradient(135deg, #fb8c00, #ef6c00);
          transform: translateY(-2px);
          box-shadow: 0 6px 14px rgba(245, 124, 0, 0.35);
        }
        @media print {
          .page {
            min-height: auto !important;
          }

          .prescription-container,
          .pdf-container {
            width: 210mm !important;
            height: auto !important;
            min-height: auto !important;
          }
        }
        /* PrescriptionPreview.css ya global CSS mein */

        .pdf {
          width: 210mm !important;
          min-height: auto !important;
          height: auto !important;

          padding: 12mm !important;
          background: #fff;

          overflow: visible !important;
        }

        .pdf * {
          overflow: visible !important;
        }

        /* Prevent row breaking */
        table,
        tr,
        td,
        th {
          page-break-inside: avoid !important;
          break-inside: avoid !important;
        }

        .noBreak {
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* Allow natural wrapping */
        p,
        span,
        div {
          word-break: break-word;
          white-space: normal !important;
        }

        /* Prevent text cutting */
        .pdf p,
        .pdf div,
        .pdf span,
        .pdf td,
        .pdf th {
          page-break-inside: avoid;
          overflow: visible !important;
          text-overflow: clip !important;
        }

        /* Table specific fixes */
        .pdf table {
          width: 100% !important;
          table-layout: fixed;
          border-collapse: collapse;
        }

        .pdf td,
        .pdf th {
          padding: 8px !important;
          word-break: break-word;
          overflow: visible !important;
        }

        /* Avoid breaking these elements */
        .no-page-break {
          page-break-inside: avoid;
          break-inside: avoid;
        }

        /* Section breaks */
        .page-break-before {
          page-break-before: always;
          break-before: page;
        }

        .page-break-after {
          page-break-after: always;
          break-after: page;
        }

        /* Print specific styles */
        @media print {
          .pdf {
            margin: 0;
            padding: 20px;
          }

          .pdf * {
            overflow: visible !important;
          }
        }

       .pdf-render {
  position: fixed;

  top: -9999px;   /* ✅ screen ke bahar le jao */
  left: -9999px;

  width: 794px;
  min-height: 1123px;

  visibility: visible;   /* ✅ MUST BE visible */
  opacity: 1;            /* ✅ MUST NOT be 0 */

  pointer-events: none;

  background: white;

  z-index: 9999;
}


      `}</style>
    </div>
  );
};

export default PrescriptionManagement;






















// import React, { useState, useEffect, useRef } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import {
//   fetchAllPatients,
//   fetchPatientLastVisitHistory,
// } from "../redux/Slices/patientSlice";
// import { FaUserMd } from "react-icons/fa";
// import AddPatientForm from "./Doctor/AddPatientForm";
// import ClinicalHistorySection from "./Doctor/ClinicalHistorySection";
// import VitalsSection from "./Doctor/VitalsSection";
// import InvestigationsSection from "./Doctor/InvestigationsSection";
// import DiagnosisSection from "./Doctor/DiagnosisSection";
// import AdminTemplateSection from "./Doctor/AdminTemplateSection";
// import PrescriptionBuilder from "./Doctor/PrescriptionBuilder";
// import TreatmentPlanSection from "./Doctor/TreatmentPlanSection";
// import FollowUpSection from "./Doctor/FollowUpSection";
// import PrescriptionPreview from "./Doctor/PrescriptionPreview";
// import axiosInstance from "../utils/axiosInstance";
// import { toast } from "react-toastify";
// import UploadSection from "./Doctor/UploadSection";
// import RedFlag from "./Doctor/RedFlag";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useReactToPrint } from "react-to-print";
// import html2pdf from "html2pdf.js";
// import { FaFilePdf, FaPrint, FaSave, FaWhatsapp } from "react-icons/fa";
// import axios from "axios";
// import html2canvas from "html2canvas";
// import jsPDF from "jspdf";

// const PrescriptionManagement = () => {
//   const topRef = useRef(null);
//   const dispatch = useDispatch();
//   const prescriptionRef = useRef(null);
//   const templateSectionRef = useRef(null);
//   const prescriptionPreviewSectionRef = useRef(null);

//   const [selectedPatient, setSelectedPatient] = useState(null);
//   // const [emrMedicines, setEmrMedicines] = useState([]);

//   const [selectedLanguage, setSelectedLanguage] = useState("en");

//   const [templates, setTemplates] = useState([]);
//   const clinicId = localStorage.getItem("selectedClinicId");
//   const [prescriptions, setPrescriptions] = useState([]);
//   const [searchDrug, setSearchDrug] = useState("");
//   const [selectedDrug, setSelectedDrug] = useState("");
//   const [drugs, setDrugs] = useState([]);
//   const [search, setSearch] = useState("");
//   const [existingPrescriptionId, setExistingPrescriptionId] = useState(null);
//   const location = useLocation();
//   const query = new URLSearchParams(location.search);
//   const patientIdFromQuery = query.get("patientId");
//   const [refresh, setRefresh] = useState(false);
//   const [clinicDetails, setClinicDetails] = useState(null);
//   const [isEditingVisit, setIsEditingVisit] = useState(false);
//   const [visitType, setVisitType] = useState("");
//   const [useLastPrescription, setUseLastPrescription] = useState(false);

//   const [clinicSettings, setClinicSettings] = useState(null);

//   const [searchResults, setSearchResults] = useState([]);
//   const navigate = useNavigate();

//   const [showAddForm, setShowAddForm] = useState(false);

//   console.log("selectedPatient", selectedPatient);
//   console.log("prescriptionspppppp", prescriptions);

//   const isInConsultation =
//     selectedPatient?.appointmentStatus === "IN_CONSULTATION";
//   // const [prescription, setPrescription] = useState({
//   //   uhid: "",
//   //   chiefComplaints: "",
//   //   hpi: "",
//   //   pastMedicalHistory: "",
//   //   pastSurgicalHistory: "",
//   //   familyHistory: "",
//   //   allergies: "",
//   //   socialHistory: "",

//   //   vitals: {
//   //     heightCm: "",
//   //     weightKg: "",
//   //     bmi: "",
//   //     bp: "",
//   //     pulse: "",
//   //     temperature: "",
//   //     respiration: "",
//   //     spo2: "",
//   //   },

//   //   examinationFindings: "",
//   //   investigations: [],

//   //   provisionalDiagnosis: "",
//   //   finalDiagnosis: "",

//   //   customizedMedicines: [],

//   //   treatmentPlan: {
//   //     lifestyleAdvice: "",
//   //     procedures: "",
//   //     referrals: "",
//   //     notes: "",
//   //   },

//   //   prescriptionText: "",
//   //   doctorComments: "",

//   //   redFlags: {
//   //     isPresent: false,
//   //     notes: "",
//   //   },

//   //   followUp: {
//   //     nextAppointmentDate: "",
//   //     reminder: {
//   //       sms: false,
//   //       whatsapp: false,
//   //     },
//   //   },

//   //   status: "draft",
//   // });
//   console.log("existingPrescriptionId", existingPrescriptionId);
//   console.log("searchDrug", searchDrug);
//   const [showTopBtn, setShowTopBtn] = useState(false);

//   const { list: consultationPatients } = useSelector((state) => state.patients);

//   // 🔥 THIS IS THE CONDITION
//   const hasActiveConsultation = consultationPatients.length > 0;

//   useEffect(() => {
//     const handleScroll = () => {
//       setShowTopBtn(window.scrollY > 400); // 400px ke baad show
//     };

//     window.addEventListener("scroll", handleScroll);
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   const [prescription, setPrescription] = useState({
//     language: "en", // 🔥 ADD THIS
//     chiefComplaintsByTemplate: {},
//     provisionalByTemplate: {},
//     finalByTemplate: {},
//     commentsByTemplate: {},
//     treatmentByTemplate: {},
//     uhid: "",
//     chiefComplaints: "",
//     patientIllness: "",
//     hpi: "",

//     pastMedicalHistory: "",
//     pastSurgicalHistory: "",
//     familyHistory: "",
//     allergies: "",
//     socialHistory: "",

//     vitals: {
//       heightCm: "",
//       weightKg: "",
//       weight: "",
//       bmi: "",
//       bp: "",
//       pulse: "",
//       temperature: "",
//       respiration: "",
//       spo2: "",
//     },

//     examinationFindings: "",
//     investigations: [],

//     provisionalDiagnosis: "",
//     finalDiagnosis: "",

//     customizedMedicines: [],

//     treatmentPlan: {
//       lifestyleAdvice: "",
//       procedures: "",
//       referrals: "",
//       notes: "",
//     },

//     prescriptionText: "",
//     doctorComments: "",

//     redFlags: {
//       isPresent: false,
//       notes: "",
//     },

//     followUp: {
//       nextAppointmentDate: "",
//       reminder: {
//         sms: false,
//         whatsapp: false,
//       },
//     },

//     status: "draft",
//   });

//   console.log("Prescription Data:", prescription);

//   useEffect(() => {
//     console.log("UPDATED prescription:", prescription);
//   }, [prescription]);

//   const getDraftKey = (patientId) =>
//     `PRESCRIPTION_DRAFT_${clinicId}_${patientId}`;

//   useEffect(() => {
//     fetchClinicDetails();
//   }, []);

//   useEffect(() => {
//     if (!clinicId) return;
//     const token = localStorage.getItem("token");
//     axios
//       .get(`https://api.mediscript.in/api/prescription-setting/${clinicId}`, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       })
//       .then((res) => {
//         setClinicSettings(res.data.settings);
//       })
//       .catch((err) => {
//         console.error("Prescription settings error:", err);
//       });
//   }, [clinicId]);

//   // useEffect(() => {
//   //   if (!selectedPatient?._id) return;

//   //   const key = getDraftKey(selectedPatient._id);

//   //   const timer = setTimeout(() => {
//   //     localStorage.setItem(key, JSON.stringify(prescription));
//   //     console.log("Draft auto-saved");
//   //   }, 800); // debounce

//   //   return () => clearTimeout(timer);
//   // }, [prescription, selectedPatient]);

//   // useEffect(() => {
//   //   if (!selectedPatient?._id) return;

//   //   const key = getDraftKey(selectedPatient._id);
//   //   const savedDraft = localStorage.getItem(key);

//   //   if (savedDraft) {
//   //     try {
//   //       setPrescription(JSON.parse(savedDraft));
//   //       toast.info("Draft restored");
//   //     } catch (e) {
//   //       console.error("Draft restore failed", e);
//   //     }
//   //   }
//   // }, [selectedPatient]);

//   useEffect(() => {
//     if (!selectedPatient?._id) return;

//     const key = selectedPatient?._id && getDraftKey(selectedPatient._id);
//     const savedDraft = localStorage.getItem(key);

//     if (savedDraft) {
//       try {
//         const parsed = JSON.parse(savedDraft);

//         setPrescription((prev) => ({
//           ...prev,
//           ...parsed,
//         }));

//         toast.info("Draft restored");
//       } catch (e) {
//         console.error("Draft restore failed", e);
//       }
//     }
//   }, [selectedPatient]);

//   const normalizeInvestigationsForPrescription = (inv) => {
//     if (!inv) return [];

//     // already correct format
//     if (Array.isArray(inv) && inv[0]?.type) return inv;

//     // case: [{ name: { lab, imaging } }]
//     if (Array.isArray(inv) && typeof inv[0]?.name === "object") {
//       return Object.entries(inv[0].name)
//         .filter(([, value]) => value)
//         .map(([key, value]) => ({
//           type: key === "lab" ? "Lab" : "Imaging",
//           name: value,
//           result: "",
//           recommendation: "",
//         }));
//     }

//     return [];
//   };

//   const fetchClinicDetails = async () => {
//     try {
//       const res = await axiosInstance.get(`/api/clinic/${clinicId}`);
//       setClinicDetails(res.data.doctor || {});
//       console.log("clinicDetails", res.clinic);
//     } catch (error) {
//       console.log("Error", error);
//     }
//   };

//   const fetchPrescriptionById = async () => {
//     if (!selectedPatient?._id || !visitType) return;

//     try {
//       const res = await axiosInstance.get(
//         `/api/doctor/prescriptions/patient/history?patientId=${selectedPatient._id}&visitType=${visitType}`,
//       );

//       const list = res.data?.data || [];
//       console.log("list", list);

//       // if(list.length>0){
//       //    toast.info("You have already Prescrition")

//       // }

//       if (!list.length) {
//         // toast.info("You have already Prescrition")
//         return;
//       }

//       const p = list[0]; // latest snapshot

//       console.log("Loaded prescription:", p);

//       setExistingPrescriptionId(
//         p.prescriptionId || p.prescriptionMongoId || null,
//       );
//       setPrescriptions(list);

//       setPrescription({
//         uhid: selectedPatient.uhid || "",

//         chiefComplaints: p.chiefComplaints || "",
//         hpi: p.hpi || "",
//         pastMedicalHistory: p.pastMedicalHistory || "",
//         pastSurgicalHistory: p.pastSurgicalHistory || "",
//         familyHistory: p.familyHistory || "",
//         allergies: p.allergies || "",
//         socialHistory: p.socialHistory || "",

//         vitals: {
//           heightCm: p.vitals?.heightCm || "",
//           weightKg: p.vitals?.weightKg || "",
//           bmi: p.vitals?.bmi || "",
//           bp: p.vitals?.bp || "",
//           pulse: p.vitals?.pulse || "",
//           temperature: p.vitals?.temperature || "",
//           respiration: p.vitals?.respiration || "",
//           spo2: p.vitals?.spo2 || "",
//         },

//         examinationFindings: p.examinationFindings || "",
//         investigations: Array.isArray(p.investigations)
//           ? p.investigations
//           : p.investigations
//             ? [{ name: p.investigations }]
//             : [],

//         provisionalDiagnosis: p.provisionalDiagnosis || "",
//         finalDiagnosis: p.finalDiagnosis || "",

//         customizedMedicines: p.customizedMedicines || [],

//         treatmentPlan: {
//           lifestyleAdvice: p.treatmentPlan?.lifestyleAdvice || "",
//           procedures: p.treatmentPlan?.procedures || "",
//           referrals: p.treatmentPlan?.referrals || "",
//           notes: p.treatmentPlan?.notes || "",
//         },

//         prescriptionText: p.prescriptionText || "",
//         doctorComments: p.doctorComments || "",

//         redFlags: {
//           isPresent: p.redFlags?.isPresent || false,
//           notes: p.redFlags?.notes || "",
//         },

//         followUp: {
//           nextAppointmentDate: p.followUp?.nextAppointmentDate || "",
//           reminder: {
//             sms: p.followUp?.reminder?.sms || false,
//             whatsapp: p.followUp?.reminder?.whatsapp || false,
//           },
//         },

//         status: p.prescriptionId?.status || "draft",
//       });
//     } catch (error) {
//       console.log("fetchPrescription error", error);
//     }
//   };

//   const handleScrollToPreview = () => {
//     prescriptionPreviewSectionRef.current?.scrollIntoView({
//       behavior: "smooth",
//       block: "start",
//     });
//   };

//   const fetchTemplates = async () => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/doctor/prescriptions/clinic/${clinicId}`,
//       );
//       setTemplates(res.data || []);
//       console.log("dataaaaa", res.data);
//     } catch (error) {
//       console.log("error", error);
//     }
//   };

//   useEffect(() => {
//     fetchTemplates();
//   }, []);

//   useEffect(() => {
//     const debounce = setTimeout(() => {
//       fetchDrug();
//     }, 400);

//     return () => clearTimeout(debounce);
//   }, [selectedDrug, searchDrug]);

//   const fetchDrug = async () => {
//     try {
//       const res = await axiosInstance.get(
//         `/api/clinic/drugliberary/doctor?clinicId=${clinicId}&search=${searchDrug}`,
//       );
//       setDrugs(res.data.data || []);
//     } catch (error) {
//       console.log("Error", error);
//     }
//   };

//   useEffect(() => {
//     if (!useLastPrescription || !selectedPatient) return;

//     // 1️⃣ force visitType
//     setVisitType("last-visit");

//     // 2️⃣ fetch last prescription
//     dispatch(
//       fetchPatientLastVisitHistory({
//         patientId: selectedPatient._id,
//       }),
//     )
//       .unwrap()
//       .then((res) => {
//         const list = res?.data || res || [];
//         if (!list.length) {
//           toast.info("No last prescription found");
//           return;
//         }

//         const p = list[0]; // latest

//         // 3️⃣ Autofill prescription
//         setPrescription((prev) => ({
//           ...prev,

//           chiefComplaints: p.chiefComplaints || "",
//           hpi: p.hpi || "",
//           pastMedicalHistory: p.pastMedicalHistory || "",
//           pastSurgicalHistory: p.pastSurgicalHistory || "",
//           familyHistory: p.familyHistory || "",
//           allergies: p.allergies || "",
//           socialHistory: p.socialHistory || "",

//           vitals: p.vitals || prev.vitals,
//           examinationFindings: p.examinationFindings || "",
//           investigations: normalizeInvestigationsForPrescription(
//             p.investigations,
//           ),

//           provisionalDiagnosis: p.provisionalDiagnosis || "",
//           finalDiagnosis: p.finalDiagnosis || "",
//           // ✅ FIX HERE

//           customizedMedicines: p.customizedMedicines || [],

//           treatmentPlan: p.treatmentPlan || prev.treatmentPlan,

//           doctorComments: p.doctorComments || "",
//           redFlags: p.redFlags || prev.redFlags,
//           followUp: p.followUp || prev.followUp,

//           status: "draft",
//         }));

//         toast.success("Last prescription loaded");
//       })
//       .catch(() => {
//         toast.error("Failed to load last prescription");
//       });
//   }, [useLastPrescription, selectedPatient]);

//   const mapMedicines = (medicines = []) => {
//     console.log("medicines", medicines);

//     return medicines.map((med, index) => ({
//       id: index + 1,

//       // ✅ CORRECT FIELD NAMES
//       medicineName: med.medicineName || "",
//       brandName: med.defaultBrandName || "",

//       dosage: med.dosage || "",
//       route: med.route || "",

//       // 🔥 THIS WAS THE BIG ISSUE
//       frequency: med.frequency || "",
//       unit: med.unit || "",

//       form: med.form || "",
//       duration: med.duration || "",

//       remark: med.timings,
//       instructions: med.instructions || "",
//     }));
//   };

//   // const mapMedicines = (medicines = []) => {
//   //   console.log("map",medicines)
//   //   return medicines.map((med, index) => ({
//   //     id: index + 1,

//   //     medicineName: med.medicineName || "",
//   //     brandName: med.defaultBrandName || "",
//   //     dosage: med.dosage || "",
//   //     route: med.route || "",

//   //     // 🚫 DO NOT bind API free-text to dropdown
//   //     frequency: med.frequency,
//   //     instructions: med.instructions|| "",

//   //     // ✅ ALWAYS SHOW INSTRUCTIONS

//   //     form: med.form || "",
//   //     duration: med.duration || "",
//   //     remark: "",
//   //   }));
//   // };

//   const {
//     list: patients,
//     loading,
//     error,
//   } = useSelector((state) => state.patients);
//   console.log("patients array?", patients, Array.isArray(patients));

//   const { clinic, accessToken } = useSelector((state) => state.auth);
//   const {
//     currentClinic,
//     loading: clinicLoading,
//     error: clinicError,
//     message: clinicMessage,
//   } = useSelector((state) => state.clinic);
//   const [selectedTemplates, setSelectedTemplates] = useState([]);
//   // Inside PrescriptionManagement component
//   // const handleToggleTemplate = (templates) => {
//   //   setSelectedTemplates(templates);

//   //   const allMedicines = [];
//   //   let doctorComments = "";
//   //   const allProvisionalDiagnosis = [];
//   //   const allFinalDiagnosis = [];

//   //   templates.forEach((template) => {
//   //     if (!template.templates?.length) return;

//   //     const tempData = template.templates[0];

//   //     // Medicines
//   //     const mapped = mapMedicines(tempData.treatmentPlan?.medicines || []);
//   //     allMedicines.push(...mapped);
//   //     console.log("All Medicine", allMedicines);

//   //     // Doctor comments
//   //     if (template.doctorComments) {
//   //       doctorComments += template.doctorComments + "\n";
//   //     }

//   //     // Provisional Diagnosis
//   //     const provisional = tempData.diagnosis?.provisional;
//   //     if (provisional) {
//   //       if (Array.isArray(provisional)) {
//   //         allProvisionalDiagnosis.push(...provisional);
//   //       } else {
//   //         allProvisionalDiagnosis.push(provisional);
//   //       }
//   //     }

//   //     // Final Diagnosis
//   //     const finalDiag = tempData.diagnosis?.final;
//   //     if (finalDiag) {
//   //       if (Array.isArray(finalDiag)) {
//   //         allFinalDiagnosis.push(...finalDiag);
//   //       } else {
//   //         allFinalDiagnosis.push(finalDiag);
//   //       }
//   //     }
//   //   });

//   //   console.log("allProvisionalDiagnosis", allProvisionalDiagnosis);

//   //   //  SINGLE SOURCE OF TRUTH
//   //   setPrescription((prev) => ({
//   //     ...prev,

//   //     customizedMedicines: allMedicines,
//   //     doctorComments: doctorComments.trim(),

//   //     // 🔥 STRING FORMAT (NO SPACE)
//   //     provisionalDiagnosis: allProvisionalDiagnosis.join(","),
//   //     finalDiagnosis: allFinalDiagnosis.join(","),
//   //   }));
//   // };
//   const handleToggleTemplate = (templates) => {
//     setSelectedTemplates(templates);
//   };

//   useEffect(() => {
//     if (!selectedPatient?._id) return;

//     const key = getDraftKey(selectedPatient._id);

//     const timer = setTimeout(() => {
//       localStorage.setItem(key, JSON.stringify(prescription));
//       console.log("Draft auto-saved");
//     }, 800);

//     return () => clearTimeout(timer);
//   }, [prescription, selectedPatient?._id]);

//   // useEffect(() => {
//   //   if (!selectedPatient?._id) return;

//   //   const key = getDraftKey(selectedPatient._id);
//   //   const savedDraft = localStorage.getItem(key);

//   //   if (savedDraft) {
//   //     try {
//   //       setPrescription(JSON.parse(savedDraft));
//   //       toast.info("Draft restored");
//   //     } catch (e) {
//   //       console.error("Draft restore failed", e);
//   //     }
//   //   }
//   // }, [selectedPatient]);

//   // Add a small helper to reset prescription if needed
//   const resetPrescription = () => {
//     setPrescription((prev) => ({
//       ...prev,
//       customizedMedicines: [],
//       doctorComments: "",
//     }));
//   };

//   // const autofillPrescription = (template) => {

//   //   if (!template?.templates?.length) return;

//   //   const tempData = template.templates[0];
//   //   console.log("tempData123", tempData);

//   //   const mappedMedicines = mapMedicines(
//   //     tempData.treatmentPlan?.medicines || []
//   //   );

//   //   setPrescription((prev) => ({
//   //     ...prev,

//   //     doctorComments: template.doctorComments || "",

//   //     chiefComplaints: tempData.clinicalHistory?.chiefComplaint || "",

//   //     provisionalDiagnosis: tempData.diagnosis?.provisional || "",

//   //     finalDiagnosis: tempData.diagnosis?.final || "",

//   //     // investigations: tempData.clinicalHistory?.investigations
//   //     //   ? [tempData.clinicalHistory.investigations]
//   //     //   : [],

//   //     treatmentPlan: {
//   //       lifestyleAdvice: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
//   //       procedures: tempData.treatmentPlan?.procedures || "",
//   //       referrals: tempData.treatmentPlan?.referrals || "",
//   //       notes: "",
//   //     },

//   //     // 🔥 MAIN FIX — SINGLE SOURCE OF TRUTH
//   //     customizedMedicines: mappedMedicines,

//   //     followUp: {
//   //       ...prev.followUp,
//   //       proceduresAdvised: tempData.treatmentPlan?.procedures || "",
//   //       referrals: tempData.treatmentPlan?.referrals || "",
//   //     },
//   //   }));
//   // };

//   // console.log("currentClinic",currentClinic)

//   // const autofillPrescription = ({ template, action }) => {
//   //   if (!template?.templates?.length) return;

//   //   const tempData = template.templates[0];

//   //   const tid = template._id;

//   //   setPrescription((prev) => {
//   //     // 🧱 SAFETY: normalize old / partial prescriptions
//   //     prev = {
//   //       ...prev,
//   //       chiefComplaintsByTemplate: prev.chiefComplaintsByTemplate || {},
//   //       provisionalByTemplate: prev.provisionalByTemplate || {},
//   //       finalByTemplate: prev.finalByTemplate || {},
//   //       commentsByTemplate: prev.commentsByTemplate || {},
//   //       treatmentByTemplate: prev.treatmentByTemplate || {},
//   //     };

//   //     let next = { ...prev };

//   //     // 🧹 REMOVE MODE
//   //     if (action === "remove") {
//   //       delete next.chiefComplaintsByTemplate[tid];
//   //       delete next.provisionalByTemplate[tid];
//   //       delete next.finalByTemplate[tid];
//   //       delete next.commentsByTemplate[tid];
//   //       delete next.treatmentByTemplate[tid];

//   //       next.customizedMedicines = prev.customizedMedicines.filter(
//   //         (m) => m._sourceTemplate !== tid
//   //       );
//   //     }

//   //     // ➕ ADD MODE
//   //     else {
//   //       next.chiefComplaintsByTemplate[tid] =
//   //         tempData.clinicalHistory?.chiefComplaint || "";

//   //       // 🧠 FIXED DIAGNOSIS UPDATE
//   //       // const newProvisional = tempData.diagnosis?.provisional || "";
//   //       // const newFinal = tempData.diagnosis?.final || "";

//   //       // next.provisionalByTemplate = {
//   //       //   ...next.provisionalByTemplate,
//   //       //   [tid]: newProvisional
//   //       // };

//   //       // next.finalByTemplate = {
//   //       //   ...next.finalByTemplate,
//   //       //   [tid]: newFinal
//   //       // };
//   //       // next.chiefComplaintsByTemplate[tid] =
//   //       //     tempData.clinicalHistory?.chiefComplaint || "";

//   //       next.provisionalByTemplate[tid] =
//   //         tempData.clinicalHistory.diagnosis?.provisional || "";

//   //       next.finalByTemplate[tid] =
//   //         tempData.clinicalHistory.diagnosis?.final || "";

//   //       next.commentsByTemplate[tid] = template.doctorComments || "";

//   //       next.commentsByTemplate[tid] = template.doctorComments || "";

//   //       next.treatmentByTemplate[tid] = {
//   //         lifestyle: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
//   //         procedures: tempData.treatmentPlan?.procedures || "",
//   //         referrals: tempData.treatmentPlan?.referrals || "",
//   //       };

//   //       const meds = tempData.treatmentPlan?.medicines || [];

//   //       next.customizedMedicines = [
//   //         ...prev.customizedMedicines,
//   //         ...meds.map((m) => ({
//   //           ...mapMedicines([m])[0],
//   //           _sourceTemplate: tid,
//   //         })),
//   //       ];
//   //     }

//   //     // 🔗 MERGE VIEW FOR UI
//   //     const mergedProvisional = Object.values(next.provisionalByTemplate).join(
//   //       ", "
//   //     );
//   //     const mergedFinal = Object.values(next.finalByTemplate).join(", ");

//   //     next = {
//   //       ...next,
//   //       chiefComplaints: Object.values(next.chiefComplaintsByTemplate).join(
//   //         " | "
//   //       ),
//   //       provisionalDiagnosis: mergedProvisional,
//   //       finalDiagnosis: mergedFinal,
//   //       doctorComments: Object.values(next.commentsByTemplate).join("\n"),
//   //     };

//   //     const allTreatments = Object.values(next.treatmentByTemplate);

//   //     next.treatmentPlan = {
//   //       ...prev.treatmentPlan,
//   //       lifestyleAdvice: allTreatments
//   //         .map((t) => t.lifestyle)
//   //         .filter(Boolean)
//   //         .join(" | "),
//   //       procedures: allTreatments
//   //         .map((t) => t.procedures)
//   //         .filter(Boolean)
//   //         .join(" | "),
//   //       referrals: allTreatments
//   //         .map((t) => t.referrals)
//   //         .filter(Boolean)
//   //         .join(" | "),
//   //     };

//   //     return next;
//   //   });
//   // };

//   // const autofillPrescription = ({ template, action }) => {
//   //   if (!template?.templates?.length) return;

//   //   const tempData = template.templates[0];
//   //   const tid = template._id;

//   //   setPrescription((prev) => {
//   //     // 🧱 Normalize state
//   //     prev = {
//   //       ...prev,
//   //       chiefComplaintsByTemplate: prev.chiefComplaintsByTemplate || {},
//   //       provisionalByTemplate: prev.provisionalByTemplate || {},
//   //       finalByTemplate: prev.finalByTemplate || {},
//   //       commentsByTemplate: prev.commentsByTemplate || {},
//   //       treatmentByTemplate: prev.treatmentByTemplate || {},
//   //       customizedMedicines: prev.customizedMedicines || [],
//   //       treatmentPlan: prev.treatmentPlan || {},
//   //     };

//   //     let next = { ...prev };

//   //     // 🧹 REMOVE MODE
//   //     if (action === "remove") {
//   //       delete next.chiefComplaintsByTemplate[tid];
//   //       delete next.provisionalByTemplate[tid];
//   //       delete next.finalByTemplate[tid];
//   //       delete next.commentsByTemplate[tid];
//   //       delete next.treatmentByTemplate[tid];

//   //       next.customizedMedicines = prev.customizedMedicines.filter(
//   //         (m) => m._sourceTemplate !== tid,
//   //       );
//   //       next.investigations = prev.investigations.filter(
//   //         (i) => i._sourceTemplate !== tid,
//   //       );
//   //     }

//   //     // ➕ ADD MODE
//   //     else {
//   //       // --- Chief Complaints
//   //       next.chiefComplaintsByTemplate[tid] = [
//   //         prev.chiefComplaints,
//   //         tempData.clinicalHistory?.chiefComplaint,
//   //       ]
//   //         .filter(Boolean)

//   //         .join(", ");

//   //       // --- Diagnosis
//   //       next.provisionalByTemplate[tid] = [
//   //         prev.provisionalDiagnosis,
//   //         tempData.clinicalHistory?.diagnosis?.provisional,
//   //       ]
//   //         .filter(Boolean)
//   //         .join(", ");

//   //       next.finalByTemplate[tid] = [
//   //         prev.finalDiagnosis,
//   //         tempData.clinicalHistory?.diagnosis?.final,
//   //       ]
//   //         .filter(Boolean)
//   //         .join(", ");

//   //       // --- Doctor Comments
//   //       next.commentsByTemplate[tid] = [
//   //         prev.doctorComments,
//   //         template.doctorComments,
//   //       ]
//   //         .filter(Boolean)
//   //         .join("\n");

//   //       // --- Treatment by template
//   //       next.treatmentByTemplate[tid] = {
//   //         lifestyle: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
//   //         procedures: tempData.treatmentPlan?.procedures || "",
//   //         referrals: tempData.treatmentPlan?.referrals || "",
//   //       };

//   //       // ✅ INVESTIGATIONS FIX
//   //       const investigation = tempData.clinicalHistory?.investigations;

//   //       if (investigation) {
//   //         next.investigations = [
//   //           ...(prev.investigations || []),
//   //           {
//   //             name: investigation,
//   //             _sourceTemplate: tid, // ✅ REQUIRED
//   //           },
//   //         ];
//   //       }

//   //       // --- Medicines
//   //       // --- Medicines (✅ DUPLICATE SAFE)
//   //       const meds = mapMedicines(tempData.treatmentPlan?.medicines || []);

//   //       // 🔑 DUPLICATE KEY (NO NORMALIZATION, as you asked)
//   //       const makeKey = (m) => `${m.medicineName}_${m.dosage}_${m.unit}`;

//   //       // 🔍 Filter unique medicines
//   //       const uniqueMeds = meds.filter(
//   //         (newMed) =>
//   //           !prev.customizedMedicines.some(
//   //             (existing) => makeKey(existing) === makeKey(newMed),
//   //           ),
//   //       );

//   //       next.customizedMedicines = [
//   //         ...prev.customizedMedicines,
//   //         ...uniqueMeds.map((m) => ({
//   //           ...m,
//   //           _sourceTemplate: tid,
//   //         })),
//   //       ];
//   //     }

//   //     // 🔗 MERGED VIEW FOR UI
//   //     next.chiefComplaints = Object.values(next.chiefComplaintsByTemplate)
//   //       .filter(Boolean)
//   //       .join(", ");

//   //     next.provisionalDiagnosis = Object.values(next.provisionalByTemplate)
//   //       .filter(Boolean)
//   //       .join(", ");

//   //     next.finalDiagnosis = Object.values(next.finalByTemplate)
//   //       .filter(Boolean)
//   //       .join(", ");

//   //     next.doctorComments = Object.values(next.commentsByTemplate)
//   //       .filter(Boolean)
//   //       .join("\n");

//   //     // 🧪 Treatment: merge user + templates
//   //     const allTreatments = Object.values(next.treatmentByTemplate);

//   //     const templateLifestyle = allTreatments
//   //       .map((t) => t.lifestyle)
//   //       .filter(Boolean)
//   //       .join(", ");

//   //     const templateProcedures = allTreatments
//   //       .map((t) => t.procedures)
//   //       .filter(Boolean)
//   //       .join(", ");

//   //     const templateReferrals = allTreatments
//   //       .map((t) => t.referrals)
//   //       .filter(Boolean)
//   //       .join(", ");

//   //     next.treatmentPlan = {
//   //       ...prev.treatmentPlan,
//   //       lifestyleAdvice: [prev.treatmentPlan.lifestyleAdvice, templateLifestyle]
//   //         .filter(Boolean)
//   //         .join(", "),
//   //       procedures: [prev.treatmentPlan.procedures, templateProcedures]
//   //         .filter(Boolean)
//   //         .join(", "),
//   //       referrals: [prev.treatmentPlan.referrals, templateReferrals]
//   //         .filter(Boolean)
//   //         .join(", "),
//   //     };

//   //     return next;
//   //   });
//   // };

//   const autofillPrescription = ({ template, action }) => {
//     if (!template?.templates?.length) return;

//     const tempData = template.templates[0];
//     const tid = template._id;

//     setPrescription((prev) => {
//       // 🧱 Normalize state
//       prev = {
//         ...prev,
//         chiefComplaintsByTemplate: prev.chiefComplaintsByTemplate || {},
//         provisionalByTemplate: prev.provisionalByTemplate || {},
//         finalByTemplate: prev.finalByTemplate || {},
//         commentsByTemplate: prev.commentsByTemplate || {},
//         treatmentByTemplate: prev.treatmentByTemplate || {},
//         customizedMedicines: prev.customizedMedicines || [],
//         investigations: prev.investigations || [], // ✅ FIX 1
//         treatmentPlan: prev.treatmentPlan || {},
//       };

//       let next = { ...prev };
//       if (
//         action === "add" &&
//         tempData?.treatmentPlan?.medicines?.length === 0
//       ) {
//         return prev; // ❌ empty template se overwrite mat karo
//       }

//       if (action === "update-language") {
//         next.chiefComplaintsByTemplate = { ...prev.chiefComplaintsByTemplate };
//         next.provisionalByTemplate = { ...prev.provisionalByTemplate };
//         next.finalByTemplate = { ...prev.finalByTemplate };
//         next.commentsByTemplate = { ...prev.commentsByTemplate };
//         next.treatmentByTemplate = { ...prev.treatmentByTemplate };

//         delete next.chiefComplaintsByTemplate[tid];
//         delete next.provisionalByTemplate[tid];
//         delete next.finalByTemplate[tid];
//         delete next.commentsByTemplate[tid];
//         delete next.treatmentByTemplate[tid];

//         next.customizedMedicines = prev.customizedMedicines.filter(
//           (m) => m._sourceTemplate !== tid,
//         );

//         next.investigations = prev.investigations.filter(
//           (i) => i._sourceTemplate !== tid,
//         );

//         action = "add"; // treat as fresh add
//       }

//       // ================= REMOVE =================
//       if (action === "remove") {
//         delete next.chiefComplaintsByTemplate[tid];
//         delete next.provisionalByTemplate[tid];
//         delete next.finalByTemplate[tid];
//         delete next.commentsByTemplate[tid];
//         delete next.treatmentByTemplate[tid];

//         next.customizedMedicines = prev.customizedMedicines.filter(
//           (m) => m._sourceTemplate !== tid,
//         );

//         next.investigations = prev.investigations.filter(
//           (i) => i._sourceTemplate !== tid,
//         );
//       }

//       // ================= ADD =================
//       else {
//         const activeLanguage =
//           template.language || template.selectedLanguage || "English";

//         // 1️⃣ template ki purani medicines hatao
//         const cleanedMedicines = prev.customizedMedicines.filter(
//           (m) => m._sourceTemplate !== tid,
//         );

//         // 2️⃣ sirf selected language ki medicines map karo
//         const meds = mapMedicines(tempData.treatmentPlan?.medicines || []).map(
//           (m) => ({
//             ...m,
//             _sourceTemplate: tid,
//             _language: activeLanguage,
//           }),
//         );

//         // 3️⃣ FINAL SET (sirf ek baar)
//         next.customizedMedicines = [...cleanedMedicines, ...meds];

//         // ===== other template data =====
//         next.chiefComplaintsByTemplate[tid] =
//           tempData.clinicalHistory?.chiefComplaint || "";

//         next.provisionalByTemplate[tid] =
//           tempData.clinicalHistory?.diagnosis?.provisional || "";

//         next.finalByTemplate[tid] =
//           tempData.clinicalHistory?.diagnosis?.final || "";

//         next.commentsByTemplate[tid] = template.doctorComments || "";

//         next.treatmentByTemplate[tid] = {
//           lifestyle: tempData.treatmentPlan?.lifestyleAdvice?.text || "",
//           procedures: tempData.treatmentPlan?.procedures || "",
//           referrals: tempData.treatmentPlan?.referrals || "",
//         };

//         const investigation = tempData.clinicalHistory?.investigations;
//         if (investigation) {
//           next.investigations = [
//             ...prev.investigations.filter((i) => i._sourceTemplate !== tid),
//             {
//               name: investigation,
//               _sourceTemplate: tid,
//             },
//           ];
//         }
//       }

//       // ================= MERGED VIEW =================
//       next.chiefComplaints = Object.values(next.chiefComplaintsByTemplate)
//         .filter(Boolean)
//         .join(", ");

//       next.provisionalDiagnosis = Object.values(next.provisionalByTemplate)
//         .filter(Boolean)
//         .join(", ");

//       next.finalDiagnosis = Object.values(next.finalByTemplate)
//         .filter(Boolean)
//         .join(", ");

//       next.doctorComments = Object.values(next.commentsByTemplate)
//         .filter(Boolean)
//         .join("\n");

//       // ✅ FIX 2: rebuild treatment only from active templates
//       const allTreatments = Object.values(next.treatmentByTemplate);

//       next.treatmentPlan = {
//         ...prev.treatmentPlan,
//         lifestyleAdvice: allTreatments
//           .map((t) => t.lifestyle)
//           .filter(Boolean)
//           .join(", "),
//         procedures: allTreatments
//           .map((t) => t.procedures)
//           .filter(Boolean)
//           .join(", "),
//         referrals: allTreatments
//           .map((t) => t.referrals)
//           .filter(Boolean)
//           .join(", "),
//       };

//       return next;
//     });
//   };

//   // const [searchResults, setSearchResults] = useState([]);
//   // const navigate = useNavigate();

//   // const [showAddForm, setShowAddForm] = useState(false);

//   useEffect(() => {
//     fetchPrescriptionById();
//   }, [selectedPatient, refresh, visitType]);

//   // ================= FETCH PATIENTS =================
//   useEffect(() => {
//     const clinicId = clinic?.id || localStorage.getItem("selectedClinicId");
//     if (clinicId) {
//       dispatch(fetchAllPatients())
//         .unwrap()
//         .then((res) => console.log("Fetched patients:", res))
//         .catch((err) => console.error("Fetch patients error:", err));
//     }
//   }, [clinic?.id, dispatch, refresh]);

//   // ================= SEARCH LOGIC =================
//   useEffect(() => {
//     const query = search.trim().toLowerCase();

//     const safePatients = Array.isArray(patients) ? patients : [];

//     let results = [];

//     if (!query) {
//       results = safePatients;
//     } else {
//       results = safePatients.filter((p) => {
//         const name = (p.name || p.fullName || "").toLowerCase();
//         const uhid = (p.uhid || p.uhidNumber || "").toLowerCase();
//         const phone = (p.phone || p.mobile || "").toString();

//         return (
//           name.includes(query) || uhid.includes(query) || phone.includes(query)
//         );
//       });
//     }

//     console.log("Search:", query, "Results:", results);
//     setSearchResults(results);
//   }, [search, patients]);

//   useEffect(() => {
//     if (!useLastPrescription) {
//       setVisitType("");
//       setExistingPrescriptionId(null);
//       resetPrescription();
//     }
//   }, [useLastPrescription]);

//   // ================= ADD PATIENT CALLBACK =================
//   const handleSavePatient = () => {
//     setShowAddForm(false);
//     if (clinic?.id && accessToken) dispatch(fetchAllPatients());
//   };

//   // ================= FILE UPLOAD =================

//   const formatVisitType = (type) => {
//     if (!type) return "-";
//     return type
//       .split("-")
//       .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
//       .join(" ");
//   };
//   // console.log("Selected",selectedPatient)
//   // const handleSavePrescription = async () => {
//   //   // const key = getDraftKey(selectedPatient._id);
//   //   // localStorage.removeItem(key);
//   //   // toast.success("Prescription created successfully ");
//   //   // localStorage.removeItem(getDraftKey(selectedPatient._id));

//   //   if (!selectedPatient) {
//   //     toast.error("Please select patient");
//   //     return;
//   //   }

//   //   const payload = {
//   //     patientId: selectedPatient._id,
//   //     clinicId: clinic?.id || currentClinic?._id,
//   //     ...prescription,
//   //     status: prescription.status || "draft",
//   //     visitType: visitType || selectedPatient.visitType,
//   //   };

//   //   try {
//   //     let res;

//   //     if (existingPrescriptionId) {
//   //       //  UPDATE (PUT)
//   //       res = await axiosInstance.put(
//   //         `/api/doctor/prescriptions/${existingPrescriptionId}`, // path tum change kar sakte ho
//   //         payload,
//   //         {
//   //           headers: {
//   //             Authorization: `Bearer ${accessToken}`,
//   //           },
//   //         },
//   //       );
//   //       toast.success("Prescription updated successfully ");
//   //     } else {
//   //       //  CREATE (POST)
//   //       res = await axiosInstance.post("/api/doctor/prescriptions", payload, {
//   //         headers: {
//   //           Authorization: `Bearer ${accessToken}`,
//   //         },
//   //       });
//   //       toast.success("Prescription created successfully ");
//   //     }
//   //   } catch (err) {
//   //     console.error(err);
//   //     toast.error(
//   //       err?.response?.data?.message || "Failed to save prescription ❌",
//   //     );
//   //   }
//   // };

//   const getEmptyPrescription = () => ({
//     chiefComplaintsByTemplate: {},
//     provisionalByTemplate: {},
//     finalByTemplate: {},
//     commentsByTemplate: {},
//     treatmentByTemplate: {},

//     uhid: "",
//     chiefComplaints: "",
//     patientIllness: "",
//     hpi: "",

//     pastMedicalHistory: "",
//     pastSurgicalHistory: "",
//     familyHistory: "",
//     allergies: "",
//     socialHistory: "",

//     vitals: {
//       heightCm: "",
//       weightKg: "",
//       weight: "",
//       bmi: "",
//       bp: "",
//       pulse: "",
//       temperature: "",
//       respiration: "",
//       spo2: "",
//     },

//     examinationFindings: "",
//     investigations: [],

//     provisionalDiagnosis: "",
//     finalDiagnosis: "",

//     customizedMedicines: [],

//     treatmentPlan: {
//       lifestyleAdvice: "",
//       procedures: "",
//       referrals: "",
//       notes: "",
//     },

//     prescriptionText: "",
//     doctorComments: "",

//     redFlags: {
//       isPresent: false,
//       notes: "",
//     },

//     followUp: {
//       nextAppointmentDate: "",
//       reminder: {
//         sms: false,
//         whatsapp: false,
//       },
//     },

//     status: "draft",
//   });

//   const handleSavePrescription = async () => {
//     if (!selectedPatient) {
//       toast.error("Please select patient");
//       return;
//     }

//     const payload = {
//       patientId: selectedPatient._id,
//       clinicId: clinic?.id || currentClinic?._id,
//       appointmentId: selectedPatient.appointmentId || "",
//       ...prescription,
//       status: prescription.status || "draft",
//       visitType: visitType || selectedPatient.visitType,
//     };

//     try {
//       let res;

//       if (existingPrescriptionId) {
//         // UPDATE
//         res = await axiosInstance.put(
//           `/api/doctor/prescriptions/${existingPrescriptionId}`,
//           payload,
//           {
//             headers: {
//               Authorization: `Bearer ${accessToken}`,
//             },
//           },
//         );
//         toast.success("Prescription updated successfully ");
//       } else {
//         // CREATE
//         res = await axiosInstance.post("/api/doctor/prescriptions", payload, {
//           headers: {
//             Authorization: `Bearer ${accessToken}`,
//           },
//         });
//         toast.success("Prescription created successfully ");
//         if (selectedPatient?._id) {
//           localStorage.removeItem(getDraftKey(selectedPatient._id));
//         }
//       }

//       // 🔥 IMPORTANT PART
//       const prescriptionId = res?.data?.data?.prescriptionId;

//       if (prescriptionId) {
//         setSelectedPatient((prev) => ({
//           ...prev,
//           prescriptionId,
//         }));
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error(
//         err?.response?.data?.message || "Failed to save prescription ❌",
//       );
//     }
//   };

//   console.log("Selected Patient", selectedPatient);

//   // console.log("selectedPatientss",selectedPatient)
//   useEffect(() => {
//     if (!patientIdFromQuery || !patients.length) return;

//     const patient = patients.find(
//       (p) =>
//         p._id === patientIdFromQuery ||
//         p.uhid === patientIdFromQuery ||
//         p.uhidNumber === patientIdFromQuery,
//     );

//     if (!patient) return;

//     setSelectedPatient(patient);

//     // Autofill uhid
//     setPrescription((prev) => ({
//       ...prev,
//       uhid: patient.uhid || patient.uhidNumber || "",
//     }));
//   }, [patientIdFromQuery, patients]);

//   const handleDownloadPDF = useReactToPrint({
//     contentRef: prescriptionRef,
//     documentTitle: `Prescription_${selectedPatient?.name || "Patient"}`,
//     removeAfterPrint: true,
//     pageStyle: `
//     @page {
//       size: A4;
//       margin: 0;
//     }
//     body {
//       margin: 0;
//       -webkit-print-color-adjust: exact;
//       print-color-adjust: exact;
//     }
//   `,
//   });

//   const [visitTypeDraft, setVisitTypeDraft] = useState(
//     selectedPatient?.visitType || "",
//   );
//   const handleSaveVisitType = async (apId) => {
//     try {
//       await axiosInstance.post(
//         `/api/reception/appointments?clinicId=${clinicId}`,
//         {
//           visitType: visitTypeDraft,
//           patientId: selectedPatient._id,
//           // appointmentId:selectedPatient.appointmentId
//         },
//       );

//       setSelectedPatient((prev) => ({
//         ...prev,
//         visitType: visitTypeDraft,
//       }));

//       toast.success("Visit type updated");
//       setIsEditingVisit(false);
//     } catch (err) {
//       toast.error("Failed to update visit type");
//     }
//   };

//   useEffect(() => {
//     if (selectedPatient) {
//       setVisitTypeDraft(selectedPatient.visitType || "");
//     }
//   }, [selectedPatient]);

//   // const downloadPDF = () => {
//   //   if (!prescriptionRef.current) {
//   //     toast.error("Prescription not ready");
//   //     return;
//   //   }

//   //   const element = prescriptionRef.current;

//   //   const opt = {
//   //     margin: 0,
//   //     filename: `Prescription_${
//   //       selectedPatient?.name || "Patient"
//   //     }_${Date.now()}.pdf`,
//   //     image: { type: "jpeg", quality: 0.98 },
//   //     html2canvas: { scale: 2, useCORS: true },
//   //     jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
//   //   };

//   //   html2pdf().set(opt).from(element).save();
//   // };

//   // const downloadPDF = async () => {
//   //   if (!prescriptionRef.current) {
//   //     toast.error("Prescription not ready");
//   //     return;
//   //   }

//   //   const element = prescriptionRef.current;

//   //   // Force PDF mode
//   //   element.classList.add("pdf-mode");

//   //   try {
//   //     // ✅ wait for images
//   //     const images = element.querySelectorAll("img");

//   //     await Promise.all(
//   //       Array.from(images).map(
//   //         (img) =>
//   //           new Promise((resolve) => {
//   //             if (img.complete) resolve();
//   //             else img.onload = img.onerror = resolve;
//   //           }),
//   //       ),
//   //     );

//   //     const opt = {
//   //       margin: [12, 12, 12, 12], // top, left, bottom, right in mm
//   //       filename: `Prescription_${selectedPatient?.name || "Patient"}_${new Date().toISOString().split("T")[0]}.pdf`,
//   //       image: {
//   //         type: "jpeg",
//   //         quality: 0.98,
//   //       },
//   //       html2canvas: {
//   //         scale: 2, // Higher scale for better quality
//   //         useCORS: true,
//   //         logging: false,
//   //         allowTaint: true,
//   //         backgroundColor: "#ffffff", // Ensure white background
//   //       },
//   //       jsPDF: {
//   //         unit: "mm",
//   //         format: "a4",
//   //         orientation: "portrait",
//   //         compress: true, // Compress PDF for smaller file size
//   //       },
//   //       pagebreak: {
//   //         mode: ["avoid-all", "css", "legacy"],
//   //         before: ".page-break-before",
//   //         after: ".page-break-after",
//   //         avoid: ["tr", ".no-break"],
//   //       },
//   //     };

//   //     await html2pdf().set(opt).from(element).save();

//   //     toast.success("PDF downloaded successfully!");
//   //   } catch (error) {
//   //     console.error("PDF error:", error);
//   //     toast.error("Failed to generate PDF. Please try again.");
//   //   } finally {
//   //     element.classList.remove("pdf-mode");
//   //   }
//   // };

//     const downloadPDF = async () => {
//     const element = prescriptionRef.current;

//     const canvas = await html2canvas(element, {
//       scale: 2, // better quality
//       useCORS: true
//     });

//     const imgData = canvas.toDataURL("image/png");

//     const pdf = new jsPDF("p", "mm", "a4");

//     const imgWidth = 210; // A4 width
//     const pageHeight = 295;
//     const imgHeight = (canvas.height * imgWidth) / canvas.width;

//     pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

//     pdf.save("screenshot.pdf");
//   };

//   const handleShareWhatsApp = () => {
//     const message = `Hello ${
//       selectedPatient?.name || ""
//     }, your prescription is ready. Please find the attached PDF.`;
//     window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank");
//   };

//   const scrollToTop = () => {
//     topRef.current?.scrollIntoView({
//       behavior: "smooth",
//       block: "start",
//     });
//   };

//   const safePatients = Array.isArray(patients) ? patients : [];
//   console.log("safePatients", safePatients);

//   // ================= RENDER =================
//   return (
//     <div className="page">
//       {/* <div className="back-btn-wrapper">
//             <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
//             </div> */}
//       {/* <h1 className="header">Prescription Management</h1> */}
//       <div ref={topRef}></div>
//       <h1
//         className="header"
//         style={{
//           display: "flex",
//           alignItems: "center",
//           justifyContent: "center",
//           gap: "12px",
//         }}
//       >
//         <FaUserMd
//           style={{
//             color: "#186476",
//             fontSize: "2.4rem",
//           }}
//         />
//         Doctor Suite
//       </h1>

//       {/* ================= PATIENT SELECTION ================= */}
//       <div className="card">
//         <div className="patient-header">
//           <h2 className="section-title">1. Patient Selection</h2>

//           {!hasActiveConsultation && (
//             <button
//               className="button primary-button"
//               onClick={() => setShowAddForm(true)}
//             >
//               + Add Patient
//             </button>
//           )}
//         </div>

//         {loading && <p>Loading patients...</p>}
//         {error && <p className="error-text">{error}</p>}

//         {/* 🔥 REMOVE THE SEARCH RESULTS DROPDOWN COMPLETELY */}
//         {/* Show patient list only when NO patient is selected */}
//         {!selectedPatient && !loading && safePatients.length > 0 && (
//           <div className="patients-list">
//             {safePatients.map((p) => (
//               <div
//                 key={p._id || p.id}
//                 className="patient-list-item"
//                 onClick={() => {
//                   setSelectedPatient(p);
//                   setPrescription((prev) => ({
//                     ...prev,
//                     uhid: p.uhid || p.uhidNumber || "",
//                   }));

//                   const params = new URLSearchParams();
//                   params.set("patientId", p._id);
//                   navigate({ search: params.toString() }, { replace: true });
//                 }}
//               >
//                 <strong>{p.name || p.fullName || "Unnamed"}</strong> —{" "}
//                 {p.uhid || p.uhidNumber || "-"} — {p.phone || p.mobile || "-"}
//               </div>
//             ))}
//           </div>
//         )}

//         {!loading && !selectedPatient && safePatients.length === 0 && (
//           <p>No patients found.</p>
//         )}

//         {/* Show selected patient info */}
//         {selectedPatient && (
//           <div className="patient-info">
//             <p>
//               <strong>Name:</strong> {selectedPatient.name || "-"}
//             </p>
//             <p>
//               <strong>UHID:</strong> {selectedPatient.uhid || "-"}
//             </p>
//             <p>
//               <strong>Age / Gender:</strong> {selectedPatient.age || "-"}{" "}
//               {selectedPatient.ageUnit} / {selectedPatient.gender || "-"}
//             </p>
//             <p>
//               <strong>Mobile:</strong> {selectedPatient.phone || "-"}
//             </p>
//             <p>
//               <div className="visit-editor">
//                 <strong>Visit Type:</strong>{" "}
//                 {!isEditingVisit ? (
//                   <>
//                     <span
//                       className={`visit-badge ${
//                         selectedPatient?.visitType === "first-visit"
//                           ? "visit-first"
//                           : selectedPatient?.visitType === "follow-up"
//                             ? "visit-follow"
//                             : selectedPatient?.visitType === "review"
//                               ? "visit-review"
//                               : selectedPatient?.visitType === "emergency"
//                                 ? "visit-emergency"
//                                 : "visit-default"
//                       }`}
//                     >
//                       {formatVisitType(selectedPatient?.visitType)}
//                     </span>

//                     <button
//                       className="btn edit-btn"
//                       onClick={() => setIsEditingVisit(true)}
//                     >
//                       Edit
//                     </button>
//                     <label style={{ marginLeft: 12, fontSize: 13 }}>
//                       <input
//                         type="checkbox"
//                         checked={useLastPrescription}
//                         onChange={(e) =>
//                           setUseLastPrescription(e.target.checked)
//                         }
//                         style={{ marginRight: 6 }}
//                       />
//                       Last Prescription
//                     </label>
//                   </>
//                 ) : (
//                   <>
//                     <select
//                       className="visit-select"
//                       value={visitTypeDraft}
//                       onChange={(e) => setVisitTypeDraft(e.target.value)}
//                     >
//                       <option value="">Select Visit Type</option>
//                       <option value="first-visit">First Visit</option>
//                       <option value="follow-up">Follow-up</option>
//                     </select>

//                     <button
//                       className="btn save-btn"
//                       onClick={() =>
//                         handleSaveVisitType(selectedPatient?.appointmentId)
//                       }
//                     >
//                       Save
//                     </button>

//                     <button
//                       className="btn reset-btn"
//                       onClick={() => setIsEditingVisit(false)}
//                     >
//                       Cancel
//                     </button>
//                   </>
//                 )}
//               </div>
//             </p>
//             <div className="patient-actions">
//               <button
//                 className="button reset-button"
//                 onClick={() => {
//                   if (selectedPatient?._id) {
//                     localStorage.removeItem(getDraftKey(selectedPatient._id));
//                   }

//                   setSelectedPatient(null);
//                   resetPrescription();
//                   setPrescription(getEmptyPrescription());
//                   setUseLastPrescription(false);
//                   setSelectedTemplates([]);

//                   dispatch(fetchAllPatients())
//                     .unwrap()
//                     .catch(() => {});
//                 }}
//               >
//                 Clear Patient
//               </button>

//               <button
//                 className="button fast-emr-button"
//                 onClick={() => {
//                   toast.info("Fast EMR started pls choose the template");

//                   setPrescription((prev) => ({
//                     ...prev,
//                     chiefComplaints: "",
//                     provisionalDiagnosis: "",
//                     finalDiagnosis: "",
//                     customizedMedicines: [],
//                     status: "draft",
//                   }));

//                   setTimeout(() => {
//                     templateSectionRef.current?.scrollIntoView({
//                       behavior: "smooth",
//                       block: "start",
//                     });
//                   }, 150);
//                 }}
//               >
//                 Fast EMR
//               </button>
//             </div>
//           </div>
//         )}
//       </div>

//       {showAddForm && (
//         <AddPatientForm
//           onClose={() => setShowAddForm(false)}
//           isLoading={false}
//           refresh={refresh}
//           setRefresh={setRefresh}
//         />
//       )}

//       {/* ================= PRESCRIPTION FLOW ================= */}
//       {selectedPatient && (
//         <>
//           <ClinicalHistorySection
//             prescription={prescription}
//             setPrescription={setPrescription}
//           />
//           <VitalsSection
//             prescription={prescription}
//             setPrescription={setPrescription}
//           />
//           <InvestigationsSection
//             prescription={prescription}
//             setPrescription={setPrescription}
//           />
//           <UploadSection
//             selectedPatient={selectedPatient}
//             prescriptions={prescriptions}
//             refresh={refresh}
//             setRefresh={setRefresh}
//           />

//           <DiagnosisSection
//             prescription={prescription}
//             setPrescription={setPrescription}
//           />
//           <div ref={templateSectionRef}>
//             <AdminTemplateSection
//               setSelectedLanguage={setSelectedLanguage}
//               emrMedicines={prescription.customizedMedicines}
//               templates={templates}
//               onAutofillTemplate={autofillPrescription}
//               loading={loading}
//               selectedTemplates={selectedTemplates}
//               onToggleTemplate={handleToggleTemplate}
//             />
//           </div>

//           <PrescriptionBuilder
//             selectedDrug={selectedDrug}
//             setSelectedDrug={setSelectedDrug}
//             setSearchDrug={setSearchDrug}
//             searchDrug={searchDrug}
//             prescription={prescription}
//             setPrescription={setPrescription}
//             drugs={drugs}
//             onPreview={handleScrollToPreview}
//             selectedLanguage={selectedLanguage}
//             setSelectedLanguage={setSelectedLanguage}
//           />
//           <TreatmentPlanSection
//             prescription={prescription}
//             setPrescription={setPrescription}
//           />
//           <FollowUpSection
//             prescription={prescription}
//             setPrescription={setPrescription}
//           />
//           <RedFlag
//             prescription={prescription}
//             setPrescription={setPrescription}
//           />

//           <div className="card" ref={prescriptionPreviewSectionRef}>
//             <h2 className="section-title">Prescription Preview</h2>

//             <PrescriptionPreview
//               selectedLanguage={selectedLanguage}
//               // ref={prescriptionRef}
//               // prescriptionId={existingPrescriptionId}
//               clinicDetails={clinicDetails}
//               clinicSettings={clinicSettings}
//               selectedPatient={selectedPatient}
//               prescriptionMedicines={prescription.customizedMedicines}
//               prescription={prescription}
//               setPrescription={setPrescription}
//               writtenPrescription=""
//               token={accessToken}
//               clinicId={clinic?.id}
//               clinic={currentClinic}
//               autoReminder="none"
//             />
//             <div className="pdf-render">
//               <PrescriptionPreview
//                 selectedLanguage={selectedLanguage}
//                 ref={prescriptionRef}
//                 className="pdf-container"
//                 prescriptionId={existingPrescriptionId}
//                 clinicDetails={clinicDetails}
//                 selectedPatient={selectedPatient}
//                 clinicSettings={clinicSettings}
//                 prescriptionMedicines={prescription.customizedMedicines}
//                 prescription={prescription}
//                 clinic={currentClinic}
//               />
//             </div>

//             <div className="button-group">
//               <button className="btn save-btn" onClick={handleSavePrescription}>
//                 <FaSave style={{ marginRight: 6 }} /> Save
//               </button>

//               <button className="btn edit-btn" onClick={handleDownloadPDF}>
//                 <FaPrint style={{ marginRight: 6 }} /> Print
//               </button>

//               <button className="btn edit-btn" onClick={downloadPDF}>
//                 <FaFilePdf style={{ marginRight: 6 }} /> Download PDF
//               </button>

//               {/* <button
//                 onClick={handleShareWhatsApp}
//                 style={{
//                   backgroundColor: "#25D366",
//                   color: "#fff",
//                   border: "none",
//                   borderRadius: "8px",
//                   padding: "10px 20px",
//                   fontSize: "14px",
//                   fontWeight: "600",
//                   cursor: "pointer",
//                   display: "flex",
//                   alignItems: "center",
//                   gap: "6px",
//                   boxShadow: "0 4px 10px rgba(37, 211, 102, 0.3)",
//                   transition: "all 0.2s ease",
//                 }}
//                 onMouseOver={(e) =>
//                   (e.currentTarget.style.backgroundColor = "#1EBE5D")
//                 }
//                 onMouseOut={(e) =>
//                   (e.currentTarget.style.backgroundColor = "#25D366")
//                 }
//               >
//                 <FaWhatsapp /> Send on WhatsApp
//               </button> */}
//             </div>
//           </div>
//         </>
//       )}

//       {/* 🔝 BACK TO TOP BUTTON — YAHAN */}
//       {showTopBtn && (
//         <button className="back-to-top" onClick={scrollToTop}>
//           ⬆
//         </button>
//       )}

//       <style jsx>{`
//         /* Patient List Styling */
//         .patients-list {
//           border: 1px solid #e0e0e0;
//           border-radius: 12px;
//           max-height: 400px;
//           overflow-y: auto;
//           margin-top: 16px;
//           background: #fff;
//           box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
//         }

//         .patient-list-item {
//           padding: 14px 18px;
//           cursor: pointer;
//           border-bottom: 1px solid #f0f0f0;
//           transition: all 0.2s ease;
//           font-size: 14px;
//           color: #333;
//         }

//         .patient-list-item:last-child {
//           border-bottom: none;
//         }

//         .patient-list-item:hover {
//           background: #e3f2fd;
//           transform: translateX(4px);
//           border-left: 3px solid #0d4f6c;
//         }

//         .patient-list-item strong {
//           color: #0d4f6c;
//           font-size: 15px;
//           font-weight: 600;
//         }

//         /* Scrollbar styling for patient list */
//         .patients-list::-webkit-scrollbar {
//           width: 6px;
//         }

//         .patients-list::-webkit-scrollbar-track {
//           background: #f1f1f1;
//           border-radius: 10px;
//         }

//         .patients-list::-webkit-scrollbar-thumb {
//           background: #0d4f6c;
//           border-radius: 10px;
//         }

//         .patients-list::-webkit-scrollbar-thumb:hover {
//           background: #0b415a;
//         }
//         .pdf-render * {
//           display: block;
//         }
//         .patient-header {
//           display: flex;
//           align-items: center;
//           justify-content: space-between;
//           margin-bottom: 16px;
//         }

//         .section-title {
//           margin: 0;
//           font-size: 18px;
//           font-weight: 600;
//           color: #0f172a;
//         }

//         .back-to-top {
//           position: fixed;
//           bottom: 24px;
//           right: 24px;
//           width: 46px;
//           height: 46px;
//           border-radius: 50%;
//           border: none;
//           background: #0d4f6c;
//           color: #fff;
//           font-size: 18px;
//           font-weight: bold;
//           cursor: pointer;
//           box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
//           transition: all 0.3s ease;
//           z-index: 9999;
//         }

//         .back-to-top:hover {
//           background: #0b415a;
//           transform: translateY(-4px);
//         }
//         @media print {
//           body {
//             -webkit-print-color-adjust: exact;
//             print-color-adjust: exact;
//           }
//         }
//         .pdf-container {
//           width: 210mm !important;
//           min-height: 297mm !important;
//           padding: 12mm;
//           box-sizing: border-box;
//           background: white;
//         }

//         @media print {
//           body {
//             -webkit-print-color-adjust: exact;
//           }
//         }

//         .prescription-container {
//           width: 210mm;
//           min-height: 297mm !important;
//           overflow: visible;
//         }

//         .page {
//           padding: 40px;
//           font-family: "Segoe UI", sans-serif;
//           background: #f4f9fc;
//           min-height: 100vh;
//         }

//         .header {
//           text-align: center;
//           color: #035f7b;
//           margin-bottom: 40px;
//           font-size: 2.2rem;
//         }

//         .card {
//           background: white;
//           padding: 24px;
//           border-radius: 16px;
//           // max-width: 800px;
//           margin: 0 auto 24px;
//           box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
//         }

//         .section-title {
//           color: #024f6d;
//           margin-bottom: 16px;
//           font-size: 1.4rem;
//         }

//         .patient-search {
//           display: flex;
//           gap: 12px;
//         }

//         .input {
//           flex: 1;
//           padding: 12px;
//           border-radius: 8px;
//           border: 1px solid #ccc;
//           font-size: 1rem;
//         }

//         .button {
//           padding: 10px 18px;
//           border: none;
//           border-radius: 8px;
//           font-weight: 600;
//           cursor: pointer;
//         }

//         .primary-button {
//           background: #186476;
//           color: white;
//         }

//         .primary-button:hover {
//           background: #3fa3b9;
//         }

//         .reset-button {
//           background: #dc3545;
//           color: white;
//         }

//         .reset-button:hover {
//           background: #c82333;
//         }

//         .search-results {
//           border: 1px solid #ddd;
//           margin-top: 10px;
//           border-radius: 8px;
//           overflow: hidden;
//         }

//         .result-item {
//           padding: 10px 14px;
//           cursor: pointer;
//           border-bottom: 1px solid #eee;
//         }

//         .result-item:hover {
//           background: #eef7ff;
//         }

//         .patient-info {
//           background: #eef7ff;
//           padding: 14px;
//           border-radius: 10px;
//           margin-top: 16px;
//         }
//         .visit-badge {
//           display: inline-block;
//           padding: 4px 10px;
//           border-radius: 12px;
//           font-size: 12px;
//           font-weight: 600;
//           margin-left: 6px;
//         }

//         .visit-first {
//           background-color: #e3f2fd;
//           color: #1565c0;
//         }

//         .visit-follow {
//           background-color: #e8f5e9;
//           color: #2e7d32;
//         }

//         .visit-review {
//           background-color: #fff8e1;
//           color: #f9a825;
//         }

//         .visit-emergency {
//           background-color: #fdecea;
//           color: #c62828;
//         }

//         .visit-default {
//           background-color: #f5f5f5;
//           color: #616161;
//         }
//         .button-group {
//           display: flex;
//           gap: 16px; /* buttons ke beech gap */
//           margin-top: 20px;
//         }

//         .btn {
//           padding: 10px 24px;
//           border: none;
//           border-radius: 8px;
//           font-size: 1rem;
//           font-weight: 600;
//           cursor: pointer;
//           transition: all 0.3s ease;
//           color: white;
//         }

//         /* Save button style */
//         .save-btn {
//           background: #28a745;
//         }

//         .save-btn:hover {
//           background: #218838;
//           transform: translateY(-2px);
//           box-shadow: 0 4px 10px rgba(40, 167, 69, 0.3);
//         }

//         /* Edit button style */
//         .edit-btn {
//           background: #007bff;
//         }

//         .edit-btn:hover {
//           background: #0069d9;
//           transform: translateY(-2px);
//           box-shadow: 0 4px 10px rgba(0, 123, 255, 0.3);
//         }
//         .visit-badge {
//           display: inline-block;
//           padding: 6px 14px;
//           border-radius: 14px;
//           font-size: 13px;
//           font-weight: 600;
//           line-height: 1;
//         }

//         /* Colors */
//         .visit-first {
//           background: #e3f2fd;
//           color: #1565c0;
//         }

//         .visit-follow {
//           background: #e8f5e9;
//           color: #2e7d32;
//         }

//         .visit-review {
//           background: #fff8e1;
//           color: #f9a825;
//         }

//         .visit-emergency {
//           background: #fdecea;
//           color: #c62828;
//         }

//         .visit-default {
//           background: #eeeeee;
//           color: #555;
//         }

//         /* Buttons */
//         .btn {
//           padding: 6px 14px;
//           border: none;
//           border-radius: 6px;
//           font-size: 13px;
//           font-weight: 600;
//           cursor: pointer;
//           transition: 0.2s;
//         }

//         .edit-btn {
//           background: #0d4f6c;
//           color: #fff;
//         }

//         .edit-btn:hover {
//           background: #0b415a;
//         }

//         .save-btn {
//           background: #28a745;
//           color: #fff;
//         }

//         .save-btn:hover {
//           background: #218838;
//         }

//         .reset-btn {
//           background: #6c757d;
//           color: #fff;
//         }

//         .reset-btn:hover {
//           background: #5a6268;
//         }

//         /* Select */
//         .input {
//           padding: 6px 10px;
//           border-radius: 6px;
//           border: 1px solid #ccc;
//           font-size: 13px;
//         }
//         .visit-editor {
//           display: flex;
//           align-items: center;
//           gap: 10px;
//           margin-top: 6px;
//         }

//         .visit-select {
//           padding: 6px 10px;
//           border-radius: 6px;
//           border: 1px solid #cfd8dc;
//           font-size: 13px;
//           outline: none;
//         }

//         .visit-select:focus {
//           border-color: #0d4f6c;
//           box-shadow: 0 0 0 1px rgba(13, 79, 108, 0.2);
//         }

//         /* Button tweaks */
//         .btn {
//           padding: 6px 14px;
//           border-radius: 6px;
//           font-size: 13px;
//           font-weight: 600;
//           cursor: pointer;
//           border: none;
//           transition: all 0.2s ease;
//         }

//         .edit-btn {
//           background: #0d4f6c;
//           color: #fff;
//         }

//         .edit-btn:hover {
//           background: #0b415a;
//         }

//         .save-btn {
//           background: #28a745;
//           color: #fff;
//         }

//         .save-btn:hover {
//           background: #218838;
//         }

//         .reset-btn {
//           background: #e0e0e0;
//           color: #333;
//         }

//         .reset-btn:hover {
//           background: #d5d5d5;
//         }
//         .patient-section {
//           background: rgba(255, 255, 255, 0.85);
//           padding: 18px 20px;
//           border-radius: 14px;
//           box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);

//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//         }

//         .section-title {
//           font-size: 18px;
//           font-weight: 800;
//           color: #186476;
//         }

//         .patient-controls {
//           display: flex;
//           gap: 12px;
//         }

//         .select-wrapper {
//           position: relative;
//           min-width: 220px;
//         }

//         .select-wrapper select {
//           width: 100%;
//           padding: 10px 14px;
//           border-radius: 12px;
//           border: 1.5px solid #cbd5e1;
//           background: #f8fafc;
//           font-size: 14px;
//           font-weight: 600;
//           color: #334155;
//           outline: none;
//           transition: 0.3s;
//           appearance: none;
//         }

//         .select-wrapper::after {
//           content: "▼";
//           position: absolute;
//           right: 14px;
//           top: 50%;
//           transform: translateY(-50%);
//           font-size: 12px;
//           color: #64748b;
//           pointer-events: none;
//         }

//         .select-wrapper select:focus {
//           border-color: #0ea5e9;
//           box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
//           background: white;
//         }

//         .patient-actions {
//           display: flex;
//           gap: 12px;
//           margin-top: 14px;
//           flex-wrap: wrap;
//         }
//         .patient-actions .button {
//           min-width: 140px;
//         }

//         /* Fast EMR button */
//         .fast-emr-button {
//           background: linear-gradient(135deg, #ff9800, #f57c00);
//           color: #fff;
//         }

//         .fast-emr-button:hover {
//           background: linear-gradient(135deg, #fb8c00, #ef6c00);
//           transform: translateY(-2px);
//           box-shadow: 0 6px 14px rgba(245, 124, 0, 0.35);
//         }
//         @media print {
//           .page {
//             min-height: auto !important;
//           }

//           .prescription-container,
//           .pdf-container {
//             width: 210mm !important;
//             height: auto !important;
//             min-height: auto !important;
//           }
//         }
//         /* PrescriptionPreview.css ya global CSS mein */

//         .pdf {
//           width: 210mm !important;
//           min-height: auto !important;
//           height: auto !important;

//           padding: 12mm !important;
//           background: #fff;

//           overflow: visible !important;
//         }

//         .pdf * {
//           overflow: visible !important;
//         }

//         /* Prevent row breaking */
//         table,
//         tr,
//         td,
//         th {
//           page-break-inside: avoid !important;
//           break-inside: avoid !important;
//         }

//         .noBreak {
//           page-break-inside: avoid;
//           break-inside: avoid;
//         }

//         /* Allow natural wrapping */
//         p,
//         span,
//         div {
//           word-break: break-word;
//           white-space: normal !important;
//         }

//         /* Prevent text cutting */
//         .pdf p,
//         .pdf div,
//         .pdf span,
//         .pdf td,
//         .pdf th {
//           page-break-inside: avoid;
//           overflow: visible !important;
//           text-overflow: clip !important;
//         }

//         /* Table specific fixes */
//         .pdf table {
//           width: 100% !important;
//           table-layout: fixed;
//           border-collapse: collapse;
//         }

//         .pdf td,
//         .pdf th {
//           padding: 8px !important;
//           word-break: break-word;
//           overflow: visible !important;
//         }

//         /* Avoid breaking these elements */
//         .no-page-break {
//           page-break-inside: avoid;
//           break-inside: avoid;
//         }

//         /* Section breaks */
//         .page-break-before {
//           page-break-before: always;
//           break-before: page;
//         }

//         .page-break-after {
//           page-break-after: always;
//           break-after: page;
//         }

//         /* Print specific styles */
//         @media print {
//           .pdf {
//             margin: 0;
//             padding: 20px;
//           }

//           .pdf * {
//             overflow: visible !important;
//           }
//         }

//         .pdf-render {
//           position: fixed;
//           top: 0;
//           left: -10000px;

//           width: 210mm;
//           background: #fff;

//           z-index: -1;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default PrescriptionManagement;

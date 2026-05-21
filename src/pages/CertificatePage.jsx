import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaFileMedicalAlt } from "react-icons/fa";

import DoctorLayout from "../pages/Certiifcates/DoctorLayout";
import PatientSection from "../pages/Prescription/PatientSection";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-toastify";
import {
  fetchPatientLastVisitHistory,
  fetchClinicCertificates,
  deleteCertificate,
} from "../redux/Slices/patientSlice";
import FitnessCertificate from "../pages/certificate-types/FitnessCertificate";
import IllnessCertificate from "../pages/certificate-types/IllnessCertificate";
import LeaveCertificate from "../pages/certificate-types/LeaveCertificate";
import TravelCertificate from "./certificate-types/TravelCertificate";
import InsuranceCertificate from "./certificate-types/InsuranceCertificate";
import VaccinationCertificate from "./certificate-types/VaccinationCertificate";
import MaternityCertificate from "./certificate-types/MaternityCertificate";
import SchoolCollegeCertificate from "./certificate-types/SchoolCollegeCertificate";
import SurgicalCertificate from "./certificate-types/SurgicalCertificate";
import CovidRecoveryCertificate from "./certificate-types/CovidRecoveryCertificate";
import PreOperativeCertificate from "./certificate-types/PreOperativeCertificate";
import FitToResumeCertificate from "./certificate-types/FitToResumeCertificate";
import TreatmentOPDCertificate from "./certificate-types/TreatmentOPDCertificate";
import HospitalCertificate from "./certificate-types/HospitalCertificate";
import { recordStats } from "framer-motion";

const API_BASE = "https://api.mediscript.in/api";

const TYPE_MAP = {
  fitness_certificate: "fitness",
  illness_certificate: "illness",
  leave_certificate: "leave",
  fit_to_resume: "fit-to-resume",
  travel_certificate: "travel",
  insurance_certificate: "insurance",
  // maternity_certificate: "maternity",
  maternity_certificate: "pregnancy-maternity",
  surgical_certificate: "surgical",
  recovery_certificate: "recover",
  covid_fit: "recover",
  preoperative_fitness: "pre",
  vaccination: "vaccin",
  hospital_certificate: "hospital",
  referral_letter: "referral",
  death_certificate: "death",
  custom_certificate: "custom",
};

const CERT_TYPE_LABELS = {
  post: "Fit to Resume Duty",
  "school-college": "School / College Certificate",
  fitness: "Medical Fitness Certificate",
  "pregnancy-maternity": "Maternity Certificate",
  leave: "Medical Leave Certificate",
  recover: "Covid Recovery Certificate",
  travel: "Travel Certificate",
  insurance: "Insurance Certificate",
  surgical: "Surgical Certificate",
  pre: "Pre-Operative Fitness Certificate",
  illness: "Illness Certificate",
  vaccin: "Vaccination Certificate",
  hospital: "Hospitalization Certificate",
};

const CertificatePage = () => {
  const { clinicId: urlClinicId } = useParams();
  const { token: reduxToken } = useSelector((state) => state.auth || {});

  const token = reduxToken || localStorage.getItem("token");
  const [showAddForm, setShowAddForm] = useState(false);
  const clinicId =
    urlClinicId ||
    localStorage.getItem("selectedClinicId") ||
    localStorage.getItem("clinicId");

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedType, setSelectedType] = useState("");

  // const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customFields, setCustomFields] = useState({});
  const [customTemplates, setCustomTemplates] = useState([]); // All templates
  const [selectedCustomTemplate, setSelectedCustomTemplate] = useState(""); // Selected template name
  const [customTemplateData, setCustomTemplateData] = useState(null);
  const [customTemplate, setCustomTemplate] = useState(null);
  const [showCertificates, setShowCertificates] = useState(false);
  const [localCertificates, setLocalCertificates] = useState([]);

  const [filter, setFilter] = useState("day"); // default today
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const dispatch = useDispatch();
  const { currentClinic } = useSelector((state) => state.clinic || {});

  const { lastVisitHistory = [], loading: historyLoading } = useSelector(
    (state) => state.patients || {},
  );

  const { certificates = [], certificatesLoading } = useSelector(
    (state) => state.patients || {},
  );
  console.log("certificates", certificates);

  const safeCertificates = Array.isArray(certificates) ? certificates : [];

  const patientCertificates = safeCertificates;
  const [clinicDetails, setClinicDetails] = useState({});
  const [identity, setIdentity] = useState({
    title: "",
    patientName: "",
    relationType: "",
    fatherName: "",
    gender: "",
    phone: "",
    age: "",
    idProofNo: "", // ✅ ADD THIS
  });

  const [details, setDetails] = useState({
    height: "",
    weight: "",
    bp: "",
    pulse: "",
    clinicalFindings: "",
    fitnessPurpose: "",
    fitnessStatus: "FIT",
    examDate: "",
    edd: "", // ✅ Expected Delivery Date
    place: "",
    address: "",
    village: "",
    district: "",
    city: "",
    state: "",
    pin: "",
    chest: "",
    purpose: "",
    remarks: "", // ✅ COMMON FOR ALL CERTIFICATES

    // 🔴 PRE-OPERATIVE (ADD THESE)
    diagnosis: "",
    proposedSurgery: "",
    scheduledSurgeryDate: "",
    surgeonDepartment: "",
    respiratorySystem: "",
    cardiovascularSystem: "",
    otherFindings: "",
    lab: "",
    imaging: "",
    cardioRespiratoryStatus: "",
    riskCategory: "",
    specialRemarks: "",

    // 🟢 LEAVE CERTIFICATE
    fromDate: "",
    toDate: "",
    leavePurpose: "",
    resumeDate: "",

    // 🔵 POST / FIT TO RESUME
    fitResumeDate: "",
    resumePurpose: "",

    // 🏥 HOSPITAL CERTIFICATE
    hospitalName: "",
    admissionDate: "",
    dischargeDate: "",
    // diagnosis: "",
    treatmentDetails: "",
    certificatePurpose: "",
    policyNumber: "",

    // ✈️ TRAVEL CERTIFICATE
    travelModes: [], // ✅ ADD
    travelFrom: "",
    travelTo: "",
    specialPrecautions: "",

    // 🟣 SURGICAL CERTIFICATE
    operationDate: "",
    surgeryName: "",
    indication: "",
    recoveryStatus: "",
    restWeeks: "",
    followUpDate: "",

    covidPositiveDate: "",
    careTillDate: "",
    fitToWorkDate: "",
    resumeType: "",

    vaccines: [
      {
        vaccineName: "",
        adminDate: "",
        batchNo: "",
        route: "",
        nextDue: "",
      },
    ],
    postVaccinationStatus: "",
  });

  const buildBasePayload = () => ({
    patientId: selectedPatient._id,

    title: identity.title,
    relationType: identity.relationType,
    name: identity.patientName,
    fatherName: identity.fatherName,
    gender: identity.gender,
    // age: Number(identity.age),
    age: identity.age ? `${identity.age} ${identity.ageUnit || ""}`.trim() : "",
    idProofNo: identity.idProofNo || undefined,
  });

  const updateIdentity = (key, value) => {
    setIdentity((prev) => ({ ...prev, [key]: value }));
  };

  useEffect(() => {
    console.log("REDUX CERTIFICATES 👉", certificates);
    console.log("IS ARRAY?", Array.isArray(certificates));
  }, [certificates]);

  useEffect(() => {
    dispatch(fetchClinicCertificates({ filter: "day" }));
  }, [dispatch]);

  useEffect(() => {
    setLocalCertificates(patientCertificates);
  }, [patientCertificates]);

  useEffect(() => {
    dispatch(fetchClinicCertificates());
  }, [dispatch]);

  useEffect(() => {
    if (!selectedPatient) return;

    setIdentity({
      title: "Mr.",
      patientName: selectedPatient.name || "",
      fatherName: selectedPatient.fatherName || "",
      gender: selectedPatient.gender || "",
      phone: selectedPatient.phone || "",
      relationType: "",
      age: selectedPatient.age || "",
      ageUnit: selectedPatient.ageUnit || "",
    });
  }, [selectedPatient]);

  console.log("lastVisit", lastVisitHistory);

  console.log("CURRENT CLINIC =>", currentClinic);

  const clinicFullAddress = [
    currentClinic?.address,
    currentClinic?.city,
    currentClinic?.state,
  ]
    .filter(Boolean)
    .join(", ");

  console.log("selected", selectedPatient);

  const patientData = selectedPatient
    ? {
        name: selectedPatient.name || "",
        age: selectedPatient.age?.toString() || "",
        ageUnit: selectedPatient.ageUnit || "",
        gender: selectedPatient.gender || "",
        contact: selectedPatient.phone || selectedPatient.mobile || "",
        fatherName: selectedPatient.fatherName || "",

        // ✅ FIX HERE
        address: selectedPatient.address?.address || "",
        village: selectedPatient.address?.village || "",
        district:
          selectedPatient.address?.district ||
          selectedPatient.address?.city ||
          "",
        city: selectedPatient.address?.city || "",
        state: selectedPatient.address?.state || "",

        uhid: selectedPatient.uhid || "N/A",
      }
    : {};

  console.log("patientData", patientData);

  useEffect(() => {
    if (!selectedPatient) return;

    setDetails((prev) => ({
      ...prev,

      // existing fields
      address: selectedPatient.address?.address || patientData?.address,
      village: selectedPatient.address?.village || patientData?.village,
      district:
        selectedPatient.address?.district ||
        selectedPatient.address?.city ||
        patientData?.district ||
        "",
      city: selectedPatient.address?.city || patientData?.city,
      state: selectedPatient.address?.state || "",
      pin: selectedPatient.address?.pin || "",

      // 🔥 IMPORTANT: PDF ke liye required fields
      // village: selectedPatient.address?.village || "",
      // district:
      //   selectedPatient.address?.district ||
      //   selectedPatient.address?.city ||
      //   "",
    }));
  }, [selectedPatient]);

  console.log("selectedPatient", selectedPatient);
  useEffect(() => {
    console.log("DETAILS STATE UPDATED 👉", details);
  }, [details]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this certificate permanently?")) return;

    try {
      await dispatch(deleteCertificate(id)).unwrap();

      toast.success("Certificate deleted permanently");
    } catch (err) {
      toast.error(err || "Failed to delete certificate");
    }
  };

  useEffect(() => {
    if (selectedType === "custom_certificate") {
      axiosInstance
        .get(`${API_BASE}/certificate/`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          const temp = res.data.templates?.[0];
          setCustomTemplate(
            temp || {
              title: "Custom Medical Certificate",
              fields: [
                {
                  key: "purpose",
                  label: "Purpose of Certificate",
                  type: "text",
                  required: true,
                },
                { key: "diagnosis", label: "Diagnosis", type: "textarea" },
                { key: "advice", label: "Doctor's Advice", type: "textarea" },
              ],
            },
          );
        })
        .catch(() => {
          setCustomTemplate({
            title: "Custom Certificate",
            fields: [
              {
                key: "purpose",
                label: "Purpose",
                type: "text",
                required: true,
              },
              { key: "remarks", label: "Remarks / Advice", type: "textarea" },
            ],
          });
        });
    } else {
      setCustomTemplate(null);
      setCustomFields({});
    }
  }, [selectedType, token]);

  useEffect(() => {
    if (selectedCustomTemplate) {
      const template = customTemplates.find(
        (t) => t.name === selectedCustomTemplate,
      );
      setCustomTemplateData(template || null);
      setCustomFields({}); // reset fields
    }
  }, [selectedCustomTemplate, customTemplates]);

  useEffect(() => {
    if (selectedPatient?._id) {
      dispatch(
        fetchPatientLastVisitHistory({ patientId: selectedPatient._id }),
      );
    }
  }, [selectedPatient, dispatch]);

  // useEffect(() => {
  //   if (selectedType !== "fitness_certificate" || !lastVisitHistory.length)
  //     return;

  //   const lastVisit = lastVisitHistory[0];
  //   const vitals = lastVisit.vitals || {};

  //   setDetails((prev) => ({
  //     ...prev,

  //     // 📍 Place
  //     place: clinicFullAddress,

  //     // 🧍 Physical details
  //     height: vitals.heightCm || "",
  //     weight: vitals.weightKg || "",
  //     bp: vitals.bp || "",
  //     pulse: vitals.pulse || "",

  //     // 🫁 Examination
  //     clinicalFindings: lastVisit.examinationFindings || "",

  //     // 📄 Purpose / condition
  //     purpose: lastVisit.chiefComplaints || "",

  //     // 🏠 Address auto-fill
  //     village: selectedPatient?.village || "",
  //     district: selectedPatient?.city || "",
  //     state: selectedPatient?.state || "",
  //   }));
  // }, [selectedType, lastVisitHistory]);

  useEffect(() => {
    if (!selectedPatient || !lastVisitHistory.length) return;

    const lastVisit = lastVisitHistory[0];
    const vitals = lastVisit.vitals || {};

    // 🧪 Investigations text
    const investigationText = lastVisit.investigations?.length
      ? lastVisit.investigations.map((i) => i.name).join("\n")
      : "";

    const labText = investigationText
      .split("\n")
      .filter((l) => /cbc|blood|serum|esr|crp|lft|rft|urine/i.test(l))
      .join("\n");

    const imagingText = investigationText
      .split("\n")
      .filter((l) => /x-ray|xray|ct|mri|usg|ultrasound|scan/i.test(l))
      .join("\n");
    setDetails((prev) => ({
      ...prev,

      // 📍 Place
      place: prev.place || clinicFullAddress,

      // 🧍 Physical details (COMMON)
      height: prev.height || vitals.heightCm || "",
      weight: prev.weight || vitals.weightKg || "",
      bp: prev.bp || vitals.bp || "",
      pulse: prev.pulse || vitals.pulse || "",

      // 🫁 Clinical / Examination (COMMON)
      clinicalFindings:
        prev.clinicalFindings || lastVisit.examinationFindings || "",

      // 🫁 SYSTEM EXAM
      respiratorySystem: prev.respiratorySystem || "",
      cardiovascularSystem: prev.cardiovascularSystem || "",

      // 📄 Diagnosis / Purpose
      diagnosis:
        prev.diagnosis ||
        lastVisit.finalDiagnosis ||
        lastVisit.provisionalDiagnosis ||
        "",

      // 🧠 🔥 PROCEDURES (THIS IS WHAT YOU WANT)
      treatmentDetails:
        prev.treatmentDetails || lastVisit.treatmentPlan?.procedures || "",

      // 🧪 AUTO LAB & IMAGING ✅
      lab: prev.lab || labText,
      imaging: prev.imaging || imagingText,

      purpose: prev.purpose || lastVisit.chiefComplaints || "",

      // 🧪 Investigations (array → string)
      investigations:
        prev.investigations ||
        (lastVisit.investigations?.length
          ? lastVisit.investigations.map((i) => i.name).join("\n")
          : ""),

      // ✅ ADD THIS
      otherFindings:
        prev.otherFindings ||
        lastVisit.examinationFindings ||
        lastVisit.treatmentPlan?.notes ||
        "",
      // 📅 Exam Date (AUTO)
      examDate:
        prev.examDate ||
        new Date(lastVisit.createdAt).toISOString().split("T")[0],

      // 🏠 Address
      village: prev.village || selectedPatient?.village || "",
      district: prev.district || selectedPatient?.city || "",
      state: prev.state || selectedPatient?.state || "",
    }));
  }, [selectedPatient, lastVisitHistory, clinicFullAddress]);

  // Handle custom field change
  const handleCustomFieldChange = (key, value) => {
    setCustomFields((prev) => ({ ...prev, [key]: value }));
  };

  const fetchClinicDetails = async () => {
    try {
      const res = await axiosInstance.get(`/api/clinic/${clinicId}`);

      // adjust key if backend returns differently
      setClinicDetails(res.data?.clinic || res.data || {});
      console.log("clinicDetails 👉", res.data);
    } catch (error) {
      console.log("Error fetching clinic details", error);
    }
  };

  useEffect(() => {
    if (clinicId) {
      fetchClinicDetails();
    }
  }, [clinicId]);

  // Generate Certificate

  useEffect(() => {
    if (selectedType === "custom_certificate") {
      axiosInstance
        .get(`${API_BASE}/certificate/`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          const templates = res.data.templates || [];
          setCustomTemplates(templates);
          if (templates.length > 0) {
            // Auto-select first template
            const first = templates[0];
            setSelectedCustomTemplate(first.name);
            setCustomTemplateData(first);
          }
        })
        .catch((err) => {
          console.error("Failed to load templates", err);
          setCustomTemplates([]);
        });
    } else {
      setCustomTemplates([]);
      setSelectedCustomTemplate("");
      setCustomTemplateData(null);
      setCustomFields({});
    }
  }, [selectedType, token]);

  // useEffect(() => {
  //   if (!details.examinationDate) {
  //     const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  //     updateDetail("examinationDate", today);
  //   }
  // }, []);

  const updateDetail = (key, value) => {
    setDetails((prev) => ({ ...prev, [key]: value }));
  };

  const openPDF = async (certId, templateName) => {
    const encodedName = encodeURIComponent(templateName);
    const url = `${API_BASE}/certificate/${encodedName}/${certId}`;

    const win = window.open("", "_blank");
    win.document.write(`
      <div style="position:fixed;inset:0;background:#f0f9ff;display:flex;align-items:center;justify-content:center;flex-direction:column;font-family:Segoe UI;">
        <h2 style="color:#05668d;">Loading PDF...</h2>
        <div style="width:80px;height:80px;border:10px solid #0288d1;border-top:transparent;border-radius:50%;animation:s 1s linear infinite;margin:30px;"></div>
        <style>@keyframes s{to{transform:rotate(360deg)}}</style>
      </div>
    `);

    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed");
      const blob = await res.blob();
      win.location = URL.createObjectURL(blob);
    } catch (err) {
      win.document.body.innerHTML = `<h2 style="color:red;padding:50px;text-align:center;">PDF Not Found or Template Not Supported</h2>`;
    }
  };

  const formatDateDMY = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const validateForm = () => {
    // 🔹 Patient selection
    if (!selectedPatient) {
      toast.error("Please select a patient");
      return false;
    }

    if (!selectedType) {
      toast.error("Please select certificate type");
      return false;
    }

    // // 🔥 PATIENT INFORMATION VALIDATION (ID Proof optional)
    // if (!patientData?.name?.trim()) {
    //   toast.error("Patient name is required");
    //   return false;
    // }

    // if (!patientData?.relation) {
    //   toast.error("Relation is required");
    //   return false;
    // }

    // if (!patientData?.guardianName?.trim()) {
    //   toast.error("Father / Husband name is required");
    //   return false;
    // }

    // if (!patientData?.age) {
    //   toast.error("Age is required");
    //   return false;
    // }

    // if (Number(patientData.age) <= 0) {
    //   toast.error("Age must be greater than 0");
    //   return false;
    // }

    // if (!patientData?.gender) {
    //   toast.error("Gender is required");
    //   return false;
    // }

    // if (!patientData?.contact) {
    //   toast.error("Mobile number is required");
    //   return false;
    // }

    if (!/^\d{10}$/.test(patientData.contact)) {
      toast.error("Mobile number must be 10 digits");
      return false;
    }

    console.log("examDate:", details.examDate);
    console.log("type:", typeof details.examDate);
    // ❌ ID Proof No is OPTIONAL → no validation

    // 🔹 FITNESS CERTIFICATE
    if (selectedType === "fitness_certificate") {
      const required = ["examDate", "height", "weight", "bp"];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field.replace(/([A-Z])/g, " $1")}`);
          return false;
        }
      }
    }

    // 🔹 CUSTOM CERTIFICATE
    if (selectedType === "custom_certificate") {
      if (!selectedCustomTemplate) {
        toast.error("Please select a custom template");
        return false;
      }

      // if (customTemplateData?.fields?.length) {
      //   for (let field of customTemplateData.fields) {
      //     if (field.required && !customFields[field.key]) {
      //       toast.error(`${field.label} is required`);
      //       return false;
      //     }
      //   }
      // }
    }

    // 🔹 TRAVEL CERTIFICATE
    if (selectedType === "travel_certificate") {
      const required = ["examDate", "fitnessStatus", "travelFrom", "travelTo"];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field}`);
          return false;
        }
      }
    }

    // 🔹 HOSPITAL CERTIFICATE
    if (selectedType === "hospital_certificate") {
      const required = [
        "hospitalName",
        "admissionDate",
        "dischargeDate",
        "diagnosis",
        "treatmentDetails",
      ];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field}`);
          return false;
        }
      }
    }

    // 🔹 INSURANCE CERTIFICATE
    if (selectedType === "insurance_certificate") {
      const required = [
        "diagnosis",
        "policyNumber",
        "admissionDate",
        "dischargeDate",
        "treatmentDetails",
      ];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field}`);
          return false;
        }
      }
    }

    // 🔹 SURGICAL CERTIFICATE
    if (selectedType === "surgical_certificate") {
      const required = [
        "operationDate",
        "surgeryName",
        "indication",
        "recoveryStatus",
      ];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field}`);
          return false;
        }
      }
    }

    // 🔹 SCHOOL / COLLEGE CERTIFICATE
    if (selectedType === "school_college_certificate") {
      const required = ["fromDate", "toDate", "diagnosis", "resumeDate"];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field}`);
          return false;
        }
      }
    }

    // 🔹 RECOVERY CERTIFICATE
    if (selectedType === "recover") {
      const required = [
        "covidPositiveDate",
        "careTillDate",
        "fitToWorkDate",
        "resumeType",
      ];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field}`);
          return false;
        }
      }
    }

    // 🔹 MATERNITY CERTIFICATE (Gender Check)
    if (selectedType === "maternity_certificate") {
      if (identity.gender !== "female") {
        toast.error(
          "Pregnancy / Maternity certificate is allowed only for Female patients",
        );
        return false;
      }

      // Optional: title bhi validate karna ho to
      if (!["Mrs.", "Ms."].includes(identity.title)) {
        toast.error(
          "Please select appropriate title (Ms. / Mrs.) for Maternity Certificate",
        );
        return false;
      }
    }

    // 🔹 MATERNITY CERTIFICATE
    if (selectedType === "maternity_certificate") {
      const required = ["examDate", "edd"];
      for (let field of required) {
        if (!details[field]) {
          toast.error(`Please fill ${field}`);
          return false;
        }
      }
    }

    return true;
  };

  console.log("details", details);

  const buildFitnessPayload = () => ({
    type: "fitness",
    details: {
      examDate: details.examDate,
      height: details.height,
      weight: details.weight,
      bp: details.bp,
      pulse: details.pulse,
      clinicalFindings: details.clinicalFindings,
      fitnessPurpose: details.fitnessPurpose,
      fitnessStatus: details.fitnessStatus,
      remarks: details.remarks || undefined, // ✅

      ...(details.fitnessStatus === "UNFIT" && {
        unfitReason: details.unfitReason,
        unfitType: details.unfitType,
        ...(details.unfitType === "REVIEW_AFTER_DAYS" && {
          reviewAfterDays: Number(details.reviewAfterDays),
        }),
      }),
    },
  });

  const buildPreOperativePayload = () => ({
    type: "pre",
    details: {
      examDate: details.examDate,
      diagnosis: details.diagnosis,

      proposedSurgery: details.proposedSurgery,
      scheduledSurgeryDate: details.scheduledSurgeryDate,
      surgeonDepartment: details.surgeonDepartment,

      height: details.height,
      weight: details.weight,
      bp: details.bp,
      pulse: details.pulse,

      respiratorySystem: details.respiratorySystem || "Not available",
      cardiovascularSystem: details.cardiovascularSystem || "Not available",
      otherFindings: details.otherFindings,

      lab: details.lab,
      imaging: details.imaging,

      cardioRespiratoryStatus: details.cardioRespiratoryStatus,
      riskCategory: details.riskCategory,

      specialRemarks: details.specialRemarks,
    },
  });

  const handleGenerate = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      // 🔹 BASE PAYLOAD (ALWAYS)
      let payload = buildBasePayload();

      // 🔹 LEAVE CERTIFICATE
      if (selectedType === "leave_certificate") {
        payload.type = "leave";

        payload.details = {
          fromDate: details.fromDate,
          toDate: details.toDate,
          leavePurpose: details.leavePurpose,
          diagnosis: details.diagnosis,

          remarks: details.remarks || undefined, // ✅
        };
      }

      // 🔹 POST / FIT TO RESUME CERTIFICATE
      if (selectedType === "fit_to_resume") {
        payload.type = "post";

        payload.details = {
          diagnosis: details.diagnosis,

          fromDate: details.fromDate,
          toDate: details.toDate,

          fitResumeDate: details.fitResumeDate,
          resumePurpose: details.resumePurpose,
          remarks: details.remarks || undefined, // ✅ ADD THIS
        };
      }

      if (selectedType === "hospital_certificate") {
        payload.type = "hospital";

        payload.details = {
          hospitalName: clinicDetails.clinicName,
          admissionDate: details.admissionDate,
          dischargeDate: details.dischargeDate,

          diagnosis: details.diagnosis,

          // 🔥 HERE
          treatmentDetails: details.treatmentDetails,

          restDays: details.restDays,
          certificatePurpose: details.certificatePurpose,
          place: details.place,
          examDate: details.examDate,
          remarks: details.remarks || undefined,
        };
      }

      if (selectedType === "vaccination") {
        payload.type = "vaccin";

        payload.details = {
          vaccines: details.vaccines,
          postVaccinationStatus: details.postVaccinationStatus,
          remarks: details.remarks || undefined,
        };
      }

      // 🔹 TRAVEL CERTIFICATE
      if (selectedType === "travel_certificate") {
        payload.type = "travel";

        payload.details = {
          examDate: details.examDate,
          fitnessStatus: details.fitnessStatus,
          travelModes: details.travelModes || [],
          travelFrom: details.travelFrom,
          travelTo: details.travelTo,
          specialPrecautions: details.specialPrecautions,
          remarks: details.remarks,
        };
      }

      if (selectedType === "insurance_certificate") {
        payload.type = "insurance";

        payload.details = {
          diagnosis: details.diagnosis,
          policyNumber: details.policyNumber,
          admissionDate: details.admissionDate,
          dischargeDate: details.dischargeDate,
          treatmentDetails: details.treatmentDetails,
          remarks: details.remarks || "",
        };
      }

      // 🔹 SURGICAL CERTIFICATE
      if (selectedType === "surgical_certificate") {
        payload.type = "surgical";

        payload.details = {
          operationDate: details.operationDate,
          surgeryName: details.surgeryName,
          indication: details.indication,
          recoveryStatus: details.recoveryStatus,
          restWeeks: Number(details.restWeeks),
          followUpDate: details.followUpDate,
          remarks: details.remarks,
        };
      }

      // 🔹 SCHOOL / COLLEGE CERTIFICATE ✅
      if (selectedType === "school_college_certificate") {
        payload.type = "school-college";

        payload.details = {
          fromDate: details.fromDate,
          toDate: details.toDate,
          diagnosis: details.diagnosis,
          resumeDate: details.resumeDate,
          remarks: details.remarks,
        };
      }

      // 🔹 COVID RECOVERY CERTIFICATE ✅
      if (selectedType === "recover") {
        payload.type = "recover";

        payload.details = {
          covidPositiveDate: details.covidPositiveDate,
          careTillDate: details.careTillDate,
          fitToWorkDate: details.fitToWorkDate,
          resumeType: details.resumeType,
          remarks: details.remarks || undefined, // ✅ ADD THIS
        };
      }

      if (selectedType === "maternity_certificate") {
        payload.type = "pregnancy-maternity";

        payload.details = {
          examDate: details.examDate,
          edd: details.edd,
          remarks: details.remarks || undefined,
        };
      }

      // 🔹 FITNESS
      if (selectedType === "fitness_certificate") {
        payload = { ...payload, ...buildFitnessPayload() };
      }

      // 🔹 PRE-OPERATIVE
      if (selectedType === "preoperative_fitness") {
        payload = { ...payload, ...buildPreOperativePayload() };
      }

      // 🔹 CUSTOM
      if (selectedType === "custom_certificate") {
        payload.type = selectedCustomTemplate;
        payload.customFields = customFields;
      }

      console.log("FINAL PAYLOAD 👉", JSON.stringify(payload, null, 2));

      const { data } = await axiosInstance.post(
        `${API_BASE}/certificate/create`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      toast.success("Certificate generated successfully!");

      openPDF(data.certificate._id, payload.type);
    } catch (err) {
      toast.error(
        err.response?.data?.error || "Failed to generate certificate",
      );
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => {
    if (!selectedType || !selectedPatient) return null;
    const today = new Date().toISOString().split("T")[0];

    return (
      <div className="dynamic-form">
        {/* Common Patient Info (Read-only) */}
        <div className="section">
          <h4>Patient Information</h4>

          {/* ===== Name + Relation ===== */}
          <div className="row">
            <div className="form-row">
              <label>Title*</label>
              <select
                value={identity.title}
                onChange={(e) => updateIdentity("title", e.target.value)}
              >
                <option value="">Select</option>
                <option value="Mr.">Mr.</option>
                <option value="Ms.">Ms.</option>
                <option value="Mrs.">Mrs.</option>
                <option value="Master">Master</option>
              </select>
            </div>

            <div className="form-row">
              <label>Patient Name*</label>
              <input
                type="text"
                value={identity.patientName}
                onChange={(e) => updateIdentity("patientName", e.target.value)}
              />
            </div>
          </div>

          {/* ===== Relation ===== */}
          {(selectedType === "fitness_certificate" ||
            selectedType === "illness_certificate" ||
            selectedType === "leave_certificate" ||
            selectedType === "insurance_certificate" ||
            selectedType === "vaccination" ||
            selectedType === "preoperative_fitness" ||
            selectedType === "fit_to_resume" ||
            selectedType === "hospital_certificate" ||
            selectedType === "travel_certificate" ||
            selectedType === "surgical_certificate" ||
            selectedType === "school_college_certificate" ||
            selectedType === "recover" ||
            selectedType === "maternity_certificate") && (
            <div className="row">
              <div className="form-row">
                <label>Relation*</label>
                <select
                  value={identity.relationType}
                  onChange={(e) =>
                    updateIdentity("relationType", e.target.value)
                  }
                >
                  <option value="">Select</option>
                  <option value="S/O">S/O (Son of)</option>
                  <option value="D/O">D/O (Daughter of)</option>
                  <option value="W/O">W/O (Wife of)</option>
                  <option value="C/O">C/O (Care of)</option>
                </select>
              </div>

              <div className="form-row">
                <label>Father’s / Husband’s Name*</label>
                <input
                  type="text"
                  value={identity.fatherName}
                  onChange={(e) => updateIdentity("fatherName", e.target.value)}
                />
              </div>
            </div>
          )}

          {/* ===== Gender + Mobile ===== */}
          <div className="row">
            <div className="form-row">
              <label>Age*</label>

              <div className="age-group">
                <input
                  type="number"
                  min="0"
                  placeholder="Age"
                  value={identity.age}
                  onChange={(e) => updateIdentity("age", e.target.value)}
                />

                <select
                  value={identity.ageUnit}
                  onChange={(e) => updateIdentity("ageUnit", e.target.value)}
                >
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                  <option value="months">Months</option>
                  <option value="years">Years</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <label>Gender*</label>
              <select
                value={identity.gender}
                onChange={(e) => updateIdentity("gender", e.target.value)}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-row">
              <label>ID Proof No (Optional)</label>
              <input
                value={identity.idProofNo}
                onChange={(e) => updateIdentity("idProofNo", e.target.value)}
                placeholder="e.g. Aadhar / Passport"
              />
            </div>

            <div className="form-row">
              <label>Mobile Number*</label>
              <input
                type="text"
                value={identity.phone}
                onChange={(e) => updateIdentity("phone", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Fitness Certificate */}
        {selectedType === "fitness_certificate" && (
          <FitnessCertificate
            details={details}
            updateDetail={updateDetail}
            patientData={patientData}
            currentClinic={currentClinic}
            today={today}
          />
        )}

        {selectedType === "illness_certificate" && (
          <IllnessCertificate
            details={details}
            updateDetail={updateDetail}
            today={today}
          />
        )}

        {/* Leave Certificate */}
        {selectedType === "leave_certificate" && (
          <LeaveCertificate
            details={details}
            updateDetail={updateDetail}
            today={today}
          />
        )}

        {/* Maternity Certificate */}
        {selectedType === "maternity_certificate" && (
          <MaternityCertificate
            details={details}
            updateDetail={updateDetail}
            today={today}
          />
        )}

        {selectedType === "treatment_opd" && (
          <TreatmentOPDCertificate
            details={details}
            updateDetail={updateDetail}
            today={today}
          />
        )}

        {selectedType === "school_college_certificate" && (
          <SchoolCollegeCertificate
            details={details}
            updateDetail={updateDetail}
            today={today}
          />
        )}

        {/* Surgical Certificate */}
        {selectedType === "surgical_certificate" && (
          <SurgicalCertificate
            details={details}
            updateDetail={updateDetail}
            currentClinic={currentClinic}
          />
        )}

        {/* COVID Recovery */}
        {selectedType === "recover" && (
          <CovidRecoveryCertificate
            details={details}
            updateDetail={updateDetail}
            today={today}
          />
        )}

        {/* Pre-operative Fitness */}
        {selectedType === "preoperative_fitness" && (
          <PreOperativeCertificate
            details={details}
            updateDetail={updateDetail}
          />
        )}

        {/* Fit to Resume Duty */}
        {selectedType === "fit_to_resume" && (
          <FitToResumeCertificate
            details={details}
            updateDetail={updateDetail}
          />
        )}

        {selectedType === "hospital_certificate" && (
          <HospitalCertificate
            details={details}
            updateDetail={updateDetail}
            clinicDetails={clinicDetails}
          />
        )}

        {/* Travel Fitness */}
        {selectedType === "travel_certificate" && (
          <TravelCertificate details={details} updateDetail={updateDetail} />
        )}

        {/* insurance certificate */}
        {selectedType === "insurance_certificate" && (
          <InsuranceCertificate details={details} updateDetail={updateDetail} />
        )}

        {/* Vaccination Certificate */}
        {selectedType === "vaccination" && (
          <VaccinationCertificate
            details={details}
            updateDetail={updateDetail}
            today={today}
          />
        )}

        {selectedType === "custom_certificate" && renderCustomTemplateSection()}

        {/* Place (Common) */}
        {/* <div className="section">
          <input
            placeholder="Place (Default: Indore)"
            value={details.place || clinicFullAddress}
            onChange={(e) => updateDetail("place", e.target.value)}
          />
        </div> */}
      </div>
    );
  };

  const renderCustomTemplateSection = () => {
    if (selectedType !== "custom_certificate") return null;
  };

  return (
    <DoctorLayout
      title={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            width: "100%",
            textAlign: "center",
          }}
        >
          <FaFileMedicalAlt
          size={40}
            style={{
              fontSize: "1.6rem",
              color: "#186476",
            }}
          />
          <span>Medical Certificates</span>
        </div>
      }
    >
      {/* <div className="back-btn-wrapper">
            <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
            </div> */}
      <div className="certificate-container">
        {error && <div className="error">{error}</div>}

        {!selectedPatient && (
          <div className="card">
            <h3>Select Patient</h3>
            <PatientSection
              clinicId={clinicId}
              token={token}
              selectedPatient={selectedPatient}
              setSelectedPatient={setSelectedPatient}
              showAddForm={showAddForm}
              setShowAddForm={setShowAddForm}
            />
          </div>
        )}

        {/* ===== Certificates UI (UI ONLY) ===== */}
        {/* ===== Certificates (FROM THUNK) ===== */}
        {selectedPatient && (
          <div className="card">
            {/* Header */}
            <div className="cert-header">
              <h3>Certificates</h3>

              <div className="filter-bar">
                <select
                  value={filter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFilter(val);

                    if (val === "day") {
                      dispatch(fetchClinicCertificates({ filter: "day" }));
                    }

                    if (val === "month") {
                      dispatch(fetchClinicCertificates({ filter: "month" }));
                    }
                  }}
                >
                  <option value="day">Today</option>
                  <option value="month">This Month</option>
                  <option value="range">Custom Range</option>
                </select>

                {filter === "range" && (
                  <>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />

                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />

                    <button
                      className="apply-btn"
                      onClick={() => {
                        if (!startDate || !endDate) {
                          alert("Select both dates");
                          return;
                        }

                        dispatch(
                          fetchClinicCertificates({ startDate, endDate }),
                        );
                      }}
                    >
                      Apply
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* TABLE */}

            {certificatesLoading ? (
              <p className="loading">Loading certificates...</p>
            ) : patientCertificates.length > 0 ? (
              <div className="table-wrapper">
                <table className="cert-table">
                  <thead>
                    <tr>
                      <th>S.No</th>
                      <th>Certificate Name</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {localCertificates.map((cert, index) => (
                      <tr key={cert._id}>
                        <td>{index + 1}</td>

                        <td>
                          <strong>{cert.name || "Medical Certificate"}</strong>
                        </td>

                        <td>{CERT_TYPE_LABELS[cert.type] || cert.type}</td>

                        <td>{formatDateDMY(cert.createdAt)}</td>

                        <td className="actions">
                          <button
                            className="view-btn"
                            onClick={() => openPDF(cert._id, cert.type)}
                          >
                            View
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(cert._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty">No certificates found for this patient</p>
            )}
          </div>
        )}

        {selectedPatient && (
          <button
            onClick={() => {
              setSelectedPatient(null);
              setSelectedType("");
            }}
            style={{
              marginBottom: "12px",
              padding: "8px 18px",
              borderRadius: "20px",
              border: "none",
              background: "#0288d1",
              color: "#fff",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Change Patient
          </button>
        )}

        {selectedPatient && (
          <>
            <div className="card patient-details-card">
              <h3>Patient Details</h3>
              <div className="patient-grid">
                <div>
                  <strong>Name:</strong> {patientData.name}
                </div>
                <div>
                  <strong>UHID:</strong> {patientData.uhid}
                </div>
                <div>
                  <strong>Age:</strong> {patientData.age} {patientData.ageUnit}
                </div>
                <div>
                  <strong>Gender:</strong>{" "}
                  {patientData.gender === "male" ? "Male" : "Female"}
                </div>
                <div>
                  <strong>Mobile:</strong> {patientData.contact}
                </div>
                <div>
                  <strong>Father's Name:</strong>{" "}
                  {patientData.fatherName || "N/A"}
                </div>
                <div>
                  <strong>Address:</strong> {patientData.address}
                </div>
              </div>
            </div>

            <div className="card">
              <h3>Select Certificate Type</h3>
              <select
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value);
                  // setDetails({}); // let autofill handle it
                  setDetails((prev) => ({
                    ...prev,
                  }));
                  setCustomFields({});
                }}
              >
                <option value="">-- Select Certificate --</option>
                <option value="fitness_certificate">Fitness Certificate</option>
                {/* <option value="illness_certificate">Illness Certificate</option> */}
                <option value="leave_certificate">
                  Medical Leave Certificate
                </option>
                <option value="maternity_certificate">
                  Pregnancy / Maternity Certificate
                </option>
                {/* <option value="treatment_opd">
                  Treatment / OPD Care Certificate
                </option> */}
                <option value="school_college_certificate">
                  School / College Medical Certificate
                </option>
                <option value="recover">COVID Recovery Certificate</option>
                <option value="vaccination">Vaccination Certificate</option>
                <option value="travel_certificate">
                  Travel Fitness Certificate
                </option>
                <option value="insurance_certificate">
                  Insurance Certificate
                </option>
                <option value="fit_to_resume">
                  Fit to resume / Post illness Certificate
                </option>
                <option value="hospital_certificate">
                  Hospitalization / Treatment Certificate
                </option>
                <option value="preoperative_fitness">
                  Pre-Operative Fitness
                </option>
                <option value="surgical_certificate">
                  Surgical Certificate
                </option>
                <option value="custom_certificate">
                  Other (Custom Certificate)
                </option>{" "}
                {/* YEH NAYA HAI */}
              </select>

              {renderForm()}

              <button
                onClick={handleGenerate}
                disabled={loading || !selectedPatient || !selectedType}
                className="generate-btn"
              >
                {loading ? "Generating..." : "Generate & View PDF"}
              </button>
            </div>
          </>
        )}
      </div>

      <style jsx>{`

      .cert-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:20px;
}

.filter-bar{
  display:flex;
  gap:10px;
  align-items:center;
}

.filter-bar select,
.filter-bar input{
  padding:10px 14px;
  border-radius:10px;
  border:1px solid #d0d7de;
  background:#f7fbff;
}

.apply-btn{
  background:#0288d1;
  color:white;
  border:none;
  padding:10px 18px;
  border-radius:10px;
  font-weight:600;
  cursor:pointer;
}

.apply-btn:hover{
  background:#0277bd;
}

.loading{
  text-align:center;
  color:#186476;
}

.empty{
  text-align:center;
  color:#777;
}

        .age-group {
          display: flex;
          gap: 8px;
        }

        .age-group input {
          width: 90px;
        }

        .age-group select {
          min-width: 110px;
        }

        .history-item {
          display: grid;
          grid-template-columns: 1fr auto auto;
          align-items: center;
          gap: 20px;
          background: #f7fbff;
          border: 1px solid #dbeeff;
          border-radius: 14px;
          padding: 16px 20px;
          margin-bottom: 12px;
        }

        /* LEFT */
        .cert-left {
          display: flex;
          flex-direction: column;
        }

        .cert-name {
          font-size: 1.05rem;
          font-weight: 700;
          color: #0d47a1;
        }

        .cert-date {
          font-size: 13px;
          color: #666;
          margin-top: 4px;
        }

        /* CENTER */
        .cert-center {
          text-align: center;
          font-weight: 700;
          text-transform: capitalize;
          color: #01579b;
          font-size: 1rem;
        }

        /* RIGHT */
        .cert-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .delete-btn {
          background: #d32f2f;
          color: #fff;
          border: none;
          border-radius: 50px;
          padding: 8px 20px;
          font-weight: 600;
          cursor: pointer;
        }

        .delete-btn:hover {
          background: #b71c1c;
        }

        .certificate-container {
          max-width: 1100px;
          margin: 20px auto;
          padding: 20px;
          font-family: "Inter", "Segoe UI", sans-serif;
          line-height: 1.55;
        }

        /* ===== Card Styling ===== */
        .card {
          background: #ffffff;
          border-radius: 20px;
          padding: 32px;
          margin-bottom: 28px;
          box-shadow: 0 8px 26px rgba(0, 0, 0, 0.08);
          border: 1px solid #e2ebf3;
        }

        .patient-details-card {
          background: linear-gradient(135deg, #e9f7ef, #f1fff4);
          border: 1px solid #81c784;
        }

        .patient-details-card h3 {
          color: #1b5e20;
        }

        .card h3 {
          text-align: center;
          font-size: 1.7rem;
          font-weight: 700;
          margin-bottom: 20px;
          color: #01579b;
        }

        .card h4 {
          color: #0277bd;
          font-weight: 600;
          font-size: 1.35rem;
          border-bottom: 2px solid #dbeeff;
          padding-bottom: 6px;
          margin-bottom: 18px;
        }

        .section {
          background: #f7fbff;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 26px;
          border: 1px solid #e0efff;
        }

        /* ===== FORM LAYOUT FIX (NO OVERLAP) ===== */

        .form-row {
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        /* Labels */
        .form-row label {
          margin-bottom: 6px;
          font-size: 0.95rem;
          font-weight: 600;
          color: #01579b;
        }

        /* Modern Input Styling */
        input,
        select,
        textarea {
          width: 100%;
          min-width: 0; /* <-- CRITICAL FIX: Prevent grid overflow */
          padding: 14px;
          font-size: 1rem;
          border-radius: 12px;
          border: 1.8px solid #ced9e3;
          background: #fff;
          transition: all 0.25s ease;
          box-sizing: border-box;
        }

        input[readonly] {
          background: #e0f7f4;
          color: #004d40;
          font-weight: 600;
        }

        .table-wrapper {
          overflow-x: auto;
        }

        .cert-table {
          width: 100%;
          border-collapse: collapse;
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
        }

        .cert-table th {
          background: #e3f2fd;
          color: #01579b;
          text-align: left;
          padding: 14px;
          font-weight: 700;
        }

        .cert-table td {
          padding: 14px;
          border-bottom: 1px solid #e0efff;
        }

        .cert-table tr:hover {
          background: #f7fbff;
        }

        .cert-table .actions {
          display: flex;
          gap: 10px;
        }

        .cert-table .view-btn {
          background: #1b5e20;
          color: #fff;
          border: none;
          padding: 6px 16px;
          border-radius: 20px;
          font-weight: 600;
        }

        .cert-table .delete-btn {
          background: #d32f2f;
          color: #fff;
          border: none;
          padding: 6px 16px;
          border-radius: 20px;
          font-weight: 600;
        }

        select:focus,
        input:focus,
        textarea:focus {
          border-color: #0288d1;
          box-shadow: 0 0 0 3px rgba(2, 136, 209, 0.15);
          outline: none;
        }

        /* ===== GRID SYSTEM FIXED ===== */
        .row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 22px; /* spacing between fields */
          width: 100%;
          margin-bottom: 10px;
        }

        /* Patient Grid */
        .patient-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 16px;
        }

        .patient-grid div {
          padding: 14px 18px;
          background: #ffffff;
          border-radius: 12px;
          font-size: 1.05rem;
          box-shadow: 0 3px 12px rgba(0, 0, 0, 0.06);
        }

        /* ===== Buttons ===== */
        .generate-btn {
          width: 100%;
          margin-top: 28px;
          padding: 18px;
          border: none;
          border-radius: 40px;
          background: linear-gradient(135deg, #0288d1, #03a9f4);
          color: white;
          font-size: 1.35rem;
          font-weight: 700;
          cursor: pointer;
          transition: 0.3s ease;
        }

        .generate-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(2, 136, 209, 0.3);
        }

        .generate-btn:disabled {
          background: #9eb1bd;
          cursor: not-allowed;
        }

        .view-btn {
          background: #1b5e20;
          padding: 8px 20px;
          border-radius: 50px;
          font-weight: 600;
          color: white;
          border: none;
        }

        /* ===== History ===== */
        .history-item {
          background: #f7fbff;
          border: 1px solid #dbeeff;
          border-radius: 14px;
          padding: 16px;
          margin-bottom: 12px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        /* ===== ERROR BOX ===== */
        .error {
          background: #ffebee;
          color: #c62828;
          padding: 14px;
          font-weight: 700;
          border-radius: 12px;
          margin-bottom: 18px;
          text-align: center;
        }

        /* ===== MOBILE FIX ===== */
        @media (max-width: 900px) {
          .row {
            grid-template-columns: 1fr; /* one column on tablet/mobile */
          }
          .card {
            padding: 24px;
          }
          .certificate-container {
            padding: 12px;
          }
        }

        .radio-group {
          display: flex;
          gap: 20px;
          margin-top: 6px;
        }

        .radio-group label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
        }
      `}</style>
    </DoctorLayout>
  );
};

export default CertificatePage;

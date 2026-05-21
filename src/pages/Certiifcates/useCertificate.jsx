// src/hooks/useCertificate.js
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  createCertificate,
  fetchCertificateDetails,
  fetchCertificatePdf,
} from "../services/certificateApi";
import { searchPatientByUHID } from "../services/patientApi";
import { REQUIRED_FIELDS, CERTIFICATE_TYPES } from "../components/certificates/certificateTypes";

const INITIAL_FORM = {
  patientName: "", patientAge: "", patientGender: "", patientContact: "",
  fatherName: "", idProofNo: "", diagnosis: "", place: "Indore",
  fromDate: "", toDate: "", restDays: "", resumeDate: "",
  examDate: "", height: "", weight: "", bp: "", pulse: "",
  // ... बाकी सारे फील्ड्स यहाँ डाल दो (एक बार)
};

export const useCertificate = () => {
  const { refreshToken } = useSelector((state) => state.auth);
  const [token, setToken] = useState("");
  const [formValues, setFormValues] = useState(INITIAL_FORM);
  const [selectedType, setSelectedType] = useState("");
  const [history, setHistory] = useState([]);
  const [previewCert, setPreviewCert] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("token") || refreshToken;
    if (t) setToken(t);
  }, [refreshToken]);

  const setFormValue = (key, value) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setFormValues(INITIAL_FORM);
    setSelectedType("");
    setPreviewCert(null);
  };

  const validate = () => {
    const req = REQUIRED_FIELDS[selectedType] || [];
    const missing = req.filter(field => !formValues[field]);
    if (missing.length > 0) {
      setError(`Required: ${missing.join(", ")}`);
      return false;
    }
    return true;
  };

  const handleGenerate = async () => {
    if (!validate()) return;
    setLoading(true);
    setError("");

    const payload = {
      type: selectedType,
      name: formValues.patientName,
      age: parseInt(formValues.patientAge),
      gender: formValues.patientGender.toLowerCase(),
      contact: formValues.patientContact || undefined,
      details: { ...formValues, place: formValues.place || "Indore" },
    };

    try {
      const { data } = await createCertificate(payload);
      if (data.success) {
        const cert = data.certificate;
        setHistory(prev => [cert, ...prev]);
        setPreviewCert(cert);
        resetForm();
      }
    } catch (err) {
      setError(err.response?.data?.error || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const searchPatientByUHID = async (uhid) => {
    if (!uhid) return;
    setLoading(true);
    try {
      const { data } = await searchPatientByUHID("68ce3eec0bfbcc75c37abeb1", uhid);
      const p = data.patient;
      setFormValues(prev => ({
        ...prev,
        patientName: p.name || "",
        patientAge: p.age || "",
        patientGender: p.gender || "",
        patientContact: p.mobile || "",
        fatherName: p.fatherName || "",
      }));
    } catch (err) {
      setError("Patient not found");
    } finally {
      setLoading(false);
    }
  };

  const handleViewPdf = async (id, type) => {
    try {
      const res = await fetchCertificatePdf(type, id);
      const url = URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      window.open(url, "_blank");
    } catch (err) {
      setError("PDF not available");
    }
  };

  const handlePrint = (cert) => {
    const win = window.open("", "_blank");
    win.document.write(getCertificateHTML(cert));
    win.print();
  };

  const handleWhatsApp = (cert) => {
    const text = encodeURIComponent(stripHtml(getCertificateHTML(cert)));
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const handleEmail = (cert) => {
    const body = encodeURIComponent(stripHtml(getCertificateHTML(cert)));
    window.open(`mailto:?subject=Medical Certificate&body=${body}`);
  };

  return {
    formValues,
    setFormValue,
    selectedType,
    setSelectedType,
    previewCert,
    history,
    error,
    loading,
    handleGenerate,
    handleViewPdf,
    handlePrint,
    handleWhatsApp,
    handleEmail,
    searchPatientByUHID,
  };
};
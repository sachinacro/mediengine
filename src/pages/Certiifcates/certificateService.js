// src/services/certificateService.js
import api from "./api";  // हमारा axios instance (नीचे भी दिया है)

// === Endpoint Mapping (सभी certificate types के लिए सही URL) ===
const endpointMap = {
  fitness: "print",           // बहुत जरूरी: fitness certificate का PDF /print/ से आता है
  preoperative_fitness: "pre",
  leave: "leave",
  fit_to_resume: "fit-to-resume",
  hospitalization: "hospital",
  vaccination: "vaccin",
  maternity: "maternity",
  illness: "illness",
  travel: "travel",
  insurance: "insurance",
  surgical: "surgical",
  covid_fit: "recover",
};

// === 1. Create New Certificate ===
export const createCertificate = async (payload) => {
  try {
    const response = await api.post("/certificate/create", payload);
    return response.data; // { success: true, certificate: { ... } }
  } catch (error) {
    throw error.response?.data || error;
  }
};

// === 2. Get Certificate PDF (Download / View) ===
export const getCertificatePdf = async (type, certificateId) => {
  const endpoint = endpointMap[type] || type;
  try {
    const response = await api.get(`/certificate/${endpoint}/${certificateId}`, {
      responseType: "blob", // जरूरी PDF के लिए
    });
    return response;
  } catch (error) {
    throw error.response || error;
  }
};

// === 3. Search Patient by UHID (Local Backend) ===
export const searchPatient = async (uhid) => {
  try {
    // अगर आपका clinicId फिक्स है तो यहाँ डाल दो
    const clinicId = "68ce3eec0bfbcc75c37abeb1"; // अपना clinicId डालो
    const response = await api.get(
      `/reception/patient/search?clinicId=${clinicId}&uhid=${uhid}`
    );
    return response.data; // { success: true, patient: { name, age, gender, mobile, fatherName } }
  } catch (error) {
    throw error.response?.data || error;
  }
};
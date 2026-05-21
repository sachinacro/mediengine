import React, { forwardRef } from "react";
import { FaEnvelope, FaPrint, FaSave, FaWhatsapp } from "react-icons/fa";
import html2pdf from "html2pdf.js";
import { toast } from "react-toastify";
import { Contact } from "lucide-react";

const getDisplayValue = (options, code, lang = "en") => {
  if (!code) return "—";

  const found = options.find((o) => o.code === code);
  if (!found) return code;

  return found[lang] || found.en || code;
};

const getLangLabel = (options, code, lang) => {
  console.log("dfjgbjggdbd", options, "dfjvdjf", code, "fvbhfbh", lang);

  if (!code) return "—";
  const found = options.find((o) => o.code === code);

  const data = found?.[lang] || found?.en || code;
  console.log(data);

  return data;
};

const formatName = (name = "") =>
  name
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
const colors = {
  primary: "#0d4f6c",
  line: "#0d4f6c",
};

const styles = {
  page: {
    width: "210mm",
    minHeight: "297mm",
    padding: "16mm",
    fontFamily: "Times New Roman",
    fontSize: "15px", // 🔥 body size increased
    lineHeight: 1.6, // 🔥 readability
    color: "#000",
    border: "1px solid #000",
  },

  /* ===== HEADER ===== */
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 20,
    pageBreakInside: "avoid",
  },

  clinicLeft: {
    display: "flex",
    gap: 14,
    flex: 1,
  },

  doctorCard: {
    flex: 1,
    textAlign: "right",
    pageBreakInside: "avoid",
  },

  logo: {
    width: 85,
    height: 85,
    objectFit: "contain",
  },

  clinicName: {
    fontSize: "24px", // 🔥 bigger
    fontWeight: 800,
    color: "#0D4F6C",
    marginBottom: 6,
  },

  doctorName: {
    fontSize: "24px", // 🔥 bigger
    fontWeight: 800,
    color: "#0D4F6C",
    marginBottom: 8,
  },

  infoText: {
    fontSize: "15px",
    lineHeight: 1.6,
  },

  degrees: {
    fontSize: "14px",
    lineHeight: 1.5,
  },

  regInline: {
    fontSize: "13px",
    color: "#444",
  },

  /* ===== COMMON SECTION TITLE ===== */
  sectionTitle: {
    fontSize: "17px", // 🔥 heading size
    fontWeight: 700,
    textTransform: "uppercase",
    marginTop: 12,
    marginBottom: 6,
    paddingBottom: 5,
    borderBottom: "2px solid #0D4F6C",
    letterSpacing: "0.5px",

    pageBreakAfter: "avoid", // ⭐ VERY IMPORTANT
  },

  row: {
    display: "flex",
    justifyContent: "space-between",
    gap: 28,
    marginBottom: 8,
  },

  rxTable: {
    width: "100%",
    borderCollapse: "collapse",
    tableLayout: "fixed", // ⭐⭐⭐ CRITICAL
  },

  cell: {
    border: "1px solid #000",
    padding: "8px",
    fontSize: "14px", // 🔥 table readable
    verticalAlign: "top",
    overflowWrap: "break-word",
  },

  noBreak: {
    pageBreakInside: "avoid",
  },

  footer: {
    fontSize: "13px",
    marginTop: 8,
    color: "#333",
  },

  footerrr: {
    display: "flex",
    alignItems: "flex-end",
    marginTop: 40,
  },
  qrImage: {
    width: 95,
    height: 95,
    border: "1px solid #000",
  },

  qrPlaceholder: {
    width: 95,
    height: 95,
    border: "1px solid #000",
  },
};

const PrescriptionPreview = forwardRef(
  (
    {
      selectedPatient = {},
      prescription = {},
      prescriptionMedicines = [],
      clinicDetails = {},
      clinic = {},
      clinicSettings = {},
      selectedLanguage = "en", // 👈 ADD THIS
      // prescriptionId,
    },

    ref,
  ) => {
    const dateTime = new Date().toLocaleString("en-IN");
    console.log("selectedPatient", selectedPatient);

    console.log("prescriptionMedicines", prescriptionMedicines);

    console.log("prescription for vitals", prescription);
    console.log("clinicSettings", clinicSettings);
    // console.log("clinic", clinic);
    // console.log("selectedPatient", selectedPatient);
    // console.log("prescriptionId", prescriptionId);

    console.log("clinicpppppppppppp", clinic);

    const ROUTE_OPTIONS = [
      { code: "PO", label: "PO – Oral (by mouth)" },
      { code: "SL", label: "SL – Sublingual" },
      { code: "BUCC", label: "BUCC – Buccal" },
      { code: "IV", label: "IV – Intravenous" },
      { code: "IM", label: "IM – Intramuscular" },
      { code: "SC", label: "SC – Subcutaneous" },
      { code: "ID", label: "ID – Intradermal" },
      { code: "TOP", label: "TOP – Topical" },
      { code: "DERM", label: "DERM – Dermatological" },
      { code: "INH", label: "INH – Inhalation" },
      { code: "NEB", label: "NEB – Nebulization" },
      { code: "NASAL", label: "NASAL – Intranasal" },
      { code: "OCUL", label: "OCUL – Ophthalmic" },
      { code: "OTIC", label: "OTIC – Otic" },
      { code: "RECT", label: "RECT – Rectal" },
      { code: "VAG", label: "VAG – Vaginal" },
      { code: "URETH", label: "URETH – Urethral" },
      { code: "TD", label: "TD – Transdermal" },
      { code: "IT", label: "IT – Intrathecal" },
      { code: "IA", label: "IA – Intra-articular" },
      { code: "IP", label: "IP – Intraperitoneal" },
      { code: "PR", label: "PR – Per rectal" },
    ];

    const FORMULATION_OPTIONS = [
      { code: "TAB", meaning: "Tablet" },
      { code: "CAP", meaning: "Capsule" },
      { code: "SYP", meaning: "Syrup" },
      { code: "SUSP", meaning: "Suspension" },
      { code: "DROPS", meaning: "Oral drops" },
      { code: "POWDER", meaning: "Powder for oral use" },
      { code: "SACHET", meaning: "Sachet (powder / granules)" },

      { code: "INJ", meaning: "Injection" },
      { code: "IV", meaning: "Intravenous injection" },
      { code: "IM", meaning: "Intramuscular injection" },
      { code: "SC", meaning: "Subcutaneous injection" },
      { code: "IV INF", meaning: "Intravenous infusion" },

      { code: "NEB", meaning: "Nebulization solution" },
      { code: "RESPULE", meaning: "Nebulization respule" },
      { code: "INH", meaning: "Inhaler" },
      { code: "MDI", meaning: "Metered dose inhaler" },
      { code: "DPI", meaning: "Dry powder inhaler" },

      { code: "CREAM", meaning: "Topical cream" },
      { code: "OINT", meaning: "Ointment" },
      { code: "GEL", meaning: "Gel" },
      { code: "LOTION", meaning: "Lotion" },
      { code: "PASTE", meaning: "Medicinal paste" },
      { code: "PATCH", meaning: "Transdermal patch" },
      { code: "SPRAY", meaning: "Spray (nasal / topical)" },

      { code: "NASAL DROP", meaning: "Nasal drops" },
      { code: "EYE DROP", meaning: "Ophthalmic drops" },
      { code: "EAR DROP", meaning: "Otic drops" },

      { code: "SUPP", meaning: "Suppository" },
      { code: "ENEMA", meaning: "Enema" },
      { code: "SHAMPOO", meaning: "Medicated shampoo" },
    ];

    const DURATION_OPTIONS = [
      {
        code: "1D",
        en: "For 1 day",
        hi: "1 दिन के लिए",
        gu: "1 દિવસ માટે",
        mr: "1 दिवसासाठी",
        ta: "1 நாள்",
      },
      {
        code: "3D",
        en: "For 3 days",
        hi: "3 दिन के लिए",
        gu: "3 દિવસ માટે",
        mr: "3 दिवसांसाठी",
        ta: "3 நாட்கள்",
      },
      {
        code: "5D",
        en: "For 5 days",
        hi: "5 दिन के लिए",
        gu: "5 દિવસ માટે",
        mr: "5 दिवसांसाठी",
        ta: "5 நாட்கள்",
      },
      {
        code: "7D",
        en: "For 7 days",
        hi: "7 दिन के लिए",
        gu: "7 દિવસ માટે",
        mr: "7 दिवसांसाठी",
        ta: "7 நாட்கள்",
      },
      {
        code: "10D",
        en: "For 10 days",
        hi: "10 दिन के लिए",
        gu: "10 દિવસ માટે",
        mr: "10 दिवसांसाठी",
        ta: "10 நாட்கள்",
      },
      {
        code: "14D",
        en: "For 14 days",
        hi: "14 दिन के लिए",
        gu: "14 દિવસ માટે",
        mr: "14 दिवसांसाठी",
        ta: "14 நாட்கள்",
      },
      {
        code: "21D",
        en: "For 21 days",
        hi: "21 दिन के लिए",
        gu: "21 દિવસ માટે",
        mr: "21 दिवसांसाठी",
        ta: "21 நாட்கள்",
      },

      {
        code: "1W",
        en: "For 1 week",
        hi: "1 सप्ताह के लिए",
        gu: "1 અઠવાડિયા માટે",
        mr: "1 आठवड्यासाठी",
        ta: "1 வாரம்",
      },
      {
        code: "2W",
        en: "For 2 weeks",
        hi: "2 सप्ताह के लिए",
        gu: "2 અઠવાડિયા માટે",
        mr: "2 आठवड्यांसाठी",
        ta: "2 வாரங்கள்",
      },
      {
        code: "3W",
        en: "For 3 weeks",
        hi: "3 सप्ताह के लिए",
        gu: "3 અઠવાડિયા માટે",
        mr: "3 आठवड्यांसाठी",
        ta: "3 வாரங்கள்",
      },

      {
        code: "1M",
        en: "For 1 month",
        hi: "1 महीने के लिए",
        gu: "1 મહિના માટે",
        mr: "1 महिन्यासाठी",
        ta: "1 மாதம்",
      },
      {
        code: "2M",
        en: "For 2 months",
        hi: "2 महीने के लिए",
        gu: "2 મહિના માટે",
        mr: "2 महिन्यांसाठी",
        ta: "2 மாதங்கள்",
      },
      {
        code: "3M",
        en: "For 3 months",
        hi: "3 महीने के लिए",
        gu: "3 મહિના માટે",
        mr: "3 महिन्यांसाठी",
        ta: "3 மாதங்கள்",
      },
      {
        code: "6M",
        en: "For 6 months",
        hi: "6 महीने के लिए",
        gu: "6 મહિના માટે",
        mr: "6 महिन्यांसाठी",
        ta: "6 மாதங்கள்",
      },

      {
        code: "CONT",
        en: "Continue until advised",
        hi: "डॉक्टर की सलाह अनुसार जारी रखें",
        gu: "ડોક્ટરની સલાહ મુજબ ચાલુ રાખો",
        mr: "डॉक्टरांच्या सल्ल्यानुसार सुरू ठेवा",
        ta: "மருத்துவர் அறிவுறுத்தும் வரை தொடரவும்",
      },

      {
        code: "LIFELONG",
        en: "Long-term / lifelong therapy",
        hi: "लंबे समय / जीवन भर",
        gu: "દીર્ઘકાળ / જીવનભર",
        mr: "दीर्घकाळ / आयुष्यभर",
        ta: "நீண்டகால / வாழ்நாள்",
      },
    ];

    const FREQUENCY_OPTIONS = [
      {
        code: "OD",
        en: "Once daily",
        hi: "दिन में एक बार",
        gu: "દિવસમાં એક વખત",
        mr: "दिवसातून एकदा",
        ta: "நாளில் ஒருமுறை",
      },
      {
        code: "BD",
        en: "Twice daily",
        hi: "दिन में दो बार",
        gu: "દિવસમાં બે વખત",
        mr: "दिवसातून दोनदा",
        ta: "நாளில் இரண்டு முறை",
      },
      {
        code: "TDS",
        en: "Thrice daily",
        hi: "दिन में तीन बार",
        gu: "દિવસમાં ત્રણ વખત",
        mr: "दिवसातून तीनदा",
        ta: "நாளில் மூன்று முறை",
      },
      {
        code: "QID",
        en: "Four times daily",
        hi: "दिन में चार बार",
        gu: "દિવસમાં ચાર વખત",
        mr: "दिवसातून चारदा",
        ta: "நாளில் நான்கு முறை",
      },

      {
        code: "HS",
        en: "At bedtime",
        hi: "सोते समय",
        gu: "સૂતા સમયે",
        mr: "झोपताना",
        ta: "உறங்கும் நேரத்தில்",
      },
      {
        code: "QHS",
        en: "Every night at bedtime",
        hi: "हर रात सोते समय",
        gu: "દરરોજ રાત્રે સૂતા સમયે",
        mr: "दररोज रात्री झोपताना",
        ta: "ஒவ்வொரு இரவும் உறங்கும் நேரத்தில்",
      },

      {
        code: "QAM",
        en: "Every morning",
        hi: "हर सुबह",
        gu: "દરરોજ સવારે",
        mr: "दररोज सकाळी",
        ta: "ஒவ்வொரு காலையும்",
      },
      {
        code: "QPM",
        en: "Every evening",
        hi: "हर शाम",
        gu: "દરરોજ સાંજે",
        mr: "दररोज संध्याकाळी",
        ta: "ஒவ்வொரு மாலையும்",
      },

      {
        code: "SOS",
        en: "As needed",
        hi: "आवश्यकता होने पर",
        gu: "જરૂર પડે ત્યારે",
        mr: "गरज असल्यास",
        ta: "தேவைப்பட்டால்",
      },
      {
        code: "PRN",
        en: "When necessary",
        hi: "ज़रूरत पड़ने पर",
        gu: "જરૂર પડે ત્યારે",
        mr: "आवश्यक असल्यास",
        ta: "அவசியமானால்",
      },

      {
        code: "STAT",
        en: "Immediately",
        hi: "तुरंत",
        gu: "તાત્કાલિક",
        mr: "तात्काळ",
        ta: "உடனடியாக",
      },

      {
        code: "QOD",
        en: "Alternate day",
        hi: "एक दिन छोड़कर",
        gu: "એક દિવસ છોડીને",
        mr: "एक दिवस आड",
        ta: "ஒரு நாள் விட்டு ஒரு நாள்",
      },
      {
        code: "ALT_DAY",
        en: "Alternate day",
        hi: "एक दिन छोड़कर",
        gu: "એક દિવસ છોડીને",
        mr: "एक दिवस आड",
        ta: "ஒரு நாள் விட்டு ஒரு நாள்",
      },

      {
        code: "Q4H",
        en: "Every 4 hours",
        hi: "हर 4 घंटे",
        gu: "દર 4 કલાકે",
        mr: "दर 4 तासांनी",
        ta: "ஒவ்வொரு 4 மணி நேரத்திற்கும்",
      },
      {
        code: "Q6H",
        en: "Every 6 hours",
        hi: "हर 6 घंटे",
        gu: "દર 6 કલાકે",
        mr: "दर 6 तासांनी",
        ta: "ஒவ்வொரு 6 மணி நேரத்திற்கும்",
      },
      {
        code: "Q8H",
        en: "Every 8 hours",
        hi: "हर 8 घंटे",
        gu: "દર 8 કલાકે",
        mr: "दर 8 तासांनी",
        ta: "ஒவ்வொரு 8 மணி நேரத்திற்கும்",
      },
      {
        code: "Q12H",
        en: "Every 12 hours",
        hi: "हर 12 घंटे",
        gu: "દર 12 કલાકે",
        mr: "दर 12 तासांनी",
        ta: "ஒவ்வொரு 12 மணி நேரத்திற்கும்",
      },
      {
        code: "Q24H",
        en: "Every 24 hours",
        hi: "हर 24 घंटे",
        gu: "દર 24 કલાકે",
        mr: "दर 24 तासांनी",
        ta: "ஒவ்வொரு 24 மணி நேரத்திற்கும்",
      },

      {
        code: "OW",
        en: "Once weekly",
        hi: "सप्ताह में एक बार",
        gu: "અઠવાડિયામાં એક વાર",
        mr: "आठवड्यातून एकदा",
        ta: "வாரத்தில் ஒருமுறை",
      },
      {
        code: "BIW",
        en: "Twice weekly",
        hi: "सप्ताह में दो बार",
        gu: "અઠવાડિયામાં બે વાર",
        mr: "आठवड्यातून दोनदा",
        ta: "வாரத்தில் இரண்டு முறை",
      },
      {
        code: "TIW",
        en: "Thrice weekly",
        hi: "सप्ताह में तीन बार",
        gu: "અઠવાડિયામાં ત્રણ વાર",
        mr: "आठवड्यातून तीनदा",
        ta: "வாரத்தில் மூன்று முறை",
      },

      {
        code: "QM",
        en: "Once monthly",
        hi: "महीने में एक बार",
        gu: "મહિને એક વાર",
        mr: "महिन्यातून एकदा",
        ta: "மாதத்தில் ஒருமுறை",
      },
      {
        code: "Q3M",
        en: "Every 3 months",
        hi: "हर 3 महीने",
        gu: "દર 3 મહિને",
        mr: "दर 3 महिन्यांनी",
        ta: "ஒவ்வொரு 3 மாதங்களுக்கும்",
      },
      {
        code: "Q6M",
        en: "Every 6 months",
        hi: "हर 6 महीने",
        gu: "દર 6 મહિને",
        mr: "दर 6 महिन्यांनी",
        ta: "ஒவ்வொரு 6 மாதங்களுக்கும்",
      },

      {
        code: "ANNUAL",
        en: "Once yearly",
        hi: "साल में एक बार",
        gu: "વર્ષમાં એક વાર",
        mr: "वर्षातून एकदा",
        ta: "ஆண்டில் ஒருமுறை",
      },
    ];

    const TIMING_OPTIONS = [
      {
        code: "BBF",
        en: "Before breakfast",
        hi: "नाश्ते से पहले",
        gu: "નાસ્તા પહેલા",
        mr: "नाश्त्यापूर्वी",
        ta: "காலை உணவுக்கு முன்",
      },
      {
        code: "ABF",
        en: "After breakfast",
        hi: "नाश्ते के बाद",
        gu: "નાસ્તા પછી",
        mr: "नाश्त्यानंतर",
        ta: "காலை உணவுக்குப் பிறகு",
      },

      {
        code: "BL",
        en: "Before lunch",
        hi: "दोपहर के भोजन से पहले",
        gu: "બપોરના ભોજન પહેલા",
        mr: "दुपारच्या जेवणापूर्वी",
        ta: "மதிய உணவுக்கு முன்",
      },
      {
        code: "AL",
        en: "After lunch",
        hi: "दोपहर के भोजन के बाद",
        gu: "બપોરના ભોજન પછી",
        mr: "दुपारच्या जेवणानंतर",
        ta: "மதிய உணவுக்குப் பிறகு",
      },

      {
        code: "BD",
        en: "Before dinner",
        hi: "रात के खाने से पहले",
        gu: "રાત્રિ ભોજન પહેલા",
        mr: "रात्रीच्या जेवणापूर्वी",
        ta: "இரவு உணவுக்கு முன்",
      },
      {
        code: "AD",
        en: "After dinner",
        hi: "रात के खाने के बाद",
        gu: "રાત્રિ ભોજન પછી",
        mr: "रात्रीच्या जेवणानंतर",
        ta: "இரவு உணவுக்குப் பிறகு",
      },

      {
        code: "AC",
        en: "Before meals",
        hi: "भोजन से पहले",
        gu: "ભોજન પહેલા",
        mr: "जेवणापूर्वी",
        ta: "உணவுக்கு முன்",
      },
      {
        code: "PC",
        en: "After meals",
        hi: "भोजन के बाद",
        gu: "ભોજન પછી",
        mr: "जेवणानंतर",
        ta: "உணவுக்குப் பிறகு",
      },

      {
        code: "HS",
        en: "At bedtime",
        hi: "सोने से पहले",
        gu: "સૂતા પહેલા",
        mr: "झोपण्यापूर्वी",
        ta: "படுக்கைக்கு முன்",
      },

      {
        code: "QAM",
        en: "In the morning",
        hi: "सुबह",
        gu: "સવારે",
        mr: "सकाळी",
        ta: "காலை",
      },
      {
        code: "QPM",
        en: "In the evening",
        hi: "शाम",
        gu: "સાંજે",
        mr: "संध्याकाळी",
        ta: "மாலை",
      },
      {
        code: "QN",
        en: "At night",
        hi: "रात में",
        gu: "રાત્રે",
        mr: "रात्री",
        ta: "இரவு",
      },

      {
        code: "EMPTY",
        en: "On empty stomach",
        hi: "खाली पेट",
        gu: "ખાલી પેટે",
        mr: "रिकाम्या पोटी",
        ta: "காலியான வயிற்றில்",
      },
      {
        code: "WITH",
        en: "With food",
        hi: "भोजन के साथ",
        gu: "ભોજન સાથે",
        mr: "जेवणासोबत",
        ta: "உணவுடன்",
      },
    ];

    const show = (label, value) => {
      if (!value) return null;
      return (
        <div style={{ marginBottom: 6 }}>
          <b>{label}:</b> {value}
        </div>
      );
    };

    // const show = (label, value) => {
    //   if (!value) return null;

    //   return (
    //     <div style={styles.singleLine}>
    //       <span style={styles.inlineLabel}>{label}:</span>
    //       <span style={styles.inlineValue}>{value}</span>
    //     </div>
    //   );
    // };

    const downloadPDF = () => {
      console.log(ref);
      console.log("datata", clinicSettings.header.degree);
      if (!ref?.current) {
        toast.info("Prescription is not ready yet");
        return;
      }

      const element = ref.current;

      const opt = {
        margin: 0,
        filename: `Prescription_${Date.now()}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      html2pdf().set(opt).from(element).save();
    };

    const formatPatientAddress = (address = {}) =>
      [address?.address, address?.village, address?.city, address?.state]
        .filter(Boolean)
        .join(", ");

    const parseDosage = (dosage = "") => {
      const match = dosage.match(/^(\d+(?:\.\d+)?)([a-zA-Z]+)?$/);
      return {
        value: match?.[1] || "",
        unit: match?.[2] || "",
      };
    };

    // const validMedicines = prescriptionMedicines.filter(
    //   (m) => m?.medicineName && m.medicineName.trim() !== "",
    // );

    const validMedicines = React.useMemo(() => {
      const makeKey = (m) => `${m.medicineName}_${m.dosage}_${m.unit}`;

      const map = new Map();

      (prescriptionMedicines || []).forEach((m) => {
        if (!m?.medicineName || !m.medicineName.trim()) return;

        const key = makeKey(m);

        // 🔒 first one wins
        if (!map.has(key)) {
          map.set(key, m);
        }
      });

      return Array.from(map.values());
    }, [prescriptionMedicines]);

    function normalizeSpo2OPD(input) {
      if (!input) return null;

      const trimmed = input.trim();

      // Extract number (percentage)
      const number = trimmed.match(/\d+/)?.[0];

      if (!number) {
        // Agar number hi nahi hai toh jo hai wo return karo
        return trimmed;
      }

      // Number ke baad ka text extract karo
      let oxygenSource = trimmed.replace(/\d+/g, "").replace(/%/g, "").trim();

      // Agar kuch nahi likha number ke baad
      if (!oxygenSource) {
        return `${number}%`;
      }

      // Number + % + jo bhi likha hai
      return `${number}% ${oxygenSource}`;
    }

    const Vital = ({ label, value, unit = "" }) => {
      if (!value) return null;
      return (
        <>
          <strong>{label}: </strong>
          {value} {unit} |{" "}
        </>
      );
    };

    return (
      <>
        <div ref={ref} className="print-page" style={styles.page}>
          {/* ===== HEADER ===== */}

          <table className="print-root">
            <thead>
              <tr>
                <td>
                  <div className="print-header" style={styles.header}>
                    {/* LEFT */}
                    <div style={styles.clinicLeft}>
                      {clinic?.logoUrl && (
                        <img src={clinic.logoUrl} style={styles.logo} />
                      )}
                      <div>
                        <div style={styles.clinicName}>
                          {clinic?.clinicName}
                        </div>
                        <div style={styles.infoText}>
                          {[
                            clinic?.address,
                            clinic?.village,
                            clinic?.city,
                            clinic?.state,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </div>
                        <div style={styles.infoText}>
                          {clinic?.email} | {clinic?.contactNumber}
                        </div>
                      </div>
                    </div>

                    {/* RIGHT */}
                    <div style={styles.doctorCard}>
                      <div style={styles.doctorName}>
                        Dr. {clinicDetails?.name}
                      </div>

                      <div style={styles.degrees}>
                        {clinicSettings?.header?.degrees?.map((d, i) => (
                          <div key={i}>
                            <b>{d.degree}</b>
                            {d.specialization && ` (${d.specialization})`}
                            {d.regNumber && (
                              <span style={styles.regInline}>
                                {" "}
                                ({d.regNumber})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      <div style={{ ...styles.footer, color: "#555" }}>
                        Rx ID:{" "}
                        <span style={{ color: "#0D4F6C", fontWeight: 700 }}>
                          {selectedPatient.prescriptionId}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* ✅ Divider after header */}
                  <div
                    style={{
                      height: "2px",
                      background:
                        "linear-gradient(to right, #0D4F6C, #0891a8, #0D4F6C)",
                      marginBottom: "16px",
                      marginTop: "8px",
                    }}
                  />
                </td>
              </tr>
            </thead>

            {/* ===== PATIENT DETAILS ===== */}
            {/* <div style={styles.sectionTitle}>Patient Details</div>
          {(selectedPatient?.name || selectedPatient?.address) && (
            <div style={styles.row}>
              {show("Name", selectedPatient?.name)}
              {show("Address", selectedPatient?.address.address)}
              {show("Village", selectedPatient?.address.village)}
              {show("City", selectedPatient?.address.city)}
              {show("State", selectedPatient?.address.state)}
            </div>
          )} */}

            <tbody>
              <tr>
                <td>
                  <div className="print-content">
                    <div style={styles.sectionTitle}>Patient Details</div>

                    {/* ROW 1 */}
                    <div style={styles.row}>
                      <div>
                        <b>Name:</b> {selectedPatient?.name || "—"}
                      </div>
                      <div>
                        <b>Age/Gender:</b> {selectedPatient?.age || "—"}{" "}
                        {selectedPatient?.ageUnit || ""} /{" "}
                        {selectedPatient?.gender
                          ? selectedPatient.gender.charAt(0).toUpperCase()
                          : "—"}
                      </div>
                    </div>

                    {/* ROW 2 */}
                    <div style={styles.row}>
                      <div>
                        <b>UHID:</b> {selectedPatient?.uhid || "—"}
                      </div>
                      <div>
                        <b>Contact:</b>{" "}
                        {selectedPatient?.phone ||
                          selectedPatient?.mobile ||
                          "—"}
                      </div>
                    </div>

                    {/* ROW 3 */}
                    <div style={styles.row}>
                      <div>
                        <b>Address:</b>{" "}
                        {formatPatientAddress(selectedPatient?.address) || "—"}
                      </div>
                    </div>

                    {/* ROW 4 */}
                    <div style={styles.row}>
                      <div>
                        <b>Date & Time:</b> {dateTime}
                      </div>
                    </div>

                    {/* ===== CLINICAL HISTORY ===== */}
                    {(prescription?.chiefComplaints ||
                      prescription?.hpi ||
                      prescription?.pastMedicalHistory ||
                      prescription?.pastSurgicalHistory ||
                      prescription?.familyHistory ||
                      prescription?.allergies) && (
                      <>
                        <div style={styles.sectionTitle}>Clinical History</div>
                        {show("Chief Complaint", prescription?.chiefComplaints)}
                        {show("History of Present Illness", prescription?.hpi)}
                        {show(
                          "Past Medical History",
                          prescription?.pastMedicalHistory,
                        )}
                        {show(
                          "Past Surgical History",
                          prescription?.pastSurgicalHistory,
                        )}
                        {show("Family History", prescription?.familyHistory)}
                        {show("Allergies", prescription?.allergies)}
                      </>
                    )}

                    {/* ===== EXAMINATION ===== */}
                    {((prescription?.vitals &&
                      Object.values(prescription.vitals).some((v) => v)) ||
                      prescription?.examinationFindings) && (
                      <>
                        <div style={styles.sectionTitle}>
                          Examination / Vitals
                        </div>

                        {/* {prescription?.vitals && (
                          <div>
                            {prescription.vitals.bp &&
                              `BP: ${prescription.vitals.bp} mmHg | `}
                            {prescription.vitals.pulse &&
                              `Pulse: ${prescription.vitals.pulse}  | `}
                            {prescription.vitals.temperature &&
                              `Temp: ${prescription.vitals.temperature} °${prescription.vitals.temperatureUnit} | `}
                            {prescription.vitals.respiration &&
                              `Resp: ${prescription.vitals.respiration} /min | `}
                            {prescription?.vitals?.spo2 &&
                              normalizeSpo2OPD(prescription.vitals.spo2) && (
                                <>
                                  SpO₂:{" "}
                                  {normalizeSpo2OPD(prescription.vitals.spo2)}{" "}
                                  |{" "}
                                </>
                              )}

                            {prescription.vitals.heightUnit === "cm" &&
                              prescription.vitals.heightCm && (
                                <>
                                  Height: {prescription.vitals.heightCm} cm
                                  |{" "}
                                </>
                              )}

                            {prescription.vitals.heightUnit === "ft" &&
                              prescription.vitals.heightFt && (
                                <>
                                  Height: {prescription.vitals.heightFt} ft{" "}
                                  {prescription.vitals.heightIn || 0} in |{" "}
                                </>
                              )}

                            {prescription.vitals.weightKg &&
                              `Weight: ${
                                prescription.vitals.weightUnit === "kg"
                                  ? prescription.vitals.weightKg
                                  : (
                                      prescription.vitals.weightKg * 2.20462
                                    ).toFixed(1)
                              } ${prescription.vitals.weightUnit} | `}
                            {prescription.vitals.bmi &&
                              `BMI: ${prescription.vitals.bmi}`}
                          </div>
                        )} */}

                        {prescription?.vitals && (
                          <div>
                            <Vital
                              label="BP"
                              value={prescription.vitals.bp}
                              unit="mmHg"
                            />
                            <Vital
                              label="Pulse"
                              value={prescription.vitals.pulse}
                            />
                            <Vital
                              label="Temp"
                              value={prescription.vitals.temperature}
                              unit={`°${prescription.vitals.temperatureUnit}`}
                            />
                            <Vital
                              label="Resp"
                              value={prescription.vitals.respiration}
                              unit="/min"
                            />

                            {prescription?.vitals?.spo2 &&
                              normalizeSpo2OPD(prescription.vitals.spo2) && (
                                <>
                                  <strong>SpO₂: </strong>{" "}
                                  {normalizeSpo2OPD(prescription.vitals.spo2)}{" "}
                                  |{" "}
                                </>
                              )}

                            {prescription.vitals.heightUnit === "cm" &&
                              prescription.vitals.heightCm && (
                                <>
                                  <strong>Height: </strong>
                                  {prescription.vitals.heightCm} cm |{" "}
                                </>
                              )}

                            {prescription.vitals.heightUnit === "ft" &&
                              prescription.vitals.heightFt && (
                                <>
                                  <strong>
                                    Height: {prescription.vitals.heightFt} ft{" "}
                                    {prescription.vitals.heightIn || 0} in
                                  </strong>{" "}
                                  |{" "}
                                </>
                              )}

                            {prescription.vitals.weightKg && (
                              <>
                                <strong>Weight: </strong>{" "}
                                {prescription.vitals.weightUnit === "kg"
                                  ? prescription.vitals.weightKg
                                  : (
                                      prescription.vitals.weightKg * 2.20462
                                    ).toFixed(1)}{" "}
                                {prescription.vitals.weightUnit} |{" "}
                              </>
                            )}

                            {prescription.vitals.bmi && (
                              <>
                                <strong>BMI: </strong>{" "}
                                {prescription.vitals.bmi}{" "}
                              </>
                            )}
                          </div>
                        )}

                        {show(
                          "Examination Findings",
                          prescription?.examinationFindings,
                        )}
                      </>
                    )}

                    {/* {Array.isArray(prescription?.investigations) &&
            prescription.investigations.length > 0 && (
              <div>
                Investigations:{" "}
                {prescription.investigations.map((i) => i.name).join(", ")}
              </div>
            )} */}

                    {/* {Array.isArray(prescription?.investigations) &&
              prescription.investigations.length > 0 &&
              (() => {
                const labs = prescription.investigations
                  .filter((i) => i.type === "Lab")
                  .map((i) => i.name);

                const imaging = prescription.investigations
                  .filter((i) => i.type === "Imaging")
                  .map((i) => i.name);

                return (
                  <>
                    <div style={styles.sectionTitle}>Investigations</div>

                    {labs.length > 0 && (
                      <div style={styles.investigationLine}>
                        <span style={styles.inlineLabel}>Labs:</span>{" "}
                        {labs.join(", ")}
                      </div>
                    )}

                    {imaging.length > 0 && (
                      <div style={styles.investigationLine}>
                        <span style={styles.inlineLabel}>Imaging:</span>{" "}
                        {imaging.join(", ")}
                      </div>
                    )}
                  </>
                );
              })()} */}

                    {Array.isArray(prescription?.investigations) &&
                      prescription.investigations.length > 0 &&
                      (() => {
                        const allLabs = [];
                        const allImaging = [];

                        prescription.investigations.forEach((inv) => {
                          if (inv.name?.lab) {
                            const labItems = inv.name.lab
                              .split("\n")
                              .filter((item) => item.trim())
                              .map((item) => item.trim().replace(/^•\s*/, ""));
                            allLabs.push(...labItems);
                          }
                          if (inv.name?.imaging) {
                            const imagingItems = inv.name.imaging
                              .split("\n")
                              .filter((item) => item.trim())
                              .map((item) => item.trim().replace(/^•\s*/, ""));
                            allImaging.push(...imagingItems);
                          }
                        });

                        if (allLabs.length === 0 && allImaging.length === 0) {
                          return null;
                        }

                        return (
                          // <>
                          //   <div style={styles.sectionTitle}>
                          //     INVESTIGATIONS
                          //   </div>

                          //   {allLabs.length > 0 && (
                          //     <div style={{ marginBottom: "12px" }}>
                          //       <span style={styles.inlineLabel}>
                          //         <b>Labs:</b>
                          //       </span>
                          //       <div
                          //         style={{
                          //           paddingLeft: "8px",
                          //           marginTop: "4px",
                          //         }}
                          //       >
                          //         {allLabs.map((lab, idx) => (
                          //           <div
                          //             key={idx}
                          //             style={{
                          //               marginBottom: "2px",
                          //               display: "flex",
                          //               alignItems: "flex-start",
                          //             }}
                          //           >
                          //             <span style={{ marginRight: "6px" }}>
                          //               •
                          //             </span>
                          //             <span>{lab}</span>
                          //           </div>
                          //         ))}
                          //       </div>
                          //     </div>
                          //   )}

                          //   {allImaging.length > 0 && (
                          //     <div style={{ marginBottom: "12px" }}>
                          //       <span style={styles.inlineLabel}>
                          //         <b>Imaging:</b>
                          //       </span>
                          //       <div
                          //         style={{
                          //           paddingLeft: "8px",
                          //           marginTop: "4px",
                          //         }}
                          //       >
                          //         {allImaging.map((img, idx) => (
                          //           <div
                          //             key={idx}
                          //             style={{
                          //               marginBottom: "2px",
                          //               display: "flex",
                          //               alignItems: "flex-start",
                          //             }}
                          //           >
                          //             <span style={{ marginRight: "6px" }}>
                          //               •
                          //             </span>
                          //             <span>{img}</span>
                          //           </div>
                          //         ))}
                          //       </div>
                          //     </div>
                          //   )}
                          // </>

                          <>
                            <div style={styles.sectionTitle}>
                              INVESTIGATIONS
                            </div>

                            {allLabs.length > 0 && (
                              <div style={{ marginBottom: "6px" }}>
                                <strong>Lab :</strong> {allLabs.join(", ")}
                              </div>
                            )}

                            {allImaging.length > 0 && (
                              <div style={{ marginBottom: "6px" }}>
                                <strong>Imaging :</strong>{" "}
                                {allImaging.join(", ")}
                              </div>
                            )}
                          </>
                        );
                      })()}

                    {/* ===== DIAGNOSIS ===== */}
                    {/* <div className="page-gap"></div> */}
                    {(prescription?.provisionalDiagnosis ||
                      prescription?.finalDiagnosis) && (
                      <div style={{ breakAfter: "page" }}>
                        <div style={styles.sectionTitle}>Diagnosis</div>
                        {show(
                          "Provisional",
                          prescription?.provisionalDiagnosis,
                        )}
                        {show("Final", prescription?.finalDiagnosis)}
                      </div>
                    )}

                    {/* ===== RX ===== */}
                    {/* <div style={styles.sectionTitle}>Rx (Prescription)</div> */}

                    {validMedicines.length > 0 && (
                      <>
                        <div style={styles.sectionTitle}>Rx (Prescription)</div>

                        <table style={styles.rxTable}>
                          <thead>
                            <tr>
                              <th
                                style={{
                                  ...styles.cell,
                                  width: "7%",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                Serial
                              </th>

                              <th style={{ ...styles.cell, width: "15%" }}>
                                Generic Name
                              </th>

                              <th style={{ ...styles.cell, width: "12%" }}>
                                Brand Name
                              </th>

                              {/* ⭐ IMPORTANT FIX */}
                              <th
                                style={{
                                  ...styles.cell,
                                  width: "14%",
                                  whiteSpace: "nowrap",
                                  wordBreak: "keep-all",
                                }}
                              >
                                Formulation
                              </th>

                              <th style={{ ...styles.cell, width: "10%" }}>
                                Route
                              </th>

                              <th style={{ ...styles.cell, width: "12%" }}>
                                Dose Strength
                              </th>

                              <th style={{ ...styles.cell, width: "13%" }}>
                                Frequency
                              </th>

                              <th style={{ ...styles.cell, width: "11%" }}>
                                Timings
                              </th>

                              <th style={{ ...styles.cell, width: "11%" }}>
                                Duration
                              </th>

                              <th style={{ ...styles.cell, width: "15%" }}>
                                Instructions
                              </th>
                            </tr>
                          </thead>

                          <tbody>
                            {validMedicines.map((m, i) => (
                              <tr key={i}>
                                <td style={styles.cell}>{i + 1}</td>
                                <td style={styles.cell}>{m.medicineName}</td>
                                <td style={styles.cell}>{m.brandName}</td>
                                <td style={styles.cell}>
                                  {getDisplayValue(FORMULATION_OPTIONS, m.form)}
                                </td>
                                <td style={styles.cell}>
                                  {getDisplayValue(ROUTE_OPTIONS, m.route)}
                                </td>
                                <td style={styles.cell}>
                                  {m.dosage
                                    ? `${m.dosage} ${m.unit || ""}`
                                    : "—"}
                                </td>
                                <td style={styles.cell}>
                                  {getLangLabel(
                                    FREQUENCY_OPTIONS,
                                    m.frequency,
                                    selectedLanguage,
                                  )}
                                </td>

                                <td style={styles.cell}>
                                  {getLangLabel(
                                    TIMING_OPTIONS,
                                    m.remark,
                                    selectedLanguage,
                                  )}
                                </td>
                                <td style={styles.cell}>
                                  {getLangLabel(
                                    DURATION_OPTIONS,
                                    m.duration,
                                    selectedLanguage,
                                  )}
                                </td>
                                <td style={styles.cell}>
                                  {m.instructions || "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )}

                    {/* ===== TREATMENT PLAN ===== */}
                    {/* <div className="page-gap"></div> */}
                    <div style={styles.noBreak}>
                      {(prescription?.treatmentPlan?.lifestyleAdvice ||
                        prescription?.treatmentPlan?.procedures ||
                        prescription?.treatmentPlan?.referrals ||
                        prescription?.treatmentPlan?.notes) && (
                        <>
                          <div style={styles.sectionTitle}>Treatment Plan</div>
                          {show(
                            "Lifestyle Advice",
                            prescription?.treatmentPlan?.lifestyleAdvice,
                          )}
                          {show(
                            "Procedures",
                            prescription?.treatmentPlan?.procedures,
                          )}
                          {show(
                            "Referrals",
                            prescription?.treatmentPlan?.referrals,
                          )}
                          {show("Notes", prescription?.treatmentPlan?.notes)}
                        </>
                      )}
                    </div>

                    {/* ===== FOLLOW UP ===== */}
                    {/* <div className="page-gap"></div> */}
                    <div style={styles.noBreak}>
                      {prescription?.followUp?.nextAppointmentDate && (
                        <>
                          <div style={styles.sectionTitle}>Follow-up</div>
                          <div>
                            <b>Next Appointment</b>:{" "}
                            {new Date(
                              prescription.followUp.nextAppointmentDate,
                            ).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </div>
                        </>
                      )}
                    </div>

                    <br />

                    {/* <div style={styles.qrSection}>
            {clinic?.qrCodes?.feedback ? (
              <img
                src={clinic.qrCodes.feedback}
                alt="QR Code"
                style={styles.qrImage}
              />
            ) : (
              <div style={styles.qrPlaceholder} />
            )}
            <p style={{ fontSize: 10, marginTop: 4 }}>Scan for Feedback</p>
          </div> */}

                    {/* ===== FOOTER ===== */}
                    <div>
                      {prescription?.redFlags?.isPresent && (
                        <div>
                          <b style={{ color: "#b91c1c" }}>Red Flag:</b>{" "}
                          {prescription.redFlags.notes || "Yes"}
                        </div>
                      )}
                    </div>
                    <table
                      style={{
                        width: "100%",
                        marginTop: 40,
                        borderCollapse: "collapse",
                      }}
                    >
                      {/* ROW 1 → QR + SIGNATURE */}
                      <tr style={{ pageBreakInside: "avoid" }}>
                        {/* QR LEFT */}
                        <td style={{ verticalAlign: "bottom" }}>
                          {clinic?.qrCodes?.feedback && (
                            <>
                              <img
                                src={clinic.qrCodes.feedback}
                                style={{
                                  width: 85,
                                  height: 85,
                                  border: "1px solid #000",
                                  display: "block",
                                }}
                              />
                              <div style={{ fontSize: 11 }}>
                                Scan for Feedback
                              </div>
                            </>
                          )}
                        </td>

                        {/* SIGNATURE RIGHT */}
                        <td
                          style={{
                            textAlign: "right",
                            verticalAlign: "bottom",
                            width: 180,
                          }}
                        >
                          {clinicDetails?.digitalSignatureUrl && (
                            <img
                              src={clinicDetails.digitalSignatureUrl}
                              style={{ width: 105 }}
                            />
                          )}

                          <div style={{ fontSize: 11 }}>
                            Dr. {clinicDetails?.name}
                          </div>
                        </td>
                      </tr>

                      {/* ⭐ ROW 2 → FULL WIDTH DISCLAIMER */}
                      <tr>
                        <td
                          colSpan="2"
                          style={{
                            paddingTop: 6,
                            fontSize: 10.5,
                            whiteSpace: "nowrap", // ⭐ FORCE SINGLE LINE
                          }}
                        >
                          <b>Disclaimer:</b>{" "}
                          {clinicSettings?.footer?.disclaimer}
                        </td>
                      </tr>
                    </table>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <style>
          {`

          @media print {
  @page {  /* page top space */
    margin-bottom: 15mm;
    margin-left: 15mm;
    margin-right: 15mm;
  }
}


          


@media print {

  /* MAIN TABLE WRAPPER */
  .print-root {
    width: 100%;
    border-collapse: collapse;
  }
 .print-header {
 padding-top: 3mm;
    padding-bottom: 4px !important; /* pehle ~10px tha */
    margin-bottom: 4px !important;  /* gap kam */
  }

  thead td {
  padding-top: 12mm !important;
  padding-bottom: 6mm !important;
}
     .print-content {
    margin-top: 0 !important;
    padding-top: 0 !important;
  }
  /* THIS is what actually repeats header */
  thead {
    display: table-header-group;
  }

  tbody {
    display: table-row-group;
  }

  /* Avoid breaking table rows */
  tr {
    page-break-inside: avoid;
  }

  /* Manual page break if you ever need it */
  .page-gap {
    page-break-before: always;
  }
}

`}
        </style>
      </>
    );
  },
);

export default PrescriptionPreview;

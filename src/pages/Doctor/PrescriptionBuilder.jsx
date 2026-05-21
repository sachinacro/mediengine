import React, { useMemo, useState } from "react";
import axiosInstance from "../../utils/axiosInstance";
import { toast } from "react-toastify";
import { useEffect } from "react";

const PrescriptionBuilder = ({
  prescription,
  setPrescription,
  searchDrug,
  setSearchDrug,
  selectedDrug,
  setSelectedDrug,
  drugs = [],
  onPreview, // ✅ NEW
  selectedLanguage,
  setSelectedLanguage,
}) => {
  const getLabel = (option) => {
    console.log(option);

    return option[selectedLanguage] || option.en;
  };

  useEffect(() => {
    if (!prescription?.customizedMedicines?.length) return;

    console.table(
      prescription.customizedMedicines.map((m) => ({
        medicineName: m.medicineName,
        language: m._language,
        sourceTemplate: m._sourceTemplate,
      })),
    );
  }, [prescription.customizedMedicines]);

  const medicines = useMemo(() => {
    const makeKey = (m) => `${m.medicineName}`;

    const map = new Map();

    (prescription.customizedMedicines || []).forEach((m) => {
      const key = makeKey(m);

      // 🔒 First occurrence wins
      if (!map.has(key)) {
        map.set(key, m);
      }
    });

    return Array.from(map.values());
  }, [prescription.customizedMedicines]);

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

  // const FORMULATION_OPTIONS = [
  //   // 🔹 Oral – Solid
  //   { code: "TAB", label: "TAB – Tablet" },
  //   { code: "CAP", label: "CAP – Capsule" },
  //   { code: "CHEW", label: "CHEW – Chewable tablet" },
  //   { code: "DISP", label: "DISP – Dispersible tablet" },
  //   { code: "SR", label: "SR – Sustained release tablet" },
  //   { code: "ER", label: "ER – Extended release tablet" },
  //   { code: "SACHET", label: "SACHET – Sachet" },
  //   { code: "POWDER", label: "POWDER – Oral powder" },

  //   // 🔹 Oral – Liquid
  //   { code: "SYP", label: "SYP – Syrup" },
  //   { code: "SUSP", label: "SUSP – Suspension" },
  //   { code: "DROPS", label: "DROPS – Oral drops" },
  //   { code: "SOLUTION", label: "SOLUTION – Oral solution" },
  //   { code: "ELIXIR", label: "ELIXIR – Elixir" },

  //   // 🔹 Parenteral (Injection / Infusion)
  //   { code: "INJ", label: "INJ – Injection" },
  //   { code: "IV", label: "IV – Intravenous injection" },
  //   { code: "IM", label: "IM – Intramuscular injection" },
  //   { code: "SC", label: "SC – Subcutaneous injection" },
  //   { code: "IV_INF", label: "IV INF – Intravenous infusion" },

  //   // 🔹 Respiratory
  //   { code: "NEB", label: "NEB – Nebulization solution" },
  //   { code: "RESPULE", label: "RESPULE – Nebulization respule" },
  //   { code: "INH", label: "INH – Inhaler" },
  //   { code: "MDI", label: "MDI – Metered dose inhaler" },
  //   { code: "DPI", label: "DPI – Dry powder inhaler" },

  //   // 🔹 Topical / Dermatological
  //   { code: "CREAM", label: "CREAM – Topical cream" },
  //   { code: "OINT", label: "OINT – Ointment" },
  //   { code: "GEL", label: "GEL – Gel" },
  //   { code: "LOTION", label: "LOTION – Lotion" },
  //   { code: "PASTE", label: "PASTE – Medicinal paste" },
  //   { code: "PATCH", label: "PATCH – Transdermal patch" },
  //   { code: "SPRAY", label: "SPRAY – Topical spray" },
  //   { code: "FOAM", label: "FOAM – Medicinal foam" },
  //   { code: "SHAMPOO", label: "SHAMPOO – Medicated shampoo" },

  //   // 🔹 Ophthalmic / ENT
  //   { code: "EYE_DROP", label: "EYE DROP – Ophthalmic drops" },
  //   { code: "EAR_DROP", label: "EAR DROP – Otic drops" },
  //   { code: "NASAL_DROP", label: "NASAL DROP – Nasal drops" },
  //   { code: "NASAL_SPRAY", label: "NASAL SPRAY – Nasal spray" },

  //   // 🔹 Rectal / Vaginal
  //   { code: "SUPP", label: "SUPP – Suppository" },
  //   { code: "ENEMA", label: "ENEMA – Enema" },
  //   { code: "PESSARY", label: "PESSARY – Vaginal pessary" },

  //   // 🔹 Others
  //   { code: "IMPLANT", label: "IMPLANT – Implant" },
  // ];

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

  const extractDoseAndUnit = (dosage = "") => {
    const match = dosage
      .toString()
      .trim()
      .match(/^(\d+(?:\.\d+)?)([a-zA-Zµ%]+)$/);

    if (!match) return { dose: "", unit: "" };

    return {
      dose: match[1], // "500"
      unit: match[2], // "mg"
    };
  };

  const [drugSafetyResult, setDrugSafetyResult] = useState([]);
  const [showPopup, setShowPopup] = useState(false);

  console.log("medicinesssss", medicines);

  const UNIT_OPTIONS = [
    { code: "mg", label: "mg | Milligram" },
    { code: "g", label: "g | Gram" },
    { code: "mcg", label: "mcg | Microgram" },
    { code: "µg", label: "µg | Microgram (alternate)" },
    { code: "kg", label: "kg | Kilogram" },
    { code: "ml", label: "ml | Millilitre" },
    { code: "L", label: "L | Litre" },
    { code: "IU", label: "IU | International Units" },
    { code: "U", label: "U | Units" },
    { code: "mEq", label: "mEq | Milliequivalent" },
    { code: "mmol", label: "mmol | Millimole" },
    { code: "%", label: "% | Percentage strength" },
    { code: "drops", label: "drops | Drops" },
    { code: "puff", label: "puff | Inhaler puff" },
    { code: "spray", label: "spray | Spray dose" },
    { code: "tablet", label: "tablet | Tablet unit" },
    { code: "capsule", label: "capsule | Capsule unit" },
    { code: "sachet", label: "sachet | Sachet unit" },
    { code: "ampoule", label: "ampoule | Ampoule" },
    { code: "vial", label: "vial | Vial" },
    { code: "unit", label: "unit | Generic unit" },
  ];

  useEffect(() => {
    if (!prescription.customizedMedicines?.length) return;

    let changed = false;

    const normalized = prescription.customizedMedicines.map((m) => {
      // ✅ agar unit already hai → user input → DO NOT TOUCH
      if (m.unit) return m;

      // ✅ sirf tab extract karo jab dosage me unit ho
      if (!/[a-zA-Zµ%]/.test(m.dosage)) return m;

      const { dose, unit } = extractDoseAndUnit(m.dosage);

      if (!unit) return m;

      changed = true;

      return {
        ...m,
        dosage: dose,
        unit,
      };
    });

    if (changed) {
      setPrescription((prev) => ({
        ...prev,
        customizedMedicines: normalized,
      }));
    }
  }, [prescription.customizedMedicines]);

  console.log(
    "UNIT CHECK",
    medicines.map((m) => m.unit),
  );
  console.log(medicines.map((m) => m.frequency));
  console.log(medicines.map((m) => m.remark));

  // ➕ Add medicine directly on select
  const addRow = () => {
    const last = medicines[medicines.length - 1];

    if (last && !last.medicineName?.trim()) {
      toast.warning("Please fill the previous medicine first");
      return;
    }

    setPrescription((prev) => ({
      ...prev,
      customizedMedicines: [
        ...(prev.customizedMedicines || []),
        {
          medicineName: "",
          brandName: "",
          dosage: "",
          unit: "",
          route: "",
          frequency: "",
          form: "",
          duration: "",
          remark: "",
          instructions: "",
        },
      ],
    }));
  };

  const addMedicine = (drug) => {
    const exists = medicines.some(
      (m) =>
        m.medicineName?.toLowerCase().trim() ===
        drug.medicineName?.toLowerCase().trim(),
    );

    if (exists) {
      toast.error(`${drug.medicineName} already exists in prescription`, {
        toastId: `duplicate-${drug.medicineName}`, // 🔒 HARD LOCK
      });
      return;
    }

    setPrescription((prev) => ({
      ...prev,
      customizedMedicines: [
        ...(prev.customizedMedicines || []),
        {
          medicineName: drug.medicineName,
          brandName: drug.brandName || "",
          dosage: drug.dosage || "",
          unit: drug.unit || "",
          route: drug.route || "",
          frequency: drug.frequency?.trim() || "",
          form: drug.form || "",
          duration: drug.duration || "",

          instructions: drug.instructions || "",
          remark: drug.remark || "",
        },
      ],
    }));

    setSearchDrug("");
  };

  const handleDrugSafety = async () => {
    const clinicId = localStorage.getItem("selectedClinicId");
    try {
      const drugNames = medicines.map((m) => m.medicineName).filter(Boolean);

      const res = await axiosInstance.post(
        "/api/drug/drug-safety/interactions/check",
        {
          drugs: drugNames,
          type: selectedDrug,
        },
        {
          params: {
            clinicId,
          },
        },
      );

      setDrugSafetyResult(res.data.data);
      // ✅ only the array
      setShowPopup(true);
      toast.success("Drug safety checked");
    } catch (error) {
      console.log("error", error);
      toast.info("Please choose a safety filter before proceeding.");
    }
  };

  const datacv = ({ data }) => {
    if (selectedLanguage === "en") {
      return data?.en;
    } else if (selectedLanguage == "hi") {
      return data?.hi;
    }
    console.log(selectedLanguage);
  };

  // ✏️ Update row
  const updateRow = (index, field, value) => {
    if (field === "medicineName") {
      const exists = medicines.some(
        (m, i) =>
          i !== index &&
          m.medicineName?.trim().toLowerCase() === value.trim().toLowerCase(),
      );

      if (exists) {
        toast.error(`${value} already exists in prescription`, {
          toastId: `duplicate-${value}`,
        });
        return; // ❌ STOP UPDATE
      }
    }

    const updated = medicines.map((med, i) =>
      i === index ? { ...med, [field]: value } : med,
    );

    setPrescription((prev) => ({
      ...prev,
      customizedMedicines: updated,
    }));
  };

  // ❌ Remove row
  const removeRow = (index) => {
    setPrescription((prev) => ({
      ...prev,
      customizedMedicines: prev.customizedMedicines.filter(
        (_, i) => i !== index,
      ),
    }));
  };

  // 🔍 Suggestions
  const filteredDrugs = useMemo(() => {
    if (!searchDrug) return [];

    return drugs.filter((d) =>
      `${d.medicineName} ${d.brandName}`
        .toLowerCase()
        .includes(searchDrug.toLowerCase()),
    );
  }, [searchDrug, drugs]);

  return (
    <>
      <div className="card">
     <div className="header-row">
  <h2 className="section-title">7. Prescription EMR</h2>

  <button
    className="preview-header-btn"
    onClick={() => {
      if (!prescription.customizedMedicines?.length) {
        toast.warning("Please add at least one medicine");
        return;
      }
      onPreview?.();
    }}
  >
     Preview Prescription
  </button>
</div>


        {/* TOP CONTROLS */}
        <div className="drug-controls">
          {/* SEARCH */}
          <div style={{ position: "relative", flex: 1 }}>
            <input
              className="search-input"
              placeholder="Search drug (generic / brand)..."
              value={searchDrug}
              onChange={(e) => setSearchDrug(e.target.value)}
            />

            {filteredDrugs.length > 0 && (
              <ul className="suggestions">
                {filteredDrugs.map((drug) => (
                  <li key={drug._id} onClick={() => addMedicine(drug)}>
                    <strong>{drug.genericName}</strong>
                    <span>
                      {" "}
                      ({drug.brandName} • {drug.form})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 🌐 LANGUAGE SELECTOR */}
       <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
  {/* 🌐 Language */}
<div
  className="lang-select-wrapper"
  onClick={() => {
    document.getElementById("lang-select").focus();
  }}
>
  <span className="lang-icon">🌐</span>

  <select
    id="lang-select"
    className="lang-select"
    value={selectedLanguage}
    onChange={(e) => {
      const lang = e.target.value;
      setSelectedLanguage(lang);
      setPrescription((prev) => ({
        ...prev,
        language: lang,
      }));
    }}
  >
    <option value="en">English</option>
    <option value="hi">हिंदी</option>
    <option value="gu">ગુજરાતી</option>
    <option value="mr">मराठी</option>
    <option value="ta">தமிழ்</option>
  </select>

  <span className="lang-arrow">▼</span>
</div>


  {/* 👁 Preview Button */}
  {/* <button
    className="preview-top-btn"
    onClick={() => {
      if (!prescription.customizedMedicines?.length) {
        toast.warning("Please add at least one medicine");
        return;
      }
      onPreview?.();
    }}
  >
     Preview Prescription
  </button> */}
</div>

        </div>

        {/* TABLE */}
        <div className="table-wrapper">
          <table className="medicine-table">
            <thead>
              <tr>
                <th>Serial</th>
                <th>Generic Name</th>
                <th>Brand Name</th>
                <th>Formulation</th>
                <th>Route</th>
                <th>Dose Strength</th>
                <th>Unit</th>
                <th>Frequency</th>

                <th>Timings</th>
                <th>Duration</th>
                <th>Intructions</th>
              </tr>
            </thead>

            <tbody>
              {medicines.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty">
                    No medicines added
                  </td>
                </tr>
              )}

              {medicines.map((row, index) => (
                <tr key={index}>
                  <td className="serial-cell">
                    <span>{index + 1}</span>

                    <button
                      className="remove-btn"
                      onClick={() => removeRow(index)}
                    >
                      ✕
                    </button>
                  </td>

                  <td>
                    <input
                      className="input"
                      value={row.medicineName}
                      placeholder="Paracetamol"
                      onChange={(e) =>
                        updateRow(index, "medicineName", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      className="input"
                      value={row.brandName}
                      placeholder="Mankind.."
                      onChange={(e) =>
                        updateRow(index, "brandName", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <select
                      className="input"
                      value={row.form}
                      onChange={(e) => updateRow(index, "form", e.target.value)}
                    >
                      <option value="">Select Formulation</option>

                      {/* 🔹 Oral – Solid */}
                      <option value="Tablet">TAB – Tablet</option>
                      <option value="Capsule">CAP – Capsule</option>
                      <option value="Chewable Tablet">
                        CHEW – Chewable Tablet
                      </option>
                      <option value="Dispersible Tablet">
                        DISP – Dispersible Tablet
                      </option>
                      <option value="Sustained Release Tablet">
                        SR – Sustained Release Tablet
                      </option>
                      <option value="Extended Release Tablet">
                        ER – Extended Release Tablet
                      </option>
                      <option value="Sachet">SACHET – Sachet</option>
                      <option value="Oral Powder">POWDER – Oral Powder</option>

                      {/* 🔹 Oral – Liquid */}
                      <option value="Syrup">SYP – Syrup</option>
                      <option value="Suspension">SUSP – Suspension</option>
                      <option value="Oral Drops">DROPS – Oral Drops</option>
                      <option value="Oral Solution">
                        SOLUTION – Oral Solution
                      </option>
                      <option value="Elixir">ELIXIR – Elixir</option>

                      {/* 🔹 Parenteral */}
                      <option value="Injection">INJ – Injection</option>
                      <option value="Intravenous Injection">
                        IV – Intravenous Injection
                      </option>
                      <option value="Intramuscular Injection">
                        IM – Intramuscular Injection
                      </option>
                      <option value="Subcutaneous Injection">
                        SC – Subcutaneous Injection
                      </option>
                      <option value="Intravenous Infusion">
                        IV INF – Intravenous Infusion
                      </option>

                      {/* 🔹 Respiratory */}
                      <option value="Inhaler">INH – Inhaler</option>
                      <option value="Nebulization Solution">
                        NEB – Nebulization Solution
                      </option>
                      <option value="Nebulization Respule">
                        RESPULE – Nebulization Respule
                      </option>
                      <option value="Metered Dose Inhaler">
                        MDI – Metered Dose Inhaler
                      </option>
                      <option value="Dry Powder Inhaler">
                        DPI – Dry Powder Inhaler
                      </option>

                      {/* 🔹 Topical / Dermatological */}
                      <option value="Cream">CREAM – Cream</option>
                      <option value="Ointment">OINT – Ointment</option>
                      <option value="Gel">GEL – Gel</option>
                      <option value="Lotion">LOTION – Lotion</option>
                      <option value="Paste">PASTE – Paste</option>
                      <option value="Transdermal Patch">
                        PATCH – Transdermal Patch
                      </option>
                      <option value="Topical Spray">
                        SPRAY – Topical Spray
                      </option>
                      <option value="Medicated Foam">
                        FOAM – Medicated Foam
                      </option>
                      <option value="Medicated Shampoo">
                        SHAMPOO – Medicated Shampoo
                      </option>

                      {/* 🔹 Ophthalmic / ENT */}
                      <option value="Eye Drops">EYE DROP – Eye Drops</option>
                      <option value="Ear Drops">EAR DROP – Ear Drops</option>
                      <option value="Nasal Drops">
                        NASAL DROP – Nasal Drops
                      </option>
                      <option value="Nasal Spray">
                        NASAL SPRAY – Nasal Spray
                      </option>

                      {/* 🔹 Rectal / Vaginal */}
                      <option value="Suppository">SUPP – Suppository</option>
                      <option value="Enema">ENEMA – Enema</option>
                      <option value="Vaginal Pessary">
                        PESSARY – Vaginal Pessary
                      </option>

                      {/* 🔹 Others */}
                      <option value="Implant">IMPLANT – Implant</option>
                    </select>
                  </td>
                  <td>
                    <select
                      className="input"
                      value={row.route}
                      onChange={(e) =>
                        updateRow(index, "route", e.target.value)
                      }
                    >
                      <option value="">Select Route</option>

                      {/* 🔹 Oral */}
                      <option value="Oral">PO – Oral (by mouth)</option>
                      <option value="Sublingual">
                        SL – Sublingual (under the tongue)
                      </option>
                      <option value="Buccal">
                        BUCC – Buccal (inside the cheek)
                      </option>

                      {/* 🔹 Parenteral */}
                      <option value="Intravenous">IV – Intravenous</option>
                      <option value="Intramuscular">IM – Intramuscular</option>
                      <option value="Subcutaneous">SC – Subcutaneous</option>
                      <option value="Intradermal">ID – Intradermal</option>

                      {/* 🔹 Topical */}
                      <option value="Topical">
                        TOP – Topical (skin application)
                      </option>
                      <option value="Dermatological">
                        DERM – Dermatological application
                      </option>

                      {/* 🔹 Respiratory */}
                      <option value="Inhalation">INH – Inhalation</option>
                      <option value="Nebulization">NEB – Nebulization</option>

                      {/* 🔹 ENT / Eye */}
                      <option value="Intranasal">NASAL – Intranasal</option>
                      <option value="Ophthalmic">
                        OCUL – Ophthalmic (eye)
                      </option>
                      <option value="Otic">OTIC – Otic (ear)</option>

                      {/* 🔹 Rectal / Others */}
                      <option value="Rectal">RECT – Rectal</option>
                      <option value="Per Rectal">PR – Per rectal</option>
                      <option value="Vaginal">VAG – Vaginal</option>
                      <option value="Urethral">URETH – Urethral</option>

                      {/* 🔹 Advanced */}
                      <option value="Transdermal">TD – Transdermal</option>
                      <option value="Intrathecal">IT – Intrathecal</option>
                      <option value="Intra-articular">
                        IA – Intra-articular
                      </option>
                      <option value="Intraperitoneal">
                        IP – Intraperitoneal
                      </option>
                    </select>
                  </td>

                  <td>
                    <input
                      className="input"
                      value={
                        row.dosage?.toString().replace(/[a-zA-Z%µ]/g, "") || ""
                      }
                      placeholder="500"
                      onChange={(e) => {
                        const value = e.target.value;
                        if (!/^\d*\.?\d*$/.test(value)) return;
                        updateRow(index, "dosage", value);
                      }}
                    />
                  </td>

                  <td>
                    <select
                      className="input"
                      value={row.unit || ""}
                      onChange={(e) => updateRow(index, "unit", e.target.value)}
                    >
                      <option value="">Select Unit</option>

                      {/* 🔹 Weight */}
                      <option value="Milligram">mg – Milligram</option>
                      <option value="Gram">g – Gram</option>
                      <option value="Microgram">mcg – Microgram</option>
                      <option value="Kilogram">kg – Kilogram</option>

                      {/* 🔹 Volume */}
                      <option value="Millilitre">ml – Millilitre</option>
                      <option value="Litre">L – Litre</option>

                      {/* 🔹 Units */}
                      <option value="International Unit">
                        IU – International Unit
                      </option>
                      <option value="Unit">U – Unit</option>

                      {/* 🔹 Electrolytes */}
                      <option value="Milliequivalent">
                        mEq – Milliequivalent
                      </option>
                      <option value="Millimole">mmol – Millimole</option>

                      {/* 🔹 Percentage */}
                      <option value="Percentage">
                        % – Percentage strength
                      </option>

                      {/* 🔹 Dosage forms */}
                      <option value="Drops">drops – Drops</option>
                      <option value="Puff">puff – Inhaler puff</option>
                      <option value="Spray">spray – Spray dose</option>

                      {/* 🔹 Count based */}
                      <option value="Tablet">tablet – Tablet unit</option>
                      <option value="Capsule">capsule – Capsule unit</option>
                      <option value="Sachet">sachet – Sachet unit</option>
                      <option value="Ampoule">ampoule – Ampoule</option>
                      <option value="Vial">vial – Vial</option>

                      <option value="Generic Unit">unit – Generic unit</option>
                    </select>
                  </td>

                  <td>
                    <select
                      className="input"
                      value={row.frequency || ""}
                      onChange={(e) =>
                        updateRow(index, "frequency", e.target.value)
                      }
                    >
                      <option value="">Select Frequency</option>

                      {FREQUENCY_OPTIONS.filter((opt) => {
                        console.log("opt", opt);
                        const value = opt[selectedLanguage];
                        return value && value.trim() !== "";
                      }).map((opt) => (
                        <>
                          {console.log(opt.code, "-", opt[selectedLanguage])}
                          <option key={opt.code} value={opt[selectedLanguage]}>
                            {opt.code} – {opt[selectedLanguage]}
                          </option>
                        </>
                      ))}
                    </select>
                  </td>

                  <td>
                    <select
                      className="input"
                      value={row.remark || ""}
                      onChange={(e) =>
                        updateRow(index, "remark", e.target.value)
                      }
                    >
                      <option value="">Select Timing</option>

                      {TIMING_OPTIONS.filter((opt) => {
                        const label = opt[selectedLanguage];
                        return label && label.trim() !== "";
                      }).map((opt) => (
                        <option key={opt.code} value={opt[selectedLanguage]}>
                          {opt.code} – {opt[selectedLanguage]}
                        </option>
                      ))}
                    </select>
                  </td>
                  {/* <td>
                  <input
                    className="input"
                    value={row.duration}
                    placeholder="5 days"
                    onChange={(e) =>
                      updateRow(index, "duration", e.target.value)
                    }
                  />
                </td> */}

                  <td>
                    <select
                      className="input"
                      value={row.duration || ""}
                      onChange={(e) =>
                        updateRow(index, "duration", e.target.value)
                      }
                    >
                      <option value="">Select Duration</option>

                      {DURATION_OPTIONS.filter(
                        (opt) => opt[selectedLanguage],
                      ).map((opt) => {
                        return (
                          <option key={opt.code} value={opt[selectedLanguage]}>
                            {opt.code} – {opt[selectedLanguage]}
                          </option>
                        );
                      })}
                    </select>
                  </td>
                  <td>
                    <input
                      className="input"
                      value={row.instructions}
                      placeholder="..."
                      onChange={(e) =>
                        updateRow(index, "instructions", e.target.value)
                      }
                    />
                  </td>

                  {/* <td>
                    <button
                      className="remove-btn"
                      onClick={() => removeRow(index)}
                    >
                      ✕
                    </button>
                  </td> */}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <button className="add-btn" onClick={addRow}>
            + Add Medicine
          </button>
        </div>
        <div className="drug-filter-row">
          <select
            className="filter-select"
            value={selectedDrug}
            onChange={(e) => setSelectedDrug(e.target.value)}
          >
            <option value="">Select Filter</option>
            <option value="pregnancy">Pregnancy</option>
            <option value="breastfeeding">Breastfeeding</option>
            <option value="kidney">Kidney</option>
            <option value="liver">Liver</option>
            <option value="interaction">Interaction</option>
          </select>

          <button className="btn-1" onClick={handleDrugSafety}>
            Check Drug Safety
          </button>
        </div>
        {showPopup && drugSafetyResult.length > 0 && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>Drug Safety Report</h2>
                <button
                  onClick={() => setShowPopup(false)}
                  className="close-btn"
                >
                  ×
                </button>
              </div>

              <div className="modal-body">
                {drugSafetyResult.map((item) => (
                  <div
                    key={item._id}
                    className={`drug-card ${item.colorCode.toLowerCase()}`}
                  >
                    <div className="drug-title">
                      <h3>{item.drugName}</h3>
                      <span className="badge">{item.colorCode}</span>
                    </div>

                    <p>
                      <b>Category:</b> {item.category}
                    </p>
                    <p>
                      <b>Remarks:</b> {item.remarks}
                    </p>
                    <p>
                      <b>Advice:</b> {item.advice}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* <div className="prescription-footer">
        <button
          className="preview-btn"
          onClick={() => {
            if (!prescription.customizedMedicines?.length) {
              toast.warning("Please add at least one medicine");
              return;
            }
            onPreview?.();
          }}
        >
          Preview Prescription →
        </button>
      </div> */}

      {/* 🔒 SAME CSS – NO CHANGE */}
      <style jsx>{`
        .serial-cell {
          display: flex;
          align-items: center;
          justify-content: space-between;
          min-width: 70px;
        }

        .lang-select-wrapper {
          display: inline-flex;
          align-items: center;
          gap: 8px;

          padding: 8px 14px;
          border-radius: 999px;
          border: 1.5px solid #cbd5e1;
          background: #f8fafc;

          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
          transition: all 0.25s ease;
        }

        .lang-select-wrapper:hover {
          border-color: #0ea5e9;
          box-shadow: 0 6px 16px rgba(14, 165, 233, 0.25);
        }

        .lang-icon {
          font-size: 16px;
        }

        .lang-select {
          border: none;
          outline: none;
          background: transparent;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          appearance: none;
          color: #0f172a;
        }

        .lang-arrow {
          font-size: 10px;
          color: #64748b;
        }

        .card {
          background: #fff;
          border-radius: 18px;
          padding: 30px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
        }
        .btn-1 {
          background: linear-gradient(135deg, #0d6efd, #0aa2c0);
          color: #ffffff;
          border: none;
          padding: 12px 22px;
          border-radius: 12px;
          margin-top: 10px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(13, 110, 253, 0.35);
          transition: all 0.25s ease;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}

.preview-header-btn {
  background: linear-gradient(135deg, #0ea5e9, #0284c7);
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.35);
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.preview-header-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(14, 165, 233, 0.45);
}

          .preview-top-btn {
  background: linear-gradient(135deg, #618181, #4db9cd);
  color: #fff;
  border: none;
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(22, 144, 163, 0.35);
  transition: all 0.25s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.preview-top-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(22, 163, 74, 0.45);
}


.lang-select-wrapper {
  cursor: pointer;
}

.lang-select {
  cursor: pointer;
}



        /* Hover */
        .btn-1:hover {
          background: linear-gradient(135deg, #0b5ed7, #0891b2);
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(13, 110, 253, 0.45);
        }

        /* Active (click) */
        .btn-1:active {
          transform: translateY(0);
          box-shadow: 0 4px 10px rgba(13, 110, 253, 0.35);
        }

        /* Disabled state */
        .btn-1:disabled {
          background: #b6d4fe;
          color: #f1f5f9;
          cursor: not-allowed;
          box-shadow: none;
          transform: none;
        }
        .button-wrapper {
          display: flex;
          justify-content: flex-end;
        }

        .section-title {
          font-size: 1.8rem;
          color: #025b84;
          margin-bottom: 16px;
        }

        .drug-controls {
          display: flex;
          gap: 14px;
          margin-bottom: 20px;
        }

        .filter-select,
        .search-input,
        .input {
          padding: 10px 10px;
          border-radius: 10px;
          border: 1px solid #3fa3b9;
          background: #f8fafc;
        }

        .medicine-table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          background: #eaf6fb;
          padding: 12px;
        }

        td {
          padding: 10px;
          border-bottom: 1px solid #eee;
        }

        .remove-btn {
          background: #dc3545;
          color: #fff;
          border: none;
          padding: 6px 10px;
          border-radius: 6px;
          cursor: pointer;
        }

        .suggestions {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: white;
          border-radius: 10px;
          margin-top: 6px;
          max-height: 220px;
          overflow-y: auto;
          z-index: 100;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
        }

        .suggestions li {
          padding: 10px 14px;
          cursor: pointer;
        }

        .suggestions li:hover {
          background: #eaf6fb;
        }

        .suggestions span {
          font-size: 0.85rem;
          color: #666;
        }
        .add-btn {
          margin-top: 16px;
          background: #186476;
          color: white;
          padding: 12px 20px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-weight: 600;
        }

        .add-btn:hover {
          background: #3fa3b9;
        }
        .drug-filter-row {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 12px;
          margin-top: 12px;
        }

        .filter-select {
          height: 38px;
          padding: 6px 10px;
          border-radius: 8px;
          margin-top: 10px;
        }

        .btn-1 {
          height: 38px;
          padding: 0 16px;
          border-radius: 8px;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(3px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 999;
        }

        .modal {
          width: 90%;
          max-width: 520px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.25);
          animation: popup 0.25s ease-out;
        }

        @keyframes popup {
          from {
            transform: scale(0.9);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid #eee;
        }

        .modal-header h2 {
          margin: 0;
        }

        .close-btn {
          border: none;
          background: none;
          font-size: 26px;
          cursor: pointer;
        }

        .modal-body {
          padding: 20px;
          max-height: 60vh;
          overflow-y: auto;
        }

        .drug-card {
          border-left: 6px solid;
          border-radius: 12px;
          padding: 14px;
          margin-bottom: 12px;
          background: #f9f9f9;
        }

        .drug-card h3 {
          margin: 0;
          text-transform: capitalize;
        }

        .drug-title {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .badge {
          background: rgba(255, 255, 255, 0.7);
          padding: 3px 10px;
          border-radius: 20px;
          font-weight: bold;
          font-size: 12px;
        }

        /* Color Based Themes */
        .green {
          border-color: #22c55e;
          background: #ecfdf5;
          color: #166534;
        }

        .yellow {
          border-color: #eab308;
          background: #fefce8;
          color: #854d0e;
        }

        .red {
          border-color: #ef4444;
          background: #fef2f2;
          color: #7f1d1d;
        }

        /* existing styles remain unchanged */

        .prescription-builder-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 16px;
          margin-bottom: 24px;
        }

        .proceed-btn {
          background: linear-gradient(135deg, #16a34a, #15803d);
          color: #fff;
          border: none;
          padding: 12px 28px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 6px 18px rgba(22, 163, 74, 0.35);
        }

        .proceed-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(22, 163, 74, 0.45);
        }

        /* 🔒 Force normal layout flow */
        .prescription-footer {
          position: static; /* IMPORTANT */
          display: flex;
          justify-content: flex-end;
          margin-top: 16px;
          padding-right: 8px;
        }

        /* Button styling */
        .preview-btn {
          background: linear-gradient(135deg, #16a34a, #15803d);
          color: #ffffff;
          border: none;
          padding: 12px 26px;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(22, 163, 74, 0.35);
          transition: all 0.25s ease;
        }

        /* Hover */
        .preview-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 24px rgba(22, 163, 74, 0.45);
        }

        /* Safety reset (prevents floating bugs) */
        .preview-btn,
        .prescription-footer {
          bottom: auto;
          right: auto;
          left: auto;
        }
   .table-wrapper {
  overflow-x: auto;
  scrollbar-width: thin;                 /* Firefox */
  scrollbar-color: #cbd5e1 #f8fafc;       /* thumb | track */
}

/* Chrome, Edge, Safari */
.table-wrapper::-webkit-scrollbar {
  height: 8px;                           /* slim scrollbar */
}

.table-wrapper::-webkit-scrollbar-track {
  background: #f8fafc;                   /* very light track */
  border-radius: 10px;
}

.table-wrapper::-webkit-scrollbar-thumb {
  background: #cbd5e1;                   /* light grey thumb */
  border-radius: 10px;
}

.table-wrapper::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;                   /* slightly darker on hover */
}



        .medicine-table {
          min-width: 1400px; /* forces scroll instead of breaking */
        }
      `}</style>
    </>
  );
};

export default PrescriptionBuilder;

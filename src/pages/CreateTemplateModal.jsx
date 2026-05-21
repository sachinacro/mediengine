import React, { useEffect } from "react";

const CreateTemplateModal = ({
  isOpen,
  onClose,
  editForm,
  setEditForm,
  addMedicine,
  updateMedicine,
  removeMedicine,
  onSave,
}) => {
  useEffect(() => {
    if (!editForm.medicines?.length) return;

    let changed = false;

    const normalized = editForm.medicines.map((m) => {
      // ✅ agar unit already hai, user ka input hai → touch mat karo
      if (m.unit) return m;

      // ✅ sirf tab extract karo jab dosage me unit likha ho (500mg)
      if (!/[a-zA-Zµ%]/.test(m.dosage || "")) return m;

      const match = m.dosage.match(/^(\d+(?:\.\d+)?)([a-zA-Zµ%]+)$/);
      if (!match) return m;

      changed = true;

      return {
        ...m,
        dosage: match[1], // "500"
        unit: match[2], // "mg"
      };
    });

    if (changed) {
      setEditForm((prev) => ({
        ...prev,
        medicines: normalized,
      }));
    }
  }, [editForm.medicines]);

  if (!isOpen) return null;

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
    { code: "TAB", label: "TAB – Tablet" },
    { code: "CAP", label: "CAP – Capsule" },
    { code: "SYP", label: "SYP – Syrup" },
    { code: "SUSP", label: "SUSP – Suspension" },
    { code: "DROPS", label: "DROPS – Oral drops" },
    { code: "POWDER", label: "POWDER – Oral powder" },
    { code: "SACHET", label: "SACHET – Sachet" },

    { code: "INJ", label: "INJ – Injection" },
    { code: "IV", label: "IV – Intravenous injection" },
    { code: "IM", label: "IM – Intramuscular injection" },
    { code: "SC", label: "SC – Subcutaneous injection" },
    { code: "IV INF", label: "IV INF – IV infusion" },

    { code: "NEB", label: "NEB – Nebulization solution" },
    { code: "INH", label: "INH – Inhaler" },
    { code: "MDI", label: "MDI – Metered dose inhaler" },
    { code: "DPI", label: "DPI – Dry powder inhaler" },
    { code: "RESPULE", label: "RESPULE – Nebulization respule" },

    { code: "CREAM", label: "CREAM – Topical cream" },
    { code: "OINT", label: "OINT – Ointment" },
    { code: "GEL", label: "GEL – Gel" },
    { code: "LOTION", label: "LOTION – Lotion" },
    { code: "PATCH", label: "PATCH – Transdermal patch" },
    { code: "SPRAY", label: "SPRAY – Spray" },

    { code: "NASAL DROP", label: "NASAL DROP – Nasal drops" },
    { code: "EYE DROP", label: "EYE DROP – Ophthalmic drops" },
    { code: "EAR DROP", label: "EAR DROP – Otic drops" },

    { code: "SUPP", label: "SUPP – Suppository" },
    { code: "ENEMA", label: "ENEMA – Enema" },

    { code: "PASTE", label: "PASTE – Medicinal paste" },
    { code: "SHAMPOO", label: "SHAMPOO – Medicated shampoo" },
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

  const DURATION_OPTIONS = [
    { code: "1D", label: "1 day – Take for 1 day" },
    { code: "3D", label: "3 days – Take for 3 days" },
    { code: "5D", label: "5 days – Take for 5 days" },
    { code: "7D", label: "7 days – Take for 7 days" },
    { code: "10D", label: "10 days – Take for 10 days" },
    { code: "14D", label: "14 days – Take for 14 days" },
    { code: "21D", label: "21 days – Take for 21 days" },

    { code: "1W", label: "1 week – Take for 1 week" },
    { code: "2W", label: "2 weeks – Take for 2 weeks" },
    { code: "3W", label: "3 weeks – Take for 3 weeks" },

    { code: "1M", label: "1 month – Take for 1 month" },
    { code: "2M", label: "2 months – Take for 2 months" },
    { code: "3M", label: "3 months – Take for 3 months" },
    { code: "6M", label: "6 months – Take for 6 months" },

    { code: "CONT", label: "CONT – Continue until advised" },
    { code: "LIFELONG", label: "LIFELONG – Long-term / lifelong therapy" },
  ];

  const UNIT_OPTIONS = [
    { code: "mg", label: "mg - Milligram" },
    { code: "g", label: "g - Gram" },
    { code: "mcg", label: "mcg - Microgram" },
    { code: "µg", label: "µg - Microgram (alternate)" },
    { code: "kg", label: "kg - Kilogram" },
    { code: "ml", label: "ml - Millilitre" },
    { code: "L", label: "L - Litre" },
    { code: "IU", label: "IU - International Units" },
    { code: "U", label: "U - Units" },
    { code: "mEq", label: "mEq - Milliequivalent" },
    { code: "mmol", label: "mmol - Millimole" },
    { code: "%", label: "% - Percentage strength" },
    { code: "drops", label: "drops - Drops" },
    { code: "puff", label: "puff - Inhaler puff" },
    { code: "spray", label: "spray - Spray dose" },
    { code: "tablet", label: "tablet - Tablet unit" },
    { code: "capsule", label: "capsule - Capsule unit" },
    { code: "sachet", label: "sachet - Sachet unit" },
    { code: "ampoule", label: "ampoule - Ampoule" },
    { code: "vial", label: "vial - Vial" },
    { code: "unit", label: "unit - Generic unit" },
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

  const INDIAN_LANGUAGES = [
    "English",
    "Hindi",
    "Bengali",
    "Telugu",
    "Marathi",
    "Tamil",
    "Urdu",
    "Gujarati",
    "Kannada",
    "Odia",
    "Malayalam",
    "Punjabi",
    "Assamese",
    "Maithili",
    "Santali",
    "Kashmiri",
    "Nepali",
    "Konkani",
    "Sindhi",
    "Dogri",
    "Manipuri (Meitei)",
    "Bodo",
    "Sanskrit",
  ];

  return (
    <>
      <style>
        {`.ctm-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  z-index: 3000;
}

.ctm-modal {
  background: #fff;
  width: 100%;
  max-width: 600px;      /* ✅ wide enough for Rx */
  max-height: 90vh;       /* ✅ scroll inside */
  border-radius: 14px;
  padding: 22px;
  overflow-y: auto;
  animation: fadeIn 0.25s ease;
}


.ctm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.ctm-header h2 {
  margin: 0;
  color: #05668d;
}

.ctm-close {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
}

.ctm-section {
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ctm-section label {
  font-weight: 600;
  font-size: 14px;
}

.ctm-section input,
.ctm-section textarea {
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #ccc;
  font-size: 14px;
}

.ctm-section textarea {
  resize: vertical;
  min-height: 70px;
}

.ctm-medicine-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr); /* 4 equal columns */
  gap: 6px;
  margin-bottom: 6px;
}



@media (max-width: 1400px) {
  .ctm-medicine-row {
    grid-template-columns: repeat(3, 1fr);
  }
}


.ctm-remove {
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 0 8px;
  cursor: pointer;
   grid-column: span 1;
  align-self: center;
}

.ctm-add {
  margin-top: 8px;
  background: #05668d;
  color: #fff;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.ctm-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.ctm-save {
  background: #28a745;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
  cursor: pointer;
}

.ctm-cancel {
  background: #6c757d;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 6px;
}

.ctm-empty {
  font-size: 13px;
  color: #888;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Normalize select like input */
.ctm-medicine-row select {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  background-color: #fff;
  color: #111827;

  /* remove ugly browser UI */
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;

  /* custom arrow space */
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7' /%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 16px;
  padding-right: 34px;
}
.ctm-medicine-row input,
.ctm-medicine-row select {
  height: 44px;
  box-sizing: border-box;
}

`}
      </style>

      <div className="ctm-overlay">
        <div className="ctm-modal">
          <div className="ctm-header">
            <h2>Create Custom Template</h2>
            <button className="ctm-close" onClick={onClose}>
              ✖
            </button>
          </div>

          {/* BASIC INFO */}
          <section className="ctm-section">
            <label>Template Name</label>
            <input
              value={editForm.templateName}
              onChange={(e) =>
                setEditForm({ ...editForm, templateName: e.target.value })
              }
            />
          </section>

          <section className="ctm-section">
            <label>System</label>
            <input
              value={editForm.system}
              onChange={(e) =>
                setEditForm({ ...editForm, system: e.target.value })
              }
            />
          </section>

          <section className="ctm-section">
            <label>Disease</label>
            <input
              value={editForm.disease}
              onChange={(e) =>
                setEditForm({ ...editForm, disease: e.target.value })
              }
            />
          </section>

          {/* <section className="ctm-section">
            <label>Language</label>
            <select
              value={editForm.language}
              onChange={(e) =>
                setEditForm({ ...editForm, language: e.target.value })
              }
              style={{
                padding: "10px",
                borderRadius: "8px",
                border: "1px solid #ccc",
                fontSize: "14px",
                width: "100%",
              }}
            >
              <option value="">Select Language</option>

              {INDIAN_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </section> */}

          {/* TAGS */}
          {/* <section className="ctm-section">
            <label>Tags</label>
            <input
              value={(editForm.tags || []).join(", ")}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  tags: e.target.value.split(",").map((t) => t.trim()),
                })
              }
            />
          </section> */}

          {/* CLINICAL HISTORY */}
          <section className="ctm-section">
            <label>Chief Complaint</label>
            <textarea
              value={editForm.chiefComplaint}
              onChange={(e) =>
                setEditForm({ ...editForm, chiefComplaint: e.target.value })
              }
            />
          </section>

          <section className="ctm-section">
            <label>Investigations – Lab</label>
            <textarea
              placeholder="CBC, ESR, CRP, Blood Sugar, RFT, LFT etc."
              value={editForm.investigations?.lab || ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  investigations: {
                    ...(editForm.investigations || {}),
                    lab: e.target.value,
                  },
                })
              }
            />
          </section>

          <section className="ctm-section">
            <label>Investigations – Imaging</label>
            <textarea
              placeholder="X-ray, CT, MRI, ECG etc."
              value={editForm.investigations?.imaging || ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  investigations: {
                    ...(editForm.investigations || {}),
                    imaging: e.target.value,
                  },
                })
              }
            />
          </section>

          <section className="ctm-section">
            <label>Provisional Diagnosis</label>
            <input
              value={editForm.provisionalDiagnosis}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  provisionalDiagnosis: e.target.value,
                })
              }
            />
          </section>

          <section className="ctm-section">
            <label>Final Diagnosis</label>
            <input
              value={editForm.finalDiagnosis}
              onChange={(e) =>
                setEditForm({ ...editForm, finalDiagnosis: e.target.value })
              }
            />
          </section>

          {/* PRESCRIPTION */}
          <section className="ctm-section">
            <label>Prescription</label>

            {(editForm.medicines || []).map((m, index) => (
              <div key={index} className="ctm-medicine-row">
                {/*Generic Name */}
                <input
                  placeholder="Generic"
                  value={m.medicineName}
                  onChange={(e) =>
                    updateMedicine(index, "medicineName", e.target.value)
                  }
                />
                {/*Brand Name */}
                <input
                  placeholder="Brand"
                  value={m.brandName}
                  onChange={(e) =>
                    updateMedicine(index, "brandName", e.target.value)
                  }
                />

                {/* <select
                  value={m.form || ""}
                  onChange={(e) =>
                    updateMedicine(index, "form", e.target.value)
                  }
                >
                  <option value="">Select Form</option>
                  {FORMULATION_OPTIONS.map((f) => (
                    <option key={f.code} value={f.code}>
                      {f.label}
                    </option>
                  ))}
                </select> */}
                <select
                  className="input"
                  value={m.form}
                  onChange={(e) =>
                    updateMedicine(index, "form", e.target.value)
                  }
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
                  <option value="Topical Spray">SPRAY – Topical Spray</option>
                  <option value="Medicated Foam">FOAM – Medicated Foam</option>
                  <option value="Medicated Shampoo">
                    SHAMPOO – Medicated Shampoo
                  </option>

                  {/* 🔹 Ophthalmic / ENT */}
                  <option value="Eye Drops">EYE DROP – Eye Drops</option>
                  <option value="Ear Drops">EAR DROP – Ear Drops</option>
                  <option value="Nasal Drops">NASAL DROP – Nasal Drops</option>
                  <option value="Nasal Spray">NASAL SPRAY – Nasal Spray</option>

                  {/* 🔹 Rectal / Vaginal */}
                  <option value="Suppository">SUPP – Suppository</option>
                  <option value="Enema">ENEMA – Enema</option>
                  <option value="Vaginal Pessary">
                    PESSARY – Vaginal Pessary
                  </option>

                  {/* 🔹 Others */}
                  <option value="Implant">IMPLANT – Implant</option>
                </select>

                {/* <select
                  value={m.route || ""}
                  onChange={(e) =>
                    updateMedicine(index, "route", e.target.value)
                  }
                >
                  <option value="">Select Route</option>
                  {ROUTE_OPTIONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.label}
                    </option>
                  ))}
                </select> */}

                <select
                  className="input"
                  value={m.route}
                  onChange={(e) =>
                    updateMedicine(index, "route", e.target.value)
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
                  <option value="Ophthalmic">OCUL – Ophthalmic (eye)</option>
                  <option value="Otic">OTIC – Otic (ear)</option>

                  {/* 🔹 Rectal / Others */}
                  <option value="Rectal">RECT – Rectal</option>
                  <option value="Per Rectal">PR – Per rectal</option>
                  <option value="Vaginal">VAG – Vaginal</option>
                  <option value="Urethral">URETH – Urethral</option>

                  {/* 🔹 Advanced */}
                  <option value="Transdermal">TD – Transdermal</option>
                  <option value="Intrathecal">IT – Intrathecal</option>
                  <option value="Intra-articular">IA – Intra-articular</option>
                  <option value="Intraperitoneal">IP – Intraperitoneal</option>
                </select>

                <input
                  placeholder="Dose Strength"
                  value={m.dosage}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (!/^\d*\.?\d*$/.test(value)) return;
                    updateMedicine(index, "dosage", e.target.value);
                  }}
                />
                {/* <select
                  value={m.unit || ""}
                  onChange={(e) =>
                    updateMedicine(index, "unit", e.target.value)
                  }
                >
                  <option value="">Unit</option>
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u.code} value={u.code}>
                      {u.label}
                    </option>
                  ))}
                </select> */}

                <select
                  className="input"
                  value={m.unit || ""}
                  onChange={(e) =>
                    updateMedicine(index, "unit", e.target.value)
                  }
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
                  <option value="Milliequivalent">mEq – Milliequivalent</option>
                  <option value="Millimole">mmol – Millimole</option>

                  {/* 🔹 Percentage */}
                  <option value="Percentage">% – Percentage strength</option>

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

                <select
                  className="input"
                  value={m.frequency || ""}
                  onChange={(e) =>
                    updateMedicine(index, "frequency", e.target.value)
                  }
                >
                  <option value="">Select Frequency</option>

                  {FREQUENCY_OPTIONS.map((f) => (
                    <option key={f.code} value={f.en}>
                      {f.code} – {f.en}
                    </option>
                  ))}
                </select>
                <select
                  className="input"
                  value={m.timings || ""}
                  onChange={(e) =>
                    updateMedicine(index, "timings", e.target.value)
                  }
                >
                  <option value="">Select Timing</option>

                  {TIMING_OPTIONS.map((t) => (
                    <option key={t.code} value={t.en}>
                      {t.code} – {t.en}
                    </option>
                  ))}
                </select>

                <select
                  value={
                    DURATION_OPTIONS.find((d) =>
                      d.label.toLowerCase().includes(m.duration.toLowerCase()),
                    )?.code || ""
                  }
                  onChange={(e) =>
                    updateMedicine(index, "duration", e.target.value)
                  }
                >
                  <option value="">Select Duration</option>
                  {DURATION_OPTIONS.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.label}
                    </option>
                  ))}
                </select>

                <input
                  placeholder="Instructions"
                  value={m.instructions}
                  onChange={(e) =>
                    updateMedicine(index, "instructions", e.target.value)
                  }
                />

                <button
                  className="ctm-remove"
                  onClick={() => removeMedicine(index)}
                >
                  ✖
                </button>
              </div>
            ))}

            <button className="ctm-add" onClick={addMedicine}>
              + Add Medicine
            </button>
          </section>

          {/* LIFESTYLE ADVICE */}
          <section className="ctm-section">
            <label>Lifestyle Advice</label>
            <textarea
              value={editForm.lifestyleAdvice?.text || ""}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  lifestyleAdvice: {
                    ...(editForm.lifestyleAdvice || {}),
                    text: e.target.value,
                  },
                })
              }
            />
          </section>

          <section className="ctm-section">
            <label>Procedures</label>
            <textarea
              value={editForm.procedures}
              onChange={(e) =>
                setEditForm({ ...editForm, procedures: e.target.value })
              }
            />
          </section>

          <section className="ctm-section">
            <label>Referrals</label>
            <textarea
              value={editForm.referrals}
              onChange={(e) =>
                setEditForm({ ...editForm, referrals: e.target.value })
              }
            />
          </section>

          <div className="ctm-footer">
            <button className="ctm-save" onClick={onSave}>
              Save Template
            </button>
            <button className="ctm-cancel" onClick={onClose}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreateTemplateModal;

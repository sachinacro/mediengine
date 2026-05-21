import React from "react";

const CreateSuggestedTemplateModal = ({
  isOpen,
  onClose,
  editForm,
  setEditForm,
  addMedicine,
  updateMedicine,
  removeMedicine,
  onSave,
}) => {
  if (!isOpen) return null;

  const addLifestyleImage = (file) => {
    setEditForm({
      ...editForm,
      lifestyleImages: [...(editForm.lifestyleImages || []), file],
    });
  };

  const removeLifestyleImage = (index) => {
    const updated = [...editForm.lifestyleImages];
    updated.splice(index, 1);
    setEditForm({ ...editForm, lifestyleImages: updated });
  };

  const addLifestylePdf = (file) => {
    setEditForm({
      ...editForm,
      lifestylePdfs: [...(editForm.lifestylePdfs || []), file],
    });
  };

  const removeLifestylePdf = (index) => {
    const updated = [...editForm.lifestylePdfs];
    updated.splice(index, 1);
    setEditForm({ ...editForm, lifestylePdfs: updated });
  };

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

  const Frequency_OPTIONS = [
    { code: "OD", meaning: "Once daily", interpretation: "1 time per day" },
    { code: "BD", meaning: "Twice daily", interpretation: "Every 12 hours" },
    { code: "TDS", meaning: "Thrice daily", interpretation: "Every 8 hours" },
    {
      code: "QID",
      meaning: "Four times daily",
      interpretation: "Every 6 hours",
    },

    { code: "HS", meaning: "At bedtime", interpretation: "Night dose only" },
    {
      code: "QHS",
      meaning: "Every night at bedtime",
      interpretation: "Night dose daily",
    },
    { code: "QAM", meaning: "Every morning", interpretation: "Morning dose" },
    { code: "QPM", meaning: "Every evening", interpretation: "Evening dose" },

    { code: "SOS", meaning: "As needed", interpretation: "Only if required" },
    { code: "PRN", meaning: "When necessary", interpretation: "Same as SOS" },
    {
      code: "STAT",
      meaning: "Immediately",
      interpretation: "Single urgent dose",
    },

    {
      code: "QOD",
      meaning: "Alternate day",
      interpretation: "Every other day",
    },
    {
      code: "ALT DAY",
      meaning: "Alternate day",
      interpretation: "Every other day",
    },

    {
      code: "Q4H",
      meaning: "Every 4 hours",
      interpretation: "6 doses per day",
    },
    {
      code: "Q6H",
      meaning: "Every 6 hours",
      interpretation: "4 doses per day",
    },
    {
      code: "Q8H",
      meaning: "Every 8 hours",
      interpretation: "3 doses per day",
    },
    { code: "Q12H", meaning: "Every 12 hours", interpretation: "Twice daily" },
    { code: "Q24H", meaning: "Every 24 hours", interpretation: "Once daily" },

    { code: "OW", meaning: "Once weekly", interpretation: "1 dose per week" },
    {
      code: "BIW",
      meaning: "Twice weekly",
      interpretation: "2 doses per week",
    },
    {
      code: "TIW",
      meaning: "Thrice weekly",
      interpretation: "3 doses per week",
    },

    { code: "QM", meaning: "Once monthly", interpretation: "Monthly dose" },
    {
      code: "Q3M",
      meaning: "Every 3 months",
      interpretation: "Quarterly dose",
    },
    { code: "Q6M", meaning: "Every 6 months", interpretation: "Twice yearly" },
    { code: "ANNUAL", meaning: "Once yearly", interpretation: "Yearly dose" },
  ];

  const TIMING_OPTIONS = [
    { code: "BBF", label: "BBF – Before breakfast" },
    { code: "ABF", label: "ABF – After breakfast" },

    { code: "BL", label: "BL – Before lunch" },
    { code: "AL", label: "AL – After lunch" },

    { code: "BD", label: "BD – Before dinner" },
    { code: "AD", label: "AD – After dinner" },

    { code: "AC", label: "AC – Before meals" },
    { code: "PC", label: "PC – After meals" },

    { code: "HS", label: "HS – At bedtime" },
    { code: "QAM", label: "QAM – In the morning" },
    { code: "QPM", label: "QPM – In the evening" },
    { code: "QN", label: "QN – At night" },

    { code: "EMPTY", label: "EMPTY – On empty stomach" },
    { code: "WITH", label: "WITH – With food" },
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
  align-items: center;   /* ✅ CENTER */
  padding: 24px;        /* ✅ SAFE SPACE */
  z-index: 3000;
}

.ctm-modal {
  background: #fff;
  width: 100%;
  max-width: 600px;    /* ✅ DESKTOP FRIENDLY */
  max-height: 90vh;     /* ✅ NO OVERFLOW */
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

/* Inputs & selects */
.ctm-fields input,
.ctm-fields select {
  height: 40px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #d0d7de;
  width: 100%;
  box-sizing: border-box;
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
  padding: 12px;
  border-radius: 12px;
  background: #fafafa;
  margin-bottom: 16px;
}
@media (max-width: 1200px)
.ctm-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 10px;
}


.ctm-row input,
.ctm-row select {
  height: 42px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #d0d7de;
  width: 100%;
  box-sizing: border-box;
  font-size: 14px;
}

.ctm-fields {
  display: grid;
 
  gap: 10px;
  align-items: center;
}

.ctm-actions {
  display: flex;
  justify-content: flex-end;
}

.ctm-row input,
.ctm-row select {
  height: 42px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 1px solid #d0d7de;
  width: 100%;
  box-sizing: border-box;
  font-size: 14px;
}

/* Instructions can span full width if needed */
.ctm-row:has(input[placeholder="Instructions"]) {
  grid-template-columns: 1fr;
}


.ctm-medicine-row input,
.ctm-medicine-row select {
  height: 40px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid #d0d7de;
  width: 100%;
  box-sizing: border-box;
  font-size: 14px;
}


.ctm-remove {
  background: #dc3545;
  color: #fff;
  border: none;
  padding: 8px 16px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
}

.ctm-remove:hover {
  background: #c82333;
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

select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  font-size: 14px;
}



@media (max-width: 1200px) {
  .ctm-row {
    grid-template-columns: 1fr;
  }
}


`}
      </style>

      <div className="ctm-overlay">
        <div className="ctm-modal">
          <div className="ctm-header">
            <h2>Create Doctor Reward Prescription</h2>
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
            >
              <option value="">Select language</option>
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
            <label>Investigations (Lab)</label>
            <textarea
              value={editForm.investigations.lab}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  investigations: {
                    ...prev.investigations,
                    lab: e.target.value,
                  },
                }))
              }
            />
          </section>

          <section className="ctm-section">
            <label>Investigations (Imaging)</label>
            <textarea
              value={editForm.investigations.imaging}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  investigations: {
                    ...prev.investigations,
                    imaging: e.target.value,
                  },
                }))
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

            {/* {(editForm.medicines || []).map((m, index) => (
              <div key={index} className="ctm-medicine-row">
                <input
                  placeholder="Brand"
                  value={m.brandName}
                  onChange={(e) =>
                    updateMedicine(index, "brandName", e.target.value)
                  }
                />
                <input
                  placeholder="Generic"
                  value={m.medicineName}
                  onChange={(e) =>
                    updateMedicine(index, "medicineName", e.target.value)
                  }
                />
                <select
                  className="input"
                  value={m.route || ""}
                  onChange={(e) =>
                    updateMedicine(index, "route", e.target.value)
                  }
                >
                  <option value="">Select Route</option>

                  {ROUTE_OPTIONS.map((r) => (
                    <option key={r.code} value={r.code}>
                      {r.code}
                      {r.meaning ? ` – ${r.meaning}` : ""}
                    </option>
                  ))}
                </select>

                <input
                  placeholder="Dose"
                  value={m.dosage}
                  onChange={(e) =>
                    updateMedicine(index, "dosage", e.target.value)
                  }
                />
                <input
                  placeholder="Instructions"
                  value={m.instructions}
                  onChange={(e) =>
                    updateMedicine(index, "instructions", e.target.value)
                  }
                />
                <select
                  className="input"
                  value={m.duration || ""}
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

                <select
                  className="input"
                  value={m.frequency || ""}
                  onChange={(e) =>
                    updateMedicine(index, "frequency", e.target.value)
                  }
                >
                  <option value="">Select Frequency</option>

                  {Frequency_OPTIONS.map((f) => (
                    <option key={f.code} value={f.code}>
                      {f.code} – {f.meaning}
                    </option>
                  ))}
                </select>

                <select
                  className="input"
                  value={m.form || ""}
                  onChange={(e) =>
                    updateMedicine(index, "form", e.target.value)
                  }
                >
                  <option value="">Select Formulation</option>

                  {FORMULATION_OPTIONS.map((f) => (
                    <option key={f.code} value={f.code}>
                      {f.code} – {f.meaning}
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
                    <option key={t.code} value={t.code}>
                      {t.label}
                    </option>
                  ))}
                </select>

                <button
                  className="ctm-remove"
                  onClick={() => removeMedicine(index)}
                >
                  ✖
                </button>
              </div>
            ))} */}

            {(editForm.medicines || []).map((m, index) => (
              <div key={index} className="ctm-medicine-row">
                {/* Row 1 */}
                <div className="ctm-row">
                  <input
                    placeholder="Brand"
                    value={m.brandName}
                    onChange={(e) =>
                      updateMedicine(index, "brandName", e.target.value)
                    }
                  />

                  <input
                    placeholder="Generic"
                    value={m.medicineName}
                    onChange={(e) =>
                      updateMedicine(index, "medicineName", e.target.value)
                    }
                  />
                </div>

                {/* Row 2 */}
                <div className="ctm-row">
                  {/* <select
                    value={m.route || ""}
                    onChange={(e) =>
                      updateMedicine(index, "route", e.target.value)
                    }
                  >
                    <option value="">Select Route</option>
                    {ROUTE_OPTIONS.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.code}
                        {r.meaning ? ` – ${r.meaning}` : ""}
                      </option>
                    ))}
                  </select> */}
                  <select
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
                  </select>

                  <input
                    placeholder="Dose"
                    value={m.dosage}
                    onChange={(e) =>
                      updateMedicine(index, "dosage", e.target.value)
                    }
                  />
                  {/* ✅ UNIT */}
                  <select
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
                  </select>
                </div>

                {/* Row 3 */}
                <div className="ctm-row">
                  <select
                    value={m.frequency || ""}
                    onChange={(e) =>
                      updateMedicine(index, "frequency", e.target.value)
                    }
                  >
                    <option value="">Select Frequency</option>
                    {Frequency_OPTIONS.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.code} – {f.meaning}
                      </option>
                    ))}
                  </select>

                  <select
                    value={m.timings || ""}
                    onChange={(e) =>
                      updateMedicine(index, "timings", e.target.value)
                    }
                  >
                    <option value="">Select Timing</option>
                    {TIMING_OPTIONS.map((t) => (
                      <option key={t.code} value={t.code}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Row 4 */}
                <div className="ctm-row">
                  <select
                    value={m.form || ""}
                    onChange={(e) =>
                      updateMedicine(index, "form", e.target.value)
                    }
                  >
                    <option value="">Select Formulation</option>
                    {FORMULATION_OPTIONS.map((f) => (
                      <option key={f.code} value={f.code}>
                        {f.code} – {f.meaning}
                      </option>
                    ))}
                  </select>

                  <select
                    value={m.duration || ""}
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
                </div>

                {/* Row 5 */}
                <div className="ctm-row">
                  <input
                    placeholder="Instructions"
                    value={m.instructions}
                    onChange={(e) =>
                      updateMedicine(index, "instructions", e.target.value)
                    }
                  />
                </div>

                {/* Actions */}
                <div className="ctm-actions">
                  <button
                    className="ctm-remove"
                    onClick={() => removeMedicine(index)}
                  >
                    ✖ Remove
                  </button>
                </div>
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

          {/* LIFESTYLE IMAGES */}
          {/* <section className="ctm-section">
            <label>Lifestyle Images</label>
            <input type="file" accept="image/*"
              onChange={(e) => addLifestyleImage(e.target.files[0])} />
            {(editForm.lifestyleImages || []).map((img, i) => (
              <div key={i} className="ctm-medicine-row">
                <span>{img.name}</span>
                <button style={{backgroundColor:"#DC3545",color:"white", width:"30px",height:"30px",outline:"none",borderRadius:"50%",border:"none"}} onClick={() => removeLifestyleImage(i)}>✖</button>
              </div>
            ))}
          </section> */}

          {/* LIFESTYLE PDF */}
          {/* <section className="ctm-section">
            <label>Lifestyle PDFs</label>
            <input type="file" accept="application/pdf"
              onChange={(e) => addLifestylePdf(e.target.files[0])} />
            {(editForm.lifestylePdfs || []).map((pdf, i) => (
              <div key={i} className="ctm-medicine-row">
                <span>{pdf.name}</span>
                <button style={{backgroundColor:"#DC3545",color:"white", width:"30px",height:"30px",outline:"none",borderRadius:"50%",border:"none"}} onClick={() => removeLifestylePdf(i)}>✖</button>
              </div>
            ))}
          </section> */}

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
              Send Template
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

export default CreateSuggestedTemplateModal;

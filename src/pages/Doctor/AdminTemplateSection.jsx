// src/components/Doctor/AdminTemplateSection.jsx
import React, { useMemo } from "react";

const AdminTemplateSection = ({
  emrMedicines = [], // ✅ SAFE DEFAULT
  templates = {},
  loading = false,
  selectedTemplates = [],
  onToggleTemplate = () => {},
  onAutofillTemplate = () => {},
  setSelectedLanguage,
}) => {
  // normalize data
  const templateArray = templates?.data || templates || [];

  // dropdown values (ids only)

  console.log("emrMedicines", emrMedicines);
  const isSameMedicine = (a, b) => {
    return (
      a.medicineName?.toLowerCase().trim() ===
      b.medicineName?.toLowerCase().trim()
      // &&a.brandName?.toLowerCase().trim() === b.brandName?.toLowerCase().trim() &&
      // a.route === b.route &&
      // a.form === b.form &&
      // Number(a.doseStrength) === Number(b.doseStrength) &&
      // a.unit === b.unit
    );
  };

  const normalizeLanguage = (lang = "") => lang.toLowerCase().trim();

  const getTemplateByLanguage = (template, language) => {
    if (!template?.templates?.length) return null;

    const normalized = normalizeLanguage(language);

    return (
      template.templates.find(
        (t) => normalizeLanguage(t.language) === normalized,
      ) ||
      template.templates.find((t) =>
        normalizeLanguage(t.language).startsWith(normalized),
      ) ||
      template.templates[0] // fallback
    );
  };
  const handleSelect = (e) => {
    const selectedId = e.target.value;
    if (!selectedId) return;

    const selectedTemplate = templateArray.find((t) => t._id === selectedId);
    if (!selectedTemplate) return;

    const alreadySelected = selectedTemplates.some((t) => t._id === selectedId);

    let updatedTemplates;

    if (alreadySelected) {
      // REMOVE TEMPLATE
      updatedTemplates = selectedTemplates.filter((t) => t._id !== selectedId);

      onToggleTemplate(updatedTemplates);

      onAutofillTemplate({
        template: selectedTemplate,
        action: "remove",
      });

      return;
    }

    // ================= ADD TEMPLATE =================

    const selectedLanguage = "English";

    const languageTemplate = getTemplateByLanguage(
      selectedTemplate,
      selectedLanguage,
    );

    const templateMedicines = languageTemplate?.treatmentPlan?.medicines || [];

    // 🔹 existing EMR medicines (parent se aani chahiye)
    // assume prop: emrMedicines
    const existingMedicines = emrMedicines;

    // 🔹 filter unique medicines
    const uniqueMedicines = templateMedicines.filter(
      (newMed) =>
        !existingMedicines.some((emrMed) => isSameMedicine(emrMed, newMed)),
    );

    // updatedTemplates = [...selectedTemplates, selectedTemplate];

    updatedTemplates = [
      ...selectedTemplates,
      {
        ...selectedTemplate,
        selectedLanguage: "English",
        templates: selectedTemplate.templates, // 👈 DO NOT MODIFY
      },
    ];

    onToggleTemplate(updatedTemplates);

    onAutofillTemplate({
      template: {
        ...selectedTemplate,
        language: selectedLanguage, // ✅ ADD THIS
        templates: [
          {
            ...languageTemplate,
            treatmentPlan: {
              ...languageTemplate.treatmentPlan,
              medicines: uniqueMedicines, // ✅ language-specific medicines
            },
          },
        ],
      },
      action: "add",
    });
  };

  const handleLanguageChange = (templateId, language) => {
    const updated = selectedTemplates.map((t) => {
      if (t._id !== templateId) return t;

      return {
        ...t,
        selectedLanguage: language, // 👈 ONLY flag change
      };
    });

    onToggleTemplate(updated);

    const changed = updated.find((t) => t._id === templateId);

    const activeTemplate = getTemplateByLanguage(changed, language);

    onAutofillTemplate({
      template: {
        ...changed,
        templates: [activeTemplate], // 👈 only for fill
      },
      action: "update-language",
    });
  };

  return (
    <div className="card">
      <h2 className="section-title">6. Admin Prescription Templates</h2>

      {/* ================= Dropdown ================= */}
      <div className="search-box">
        <label className="label">Select Template</label>
        <select className="input" onChange={handleSelect} value="">
          <option value="">-- Select Template --</option>
          {templateArray.map((template) => (
            <option key={template._id} value={template._id}>
              {template.templateName || template.disease || "Unnamed"}
            </option>
          ))}
        </select>
      </div>

      {/* ================= Loading / Empty ================= */}
      {loading && <p className="loading">Loading templates...</p>}
      {!loading && templateArray.length === 0 && (
        <p className="empty-text">No templates available</p>
      )}

      {/* ================= Selected Template List ================= */}
      <div className="template-list">
        {selectedTemplates.map((template) => {
          const activeTemplate = getTemplateByLanguage(
            template,
            template.selectedLanguage || "English",
          );

          const medicineCount =
            activeTemplate?.treatmentPlan?.medicines?.length || 0;

          return (
            // <div
            //   key={template._id}
            //   className="template-item selected"
            //   onClick={() => {
            //     const updated = selectedTemplates.filter(
            //       (t) => t._id !== template._id,
            //     );

            //     onToggleTemplate(updated);

            //     onAutofillTemplate({
            //       template,
            //       action: "remove",
            //     });
            //   }}
            // >
            <div key={template._id} className="template-item selected">
              {/* ❌ Cross Button */}
              <button
                type="button"
                className="template-remove-btn"
                onClick={(e) => {
                  e.stopPropagation(); // prevent card click
                  const updated = selectedTemplates.filter(
                    (t) => t._id !== template._id,
                  );

                  onToggleTemplate(updated);
                  onAutofillTemplate({
                    template,
                    action: "remove",
                  });
                }}
              >
                ✕
              </button>
              <div className="template-info">
                <h4>
                  {template.templateName || template.disease || "Unnamed"}
                </h4>
                <p className="meta">{medicineCount} medicines included</p>

                {/* 🌐 Language Selector */}
                <select
                  value={template.selectedLanguage || "English"}
                  onChange={(e) => {
                    const lang = e.target.value;
                    setSelectedLanguage(lang);
                    handleLanguageChange(template._id, e.target.value);
                  }}
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="gu">Gujarati</option>
                  <option value="mr">Marathi</option>
                  <option value="ta">Tamil</option>
                </select>
              </div>
              <div className="template-action">
                <span className="badge selected-badge">Selected</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= Selected Summary ================= */}
      {selectedTemplates.length > 0 && (
        <div className="selected-summary">
          <strong>Selected Templates:</strong>{" "}
          {selectedTemplates
            .map((t) => t.templateName || t.disease || "Unnamed")
            .join(", ")}
        </div>
      )}

      {/* ================= Styles (SAME LOOK) ================= */}
      <style jsx>{`
        .language-select {
          margin-top: 6px;
          padding: 6px 10px;
          border-radius: 8px;
          border: 1px solid #cbd5e1;
          font-size: 0.85rem;
          background: white;
          cursor: pointer;
        }

        .template-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-top: 20px;
        }
        .template-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 20px;
          border-radius: 14px;
          border: 1.5px solid #e2eef5;
          cursor: pointer;
          background: #f9fcff;
          transition: all 0.25s ease;
        }
        .template-item:hover {
          border-color: #1d9ad6;
          transform: translateY(-2px);
        }
        .template-item.selected {
          background: #e6f4ff;
          border-color: #1d9ad6;
        }
        .badge {
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
          background: #e0f2fe;
          color: #025b84;
        }
        .selected-badge {
          background: #1d9ad6 !important;

          color: white !important;
          padding: 5px;
        }
        .selected-summary {
          margin-top: 20px;
          padding: 14px;
          background: #f0f8ff;
          border-radius: 12px;
          color: #025b84;
        }
        .loading,
        .empty-text {
          text-align: center;
          color: #6b7280;
          font-style: italic;
        }
        .template-item {
          position: relative;
        }

        .template-remove-btn {
          position: absolute;
          top: 6px;
          right: 6px;
          border: none;
          background: transparent;
          font-size: 16px;
          cursor: pointer;
          color: #999;
        }

        .template-remove-btn:hover {
          color: #e53935;
        }
      `}</style>
    </div>
  );
};

export default AdminTemplateSection;

// TemplateSelection.jsx (100% Working with API + clinicId)
import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllTemplates } from "../../redux/Slices/doctorPrescriptionSlice";

const TemplateSelection = ({
  selectedTemplates,
  setSelectedTemplates,
  prescriptionMedicines,
  setPrescriptionMedicines,
  diagnosis,
  setDiagnosis,
  templateSearch,
  setTemplateSearch,
  writtenPrescription,
  setWrittenPrescription,
}) => {
  const dispatch = useDispatch();

  // Get clinicId
  const clinicId =
    useSelector((state) => state.clinic?.currentClinic?._id) ||
    localStorage.getItem("clinicId");

  const { allTemplates, loading, error } = useSelector(
    (state) => state.doctorPrescription
  );

  // Fetch templates on mount
  useEffect(() => {
    if (clinicId) {
      dispatch(fetchAllTemplates(clinicId));
    }
  }, [dispatch, clinicId]);

  // Filter templates
  const filteredTemplates = allTemplates.filter((template) =>
    template.disease?.toLowerCase().includes(templateSearch.toLowerCase())
  );

  // Toggle template selection
  const toggleTemplateSelection = (template) => {
    const isSelected = selectedTemplates.some((t) => t._id === template._id);

    if (isSelected) {
      // Remove template
      setSelectedTemplates(selectedTemplates.filter((t) => t._id !== template._id));
      setPrescriptionMedicines(
        prescriptionMedicines.filter((m) => m.templateId !== template._id)
      );

      // Update diagnosis
      const updatedDiseases = selectedTemplates
        .filter((t) => t._id !== template._id)
        .map((t) => t.disease);
      setDiagnosis({
        ...diagnosis,
        final: updatedDiseases.length > 0 ? updatedDiseases.join(", ") : "",
      });
    } else {
      // Add template
      setSelectedTemplates([...selectedTemplates, template]);

      const newMeds = (template.medicines || []).map((m, i) => ({
        ...m,
        serial: prescriptionMedicines.length + i + 1,
        templateId: template._id,
      }));
      setPrescriptionMedicines([...prescriptionMedicines, ...newMeds]);

      // Update diagnosis
      const currentDiseases = selectedTemplates.map((t) => t.disease);
      const newDiseaseList = [...currentDiseases, template.disease];
      setDiagnosis({
        ...diagnosis,
        final: newDiseaseList.join(", "),
      });
    }
  };

  return (
    <>
      <style jsx>{`
        .card {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 32px 28px;
          transition: all 0.35s ease;
          max-width: 800px;
          margin: 0 auto 20px;
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          height: 4px;
          width: 100%;
          background: linear-gradient(90deg, #1d9ad6, #44c2f5);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s ease;
        }

        .card:hover::before {
          transform: scaleX(1);
        }

        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 14px 26px rgba(0, 0, 0, 0.15);
        }

        .section-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: #025b84;
          border-bottom: 2px solid #e6f2f7;
          padding-bottom: 6px;
          margin-bottom: 20px;
        }

        .sub-section-title {
          font-size: 1.2rem;
          font-weight: 600;
          color: #186476;
          margin-top: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .label {
          display: block;
          font-size: 1rem;
          font-weight: 600;
          color: #186476;
          margin-bottom: 8px;
        }

        .input {
          width: 100%;
          padding: 12px;
          border: 1px solid #3fa3b9;
          border-radius: 8px;
          font-size: 1rem;
          color: #186476;
          background-color: #f8fafc;
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s;
          box-sizing: border-box;
        }

        .input:focus {
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29, 154, 214, 0.2);
        }

        .textarea {
          width: 100%;
          padding: 12px;
          border: 1px solid #3fa3b9;
          border-radius: 8px;
          font-size: 1rem;
          color: #186476;
          background-color: #f8fafc;
          outline: none;
          transition: border-color 0.3s, box-shadow 0.3s;
          box-sizing: border-box;
          min-height: 120px;
          resize: vertical;
        }

        .textarea:focus {
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29, 154, 214, 0.2);
        }

        .search-results {
          background: white;
          border: 1px solid #3fa3b9;
          border-radius: 8px;
          max-height: 200px;
          overflow-y: auto;
          margin-bottom: 20px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        .search-result-item {
          padding: 14px 16px;
          cursor: pointer;
          transition: background 0.3s;
          border-bottom: 1px solid #f0f0f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .search-result-item:hover {
          background: #f0f8ff;
        }

        .search-result-item:last-child {
          border-bottom: none;
        }

        .selected-badge {
          background: #186476;
          color: white;
          font-size: 0.8rem;
          padding: 4px 8px;
          border-radius: 12px;
        }

        .loading {
          text-align: center;
          color: #186476;
          font-style: italic;
        }

        @media (max-width: 768px) {
          .card {
            padding: 24px 16px;
          }
          .search-result-item {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="card">
        <h2 className="section-title">6. Prescription Creation</h2>

        {loading && <p className="loading">Loading templates...</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        <div>
          <label className="label">Search Disease Templates</label>
          <input
            type="text"
            className="input"
            placeholder="e.g., Hypertension, Diabetes..."
            value={templateSearch}
            onChange={(e) => setTemplateSearch(e.target.value)}
          />

          {templateSearch && filteredTemplates.length > 0 && (
            <div className="search-results">
              {filteredTemplates.map((template) => {
                const isSelected = selectedTemplates.some((t) => t._id === template._id);
                return (
                  <div
                    key={template._id}
                    className="search-result-item"
                    onClick={() => toggleTemplateSelection(template)}
                  >
                    <span>
                      <strong>{template.disease}</strong>
                      {template.medicines?.length > 0 && (
                        <span style={{ color: "#666", fontSize: "0.9rem" }}>
                          {" "}
                          ({template.medicines.length} medicines)
                        </span>
                      )}
                    </span>
                    {isSelected && <span className="selected-badge">Selected</span>}
                  </div>
                );
              })}
            </div>
          )}

          {templateSearch && filteredTemplates.length === 0 && (
            <p style={{ color: "#888", fontStyle: "italic" }}>
              No templates found for "{templateSearch}"
            </p>
          )}
        </div>

        <div style={{ marginTop: "30px" }}>
          <h3 className="sub-section-title">Written Prescription (Optional)</h3>
          <textarea
            className="textarea"
            value={writtenPrescription}
            onChange={(e) => setWrittenPrescription(e.target.value)}
            placeholder="Enter free-text prescription if not using templates..."
          />
        </div>

        {selectedTemplates.length > 0 && (
          <div style={{ marginTop: "20px", padding: "12px", background: "#f0f8ff", borderRadius: "8px" }}>
            <strong>Selected Templates:</strong>{" "}
            {selectedTemplates.map((t) => t.disease).join(", ")}
          </div>
        )}
      </div>
    </>
  );
};

export default TemplateSelection;
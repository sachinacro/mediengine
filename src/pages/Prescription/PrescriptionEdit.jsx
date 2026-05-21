// src/components/prescription/PrescriptionEditSection.jsx
import React from "react";

const PrescriptionEdit = ({
  prescriptionMedicines,
  updateMedicine,
  removeMedicine,
  addMedicine,
}) => {
  // Helper: Parse M-A-E-N input safely
  const handleTimingsChange = (index, value) => {
    // Allow only numbers and single dashes, limit to 4 parts
    const clean = value.replace(/[^0-9-]/g, "");
    const parts = clean.split("-").slice(0, 4);
    while (parts.length < 4) parts.push("0");

    const [morning, afternoon, evening, night] = parts.map((v) => parseInt(v) || 0);

    updateMedicine(index, "morning", morning);
    updateMedicine(index, "afternoon", afternoon);
    updateMedicine(index, "evening", evening);
    updateMedicine(index, "night", night);
  };

  return (
    <>
      <div className="card">
        <h2 className="section-title">7. Edit Prescription</h2>

        {prescriptionMedicines.length > 0 ? (
          <div className="table-container">
            <table className="prescription-table">
              <thead>
                <tr>
                  <th>Serial</th>
                  <th>Brand Name</th>
                  <th>Generic Name</th>
                  <th>Route</th>
                  <th>Dose</th>
                  <th>Timings (M-A-E-N)</th>
                  <th>Duration</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {prescriptionMedicines.map((med, index) => (
                  <tr key={index}>
                    <td className="serial">{med.serial}</td>

                    <td>
                      <input
                        type="text"
                        value={med.brandName}
                        onChange={(e) =>
                          updateMedicine(index, "brandName", e.target.value)
                        }
                        placeholder="Paracetamol"
                        required
                      />
                    </td>

                    <td>
                      <input
                        type="text"
                        value={med.genericName}
                        onChange={(e) =>
                          updateMedicine(index, "genericName", e.target.value)
                        }
                        placeholder="Acetaminophen"
                        required
                      />
                    </td>

                    <td>
                      <select
                        value={med.route}
                        onChange={(e) =>
                          updateMedicine(index, "route", e.target.value)
                        }
                        required
                      >
                        <option value="">Select</option>
                        <option value="Oral">Oral</option>
                        <option value="Subcutaneous">Subcutaneous</option>
                        <option value="Intravenous">Intravenous</option>
                        <option value="Topical">Topical</option>
                        <option value="Inhalation">Inhalation</option>
                        <option value="Sublingual">Sublingual</option>
                      </select>
                    </td>

                    <td>
                      <input
                        type="text"
                        value={med.dose}
                        onChange={(e) =>
                          updateMedicine(index, "dose", e.target.value)
                        }
                        placeholder="500mg"
                        required
                      />
                    </td>

                    <td>
                      <input
                        type="text"
                        value={`${med.morning || 0}-${med.afternoon || 0}-${
                          med.evening || 0
                        }-${med.night || 0}`}
                        onChange={(e) =>
                          handleTimingsChange(index, e.target.value)
                        }
                        placeholder="1-0-1-0"
                        maxLength="7"
                        style={{ fontFamily: "monospace" }}
                      />
                    </td>

                    <td>
                      <input
                        type="text"
                        value={med.duration}
                        onChange={(e) =>
                          updateMedicine(index, "duration", e.target.value)
                        }
                        placeholder="5 days"
                        required
                      />
                    </td>

                    <td>
                      <input
                        type="text"
                        value={med.notes}
                        onChange={(e) =>
                          updateMedicine(index, "notes", e.target.value)
                        }
                        placeholder="After food"
                      />
                    </td>

                    <td>
                      <button
                        className="remove-btn"
                        onClick={() => removeMedicine(index)}
                        aria-label="Remove medicine"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-meds">
            No medicines added yet. Click below to start prescribing.
          </div>
        )}

        <button className="add-medicine-btn" onClick={addMedicine}>
          + Add Medicine
        </button>
      </div>

      <style jsx>{`
        .card {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 36px 32px;
          transition: all 0.35s ease;
          max-width: 100%;
          margin: 0 auto 24px;
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          height: 5px;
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
          transform: translateY(-10px);
          box-shadow: 0 16px 32px rgba(0, 0, 0, 0.16);
        }

        .section-title {
          font-size: 1.9rem;
          font-weight: 700;
          color: #025b84;
          border-bottom: 3px solid #e6f2f7;
          padding-bottom: 8px;
          margin-bottom: 28px;
          position: relative;
        }

        .section-title::after {
          content: "";
          position: absolute;
          bottom: -3px;
          left: 0;
          width: 80px;
          height: 3px;
          background: #1d9ad6;
        }

        .table-container {
          overflow-x: auto;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          margin-bottom: 24px;
          background: #fff;
        }

        .prescription-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.95rem;
          min-width: 900px;
        }

        .prescription-table th,
        .prescription-table td {
          padding: 14px 10px;
          text-align: left;
          border-bottom: 1px solid #e6f2f7;
          vertical-align: middle;
        }

        .prescription-table th {
          background: linear-gradient(135deg, #186476, #0f4a5c);
          color: white;
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.82rem;
          letter-spacing: 0.5px;
        }

        .prescription-table input,
        .prescription-table select {
          width: 100%;
          padding: 10px 12px;
          border: 1.5px solid #3fa3b9;
          border-radius: 10px;
          font-size: 0.9rem;
          background: #f8fafc;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .prescription-table input:focus,
        .prescription-table select:focus {
          outline: none;
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29, 154, 214, 0.2);
          background: #fff;
        }

        .serial {
          font-weight: 600;
          color: #186476;
          text-align: center;
        }

        .remove-btn {
          background: #dc3545;
          color: white;
          border: none;
          padding: 8px 14px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 600;
          transition: all 0.2s;
          width: 100%;
        }

        .remove-btn:hover {
          background: #c82333;
          transform: scale(1.05);
        }

        .no-meds {
          text-align: center;
          color: #94a3b8;
          font-style: italic;
          padding: 32px;
          background: #f8fafc;
          border-radius: 12px;
          border: 1px dashed #3fa3b9;
          margin-bottom: 20px;
        }

        .add-medicine-btn {
          background: #186476;
          color: white;
          border: none;
          padding: 16px 32px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          font-size: 1.05rem;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 auto;
          box-shadow: 0 4px 12px rgba(24, 100, 118, 0.2);
        }

        .add-medicine-btn:hover {
          background: #3fa3b9;
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(24, 100, 118, 0.3);
        }

        @media (max-width: 992px) {
          .prescription-table {
            min-width: 800px;
          }
        }

        @media (max-width: 768px) {
          .card {
            padding: 28px 20px;
          }
          .prescription-table th,
          .prescription-table td {
            padding: 10px 8px;
            font-size: 0.85rem;
          }
          .prescription-table input,
          .prescription-table select {
            padding: 8px;
            font-size: 0.8rem;
          }
        }

        @media (max-width: 480px) {
          .card {
            padding: 24px 16px;
          }
          .add-medicine-btn {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </>
  );
};

export default PrescriptionEdit;
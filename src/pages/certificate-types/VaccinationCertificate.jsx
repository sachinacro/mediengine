import React from "react";

const VaccinationCertificate = ({ details, updateDetail }) => {
  const vaccines = details.vaccines || [];

  const updateVaccine = (index, key, value) => {
    const updated = [...vaccines];
    updated[index] = { ...updated[index], [key]: value };
    updateDetail("vaccines", updated);
  };

  const addVaccine = () => {
    updateDetail("vaccines", [
      ...vaccines,
      {
        vaccineName: "",
        adminDate: "",
        batchNo: "",
        route: "",
        nextDue: "",
      },
    ]);
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #dbeeff",
    borderRadius: "14px",
    padding: "20px",
    marginBottom: "20px",
  };

  const rowStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "16px",
    marginBottom: "12px",
  };

  const formRowStyle = {
    display: "flex",
    flexDirection: "column",
  };

  const labelStyle = {
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "6px",
    color: "#01579b",
  };

  const inputStyle = {
    padding: "12px",
    borderRadius: "10px",
    border: "1.5px solid #cfd8dc",
    fontSize: "14px",
  };

  const buttonStyle = {
    margin: "10px 0 20px",
    padding: "12px 22px",
    borderRadius: "30px",
    background: "linear-gradient(135deg, #0288d1, #03a9f4)",
    color: "#fff",
    border: "none",
    fontWeight: "600",
    cursor: "pointer",
  };

  const todayISO = new Date().toISOString().split("T")[0];

  return (
    <div style={{ marginTop: "20px" }}>
      <h4 style={{ color: "#0277bd", marginBottom: "16px" }}>
        Vaccination Certificate
      </h4>

      {vaccines.map((v, i) => (
        <div key={i} style={cardStyle}>
          <h5 style={{ color: "#0288d1", marginBottom: "14px" }}>
            Vaccine #{i + 1}
          </h5>

          <div style={rowStyle}>
            <div style={formRowStyle}>
              <label style={labelStyle}>Vaccine Name</label>
              <input
                style={inputStyle}
                value={v.vaccineName}
                onChange={(e) =>
                  updateVaccine(i, "vaccineName", e.target.value)
                }
              />
            </div>

            <div style={formRowStyle}>
              <label style={labelStyle}>Administration Date</label>
              <input
                style={inputStyle}
                type="date"
                value={v.adminDate}
                max={v.nextDue || undefined}

                onChange={(e) => updateVaccine(i, "adminDate", e.target.value)}
              />
            </div>
          </div>

          <div style={rowStyle}>
            <div style={formRowStyle}>
              <label style={labelStyle}>Batch Number</label>
              <input
                style={inputStyle}
                value={v.batchNo}
                onChange={(e) => updateVaccine(i, "batchNo", e.target.value)}
              />
            </div>

            <div style={formRowStyle}>
              <label style={labelStyle}>Route</label>
              <select
                style={inputStyle}
                value={v.route}
                onChange={(e) => updateVaccine(i, "route", e.target.value)}
              >
                <option value="">Select Route</option>
                <option value="Oral">PO – Oral (by mouth)</option>
                <option value="Sublingual">
                  SL – Sublingual (under the tongue)
                </option>
                <option value="Buccal">BUCC – Buccal (inside the cheek)</option>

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
            </div>
          </div>

          <div style={formRowStyle}>
            <label style={labelStyle}>Next Due Date</label>
            <input
              style={inputStyle}
              type="date"
              value={v.nextDue}
              min={v.adminDate || undefined} // 🔥 cannot be before admin
              onChange={(e) => updateVaccine(i, "nextDue", e.target.value)}
            />
          </div>
        </div>
      ))}

      <button type="button" style={buttonStyle} onClick={addVaccine}>
        + Add Another Vaccine
      </button>

      <div style={formRowStyle}>
        <label style={labelStyle}>Post Vaccination Status</label>
        <textarea
          rows={3}
          style={{ ...inputStyle, resize: "none" }}
          value={details.postVaccinationStatus || ""}
          onChange={(e) =>
            updateDetail("postVaccinationStatus", e.target.value)
          }
        />
      </div>
      <div className="form-row">
        <label>Remarks</label>
        <textarea
          rows={2}
          placeholder="Any additional remarks"
          value={details.remarks || ""}
          onChange={(e) => updateDetail("remarks", e.target.value)}
        />
      </div>
    </div>
  );
};

export default VaccinationCertificate;

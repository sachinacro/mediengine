import React from "react";

const TravelCertificate = ({ details, updateDetail }) => {
  const travelModes = ["Air", "Train", "Road", "Ship"];

  const toggleMode = (mode) => {
    const current = details.travelModes || [];
    if (current.includes(mode)) {
      updateDetail(
        "travelModes",
        current.filter((m) => m !== mode),
      );
    } else {
      updateDetail("travelModes", [...current, mode]);
    }
  };

  const card = {
    background: "#fff",
    border: "1px solid #dbeeff",
    borderRadius: "16px",
    padding: "22px",
    marginBottom: "20px",
  };

  const row = {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "16px",
    marginBottom: "14px",
  };

  const label = {
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "6px",
    color: "#01579b",
  };

  const input = {
    padding: "12px",
    borderRadius: "10px",
    border: "1.5px solid #cfd8dc",
    fontSize: "14px",
  };
  const todayISO = new Date().toISOString().split("T")[0];

  return (
    <div style={card}>
      <h4 style={{ color: "#0277bd", marginBottom: "18px" }}>
        Travel Fitness Certificate
      </h4>

      {/* Exam Date */}
      <div style={{ marginBottom: "14px" }}>
        <label style={label}>Examination Date</label>
        <input
          type="date"
          style={input}
          value={details.examDate || ""}
          max={todayISO}
          onChange={(e) => updateDetail("examDate", e.target.value)}
        />
      </div>

      {/* Fitness Status */}
      <div style={{ marginBottom: "14px" }}>
        <label style={label}>Fitness Status</label>
        <select
          style={input}
          value={details.fitnessStatus || "FIT"}
          onChange={(e) => updateDetail("fitnessStatus", e.target.value)}
        >
          <option value="FIT">FIT</option>
          <option value="UNFIT">UNFIT</option>
        </select>
      </div>

      {/* Travel Modes */}
      <div style={{ marginBottom: "16px" }}>
        <label style={label}>Mode of Travel</label>
        <div style={{ display: "flex", gap: "16px", marginTop: "6px" }}>
          {travelModes.map((mode) => (
            <label key={mode} style={{ fontSize: "14px" }}>
              <input
                type="checkbox"
                checked={(details.travelModes || []).includes(mode)}
                onChange={() => toggleMode(mode)}
              />{" "}
              {mode}
            </label>
          ))}
        </div>
      </div>

      {/* Travel Dates */}
      <div style={row}>
        <div>
          <label style={label}>Travel From</label>
          <input
            type="date"
            style={input}
            value={details.travelFrom || ""}
            max={details.travelTo || undefined}
            onChange={(e) => updateDetail("travelFrom", e.target.value)}
          />
        </div>

        <div>
          <label style={label}>Travel To</label>
          <input
            type="date"
            style={input}
            value={details.travelTo || ""}
            min={details.travelFrom || ""}
            onChange={(e) => updateDetail("travelTo", e.target.value)}
          />
        </div>
      </div>

      {/* Special Precautions */}
      <div>
        <label style={label}>Special Precautions</label>
        <textarea
          rows={4}
          style={{ ...input, resize: "none" }}
          value={details.specialPrecautions || ""}
          onChange={(e) => updateDetail("specialPrecautions", e.target.value)}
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

export default TravelCertificate;

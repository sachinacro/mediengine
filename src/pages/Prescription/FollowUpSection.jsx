// src/components/prescription/FollowUpSection.jsx
import React from "react";

const FollowUpSection = ({ followUp, setFollowUp }) => {
  const handleChange = (e) => {
    setFollowUp({ ...followUp, [e.target.name]: e.target.value });
  };

  return (
    <div className="card">
      <h2 className="section-title">9. Follow Up</h2>
      <div className="form-grid">
        <div className="form-field">
          <label className="label">Notes</label>
          <textarea
            name="notes"
            placeholder="Review in 1 week..."
            value={followUp.notes}
            onChange={handleChange}
            className="textarea"
            rows="2"
          />
        </div>
        <div className="form-field">
          <label className="label">Next Appointment</label>
          <input
            type="date"
            name="nextAppointmentDate"
            value={followUp.nextAppointmentDate}
            onChange={handleChange}
            className="input"
          />
        </div>
      </div>
    </div>
  );
};

export default FollowUpSection;
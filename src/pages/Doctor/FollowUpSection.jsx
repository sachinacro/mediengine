// src/components/Doctor/FollowUpSection.jsx
import React from "react";

const FollowUpSection = ({ prescription, setPrescription }) => {
  const followUp = prescription.followUp || {
    nextAppointmentDate: "",
    reminder: {
      sms: false,
      whatsapp: false,
    },
  };

  const handleDateChange = (value) => {
    setPrescription((prev) => ({
      ...prev,
      followUp: {
        ...prev.followUp,
        nextAppointmentDate: value,
      },
    }));
  };
  const formatDate = (date) =>
  date ? new Date(date).toISOString().split("T")[0] : "";


  const toggleReminder = (type) => {
    setPrescription((prev) => ({
      ...prev,
      followUp: {
        ...prev.followUp,
        reminder: {
          ...prev.followUp?.reminder,
          [type]: !prev.followUp?.reminder?.[type],
        },
      },
    }));
  };

  return (
    <div className="card">
      <h2 className="section-title">9. Follow-Up</h2>

      {/* SAME GRID DESIGN */}
      <div className="grid">
        <div>
          <label className="label">Next Visit Date</label>
          <input
            type="date"
            className="input"
           value={formatDate(followUp.nextAppointmentDate)}
            onChange={(e) => handleDateChange(e.target.value)}
          />
        </div>
      </div>

      {/* SAME STYLE – REMINDER */}
      <div className="reminders">
        <label className="label">Reminder</label>

        <div className="checkbox-group">
          <label>
            <input
              type="checkbox"
              checked={followUp.reminder?.sms || false}
              onChange={() => toggleReminder("sms")}
            />
            SMS
          </label>

          <label>
            <input
              type="checkbox"
              checked={followUp.reminder?.whatsapp || false}
              onChange={() => toggleReminder("whatsapp")}
              disabled
            />
            WhatsApp
          </label>
        </div>
      </div>
    </div>
  );
};

export default FollowUpSection;

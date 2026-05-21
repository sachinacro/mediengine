// src/pages/MessagesPage.jsx
import React, { useEffect, useState } from "react";
import axiosInstance from "../utils/axiosInstance";
import { useNavigate } from "react-router-dom";

const MessagesPage = () => {
  const [doctors, setDoctors] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadDoctors() {
      try {
        const res = await axiosInstance.get("/doctors/all");
        setDoctors(res.data.doctors || []);
      } catch (err) {
        console.error("Error loading doctors:", err);
      }
    }
    loadDoctors();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Doctors</h2>
      <p>Select a doctor to start chatting</p>

      <div style={{ marginTop: "20px" }}>
        {doctors.map((doc) => (
          <div
            key={doc._id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "15px",
              border: "1px solid #ddd",
              borderRadius: "10px",
              marginBottom: "10px",
            }}
          >
            <div>
              <strong>{doc.name}</strong>
              <br />
              <small>{doc.email}</small>
            </div>

            <button
              onClick={() => navigate(`/chat/${doc._id}`)}
              style={{
                background: "#0a6ea8",
                color: "#fff",
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer",
              }}
            >
              Chat
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MessagesPage;

import React, { useEffect, useState } from "react";
import {
  FaUserInjured,
  FaUserPlus,
  FaCalendarCheck,
  FaRedoAlt,
  FaRupeeSign,
  FaStar,
} from "react-icons/fa";
import axiosInstance from "../utils/axiosInstance";

const cardsConfig = [
  { title: "Total Patients", icon: <FaUserInjured />, color: "#6366f1" },
  { title: "New Patients", icon: <FaUserPlus />, color: "#22c55e" },
  { title: "Appointments", icon: <FaCalendarCheck />, color: "#0ea5e9" },
  { title: "Follow Ups", icon: <FaRedoAlt />, color: "#f97316" },
  { title: "Revenue", icon: <FaRupeeSign />, color: "#16a34a" },
  { title: "Rating", icon: <FaStar />, color: "#facc15" },
];

const DashboardStats = ({ clinicId }) => {
  const [stats, setStats] = useState(null);
  const [type, setType] = useState("daily");

  useEffect(() => {
    if (!clinicId) return;
    const fetchStats = async () => {
      const res = await axiosInstance.get(
        `/api/clinic/analytics/${type}?clinicId=${clinicId}`
      );
      setStats(res.data.data);
    };
    fetchStats();
  }, [clinicId, type]);

  if (!stats) return null;

  const values = [
    stats.totalPatients,
    stats.newPatients,
    stats.appointments,
    stats.followUpPatients,
    `₹ ${Number(stats.revenue).toFixed(2)}`,
    stats.rating || "0",
  ];

  return (
    <>
      <style>{`
        .stats-wrapper {
          margin-top: 40px;
          padding: 32px;
          border-radius: 26px;
          background: linear-gradient(135deg,#f8fafc,#eef2ff);
          border: 1px solid #e5e7eb;
        }

        .stats-header {
          display:flex;
          justify-content:space-between;
          align-items:center;
          margin-bottom:26px;
        }

        .stats-header h2 {
          font-size:22px;
          font-weight:700;
          color:#0f172a;
        }

        .stats-filter {
          padding:8px 18px;
          border-radius:14px;
          border:1px solid #c7d2fe;
          background:white;
          font-size:14px;
          cursor:pointer;
        }

        .stats-grid {
          display:grid;
          grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
          gap:20px;
        }

        .stat-card {
          position:relative;
          background:white;
          border-radius:22px;
          padding:24px;
          box-shadow:0 10px 25px rgba(0,0,0,0.07);
          transition:.25s;
        }

        .stat-card:hover {
          transform:translateY(-5px);
          box-shadow:0 18px 35px rgba(0,0,0,.12);
        }

        .stat-icon {
          width:46px;
          height:46px;
          border-radius:14px;
          display:flex;
          align-items:center;
          justify-content:center;
          font-size:20px;
          color:white;
          margin-bottom:12px;
        }

        .stat-title {
          font-size:13px;
          color:#64748b;
          margin-bottom:4px;
        }

        .stat-value {
          font-size:30px;
          font-weight:800;
          color:#0f172a;
        }

        .stat-sub {
          font-size:12px;
          color:#94a3b8;
          margin-top:4px;
        }
      `}</style>

      <div className="stats-wrapper">
        <div className="stats-header">
          <h2>Clinic Performance</h2>

          <select
            className="stats-filter"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="daily">Today</option>
            <option value="monthly">This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>

        <div className="stats-grid">
          {cardsConfig.map((card, i) => (
            <div key={i} className="stat-card">
              <div
                className="stat-icon"
                style={{ background: card.color }}
              >
                {card.icon}
              </div>

              <div className="stat-title">{card.title}</div>
              <div className="stat-value">{values[i]}</div>
              <div className="stat-sub">Updated {type}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default DashboardStats;

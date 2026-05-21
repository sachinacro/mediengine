

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaNotesMedical, FaPills, FaBars } from "react-icons/fa";
import DoctorSidebar from "./DoctorSidebar";
import { FaBookMedical } from "react-icons/fa";

export default function LibraryPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate=useNavigate();

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <>
      <style jsx>{`
        .layout {
          display: flex;
          min-height: 100vh;
          background: linear-gradient(135deg, #f0f7fb 0%, #e6f0fa 100%);
          font-family: "Segoe UI", sans-serif;
        }

        /* Sidebar Wrapper - Slides in from left */
        .sidebar-wrapper {
          position: fixed;
          top: 0;
          left: 0;
          height: 100%;
          width: 250px;
          z-index: 999;
          transition: transform 0.35s ease-in-out;
          transform: translateX(${isSidebarOpen ? "0" : "-250px"});
        }

        /* Main Content - Shifts when sidebar opens */
        .main-content {
          flex: 1;
          transition: margin-left 0.35s ease-in-out;
          margin-left: ${isSidebarOpen ? "250px" : "0"};
          min-height: 100vh;
        }

        /* Top Bar with Toggle Button */
        .top-bar {
          position: fixed;
          top: 0;
          left: ${isSidebarOpen ? "250px" : "0"};
          right: 0;
          height: 70px;
         
          
          z-index: 998;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 0 2rem;
          
          transition: left 0.35s ease-in-out;
        }

        .toggle-btn {
          background: #186476;
          color: white;
          border: none;
          border-radius: 20%;
          width: 40px;
          height: 40px;
          cursor: pointer;
          display: grid;
          place-items: center;
          box-shadow: 0 4px 15px rgba(24, 100, 118, 0.4);
          transition: all 0.3s ease;
        }

        .toggle-btn:hover {
          background: #186476;
        }

        .toggle-btn:hover {
          background: #3fa3b9;
          transform: scale(1.1);
        }

        /* Page Content */
        .page-container {
          padding: 100px 40px 40px;
          max-width: 1300px;
          margin: 0 auto;
        }

        h1 {
          font-size: 2.8rem;
          font-weight: 700;
          text-align: center;
          color: #186476;
          margin-bottom: 3rem;
          text-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        .cards-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
          gap: 40px;
          justify-content: center;
        }

        .card {
          background: white;
          border-radius: 20px;
          padding: 36px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
          transition: all 0.4s ease;
          text-decoration: none;
          color: inherit;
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
          transition: transform 0.5s ease;
        }

        .card:hover::before {
          transform: scaleX(1);
        }

        .card:hover {
          transform: translateY(-12px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
        }

        .card-icon {
          font-size: 2.8rem;
          color: #1d9ad6;
        }

        .card-title {
          font-size: 2rem;
          font-weight: 700;
          color: #025b84;
        }

        .card-content {
          font-size: 1.1rem;
          line-height: 1.7;
          color: #4b5563;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .main-content {
            margin-left: 0 !important;
          }
          .top-bar {
            left: 0 !important;
            padding: 0 1rem;
          }
          .page-container {
            padding: 90px 20px 40px;
          }
          h1 {
            font-size: 2.4rem;
          }
          .toggle-btn {
            width: 36px;
            height: 36px;
          }
        }
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <div className="sidebar-wrapper">
          <DoctorSidebar />
        </div>

        {/* Top Bar with Toggle */}
        <div className="top-bar">
          <button
            className="toggle-btn"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
          >
            <FaBars size={22} />
          </button>
        </div>
        

        {/* Main Content */}
        <div className="main-content">
          <div className="page-container">
          <h1
  style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
    fontSize: "2.6rem",
    fontWeight: "700",
    color: "#186476",
    textAlign: "center",
    marginBottom: "32px",
    textShadow: "0 2px 4px rgba(0,0,0,0.05)",
  }}
>
  <FaBookMedical
    style={{
      fontSize: "2.4rem",
      color: "#186476",
    }}
  />
  Medical Library
</h1>

             {/* <div className="back-btn-wrapper">
            <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
            </div> */}

            <div className="cards-container">
              <Link to="/prescription-library" className="card">
                <div className="card-header">
                  <FaNotesMedical className="card-icon" />
                  <h2 className="card-title">Prescription Library</h2>
                </div>
                <p className="card-content">
                  Manage comprehensive patient prescriptions efficiently.
                  Quickly search, review, and update prescriptions ensuring
                  optimal care continuity and accurate medication records.
                </p>
              </Link>

              <Link to="/drugs-library" className="card">
                <div className="card-header">
                  <FaPills className="card-icon" />
                  <h2 className="card-title">Drugs Library</h2>
                </div>
                <p className="card-content">
                  Access a detailed and up-to-date database of drugs including
                  generics, brand names, dosing guidelines, and interactions to
                  support safe prescribing practices.
                </p>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
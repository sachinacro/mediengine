// // src/components/layout/DoctorLayout.jsx
// import React, { useState } from "react";
// import { FaBars, FaTimes } from "react-icons/fa";
// import DoctorSidebar from "../DoctorSidebar";

// const DoctorLayout = ({ children, title = "Doctor Dashboard" }) => {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);

//   const toggleSidebar = () => setIsSidebarOpen(prev => !prev);

//   return (
//     <div className="doctor-layout">
//       {/* Sidebar */}
//       <DoctorSidebar isOpen={isSidebarOpen} onToggle={toggleSidebar} />

//       {/* Main Content */}
//       <div className={`main-content ${isSidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        
//         {/* Mobile Toggle Button */}
//         <button className="mobile-toggle-btn" onClick={toggleSidebar}>
//           {isSidebarOpen ? <FaTimes size={26} /> : <FaBars size={26} />}
//         </button>

//         <header className="page-header">
//           <h1>{title}</h1>
//         </header>

//         <main className="page-body">
//           {children}
//         </main>
//       </div>

//       {/* Global Styles - Fixed Zero Margin on Close */}
//       <style jsx global>{`
//         * { box-sizing: border-box; margin: 0; padding: 0; }
//         body { font-family: 'Segoe UI', sans-serif; background: #f8fdff; }

//         .doctor-layout {
//           display: flex;
//           min-height: 100vh;
//         }

//         .main-content {
//           flex: 1;
//           margin-left: 280px;        /* Open state */
//           transition: margin-left 0.4s ease;
//           background: #f0f9ff;
//           position: relative;
//         }

//         /* Yeh line change ki hai → 72px se 0px */
//         .main-content.sidebar-closed {
//           margin-left: 0px !important;   /* Bilkul zero space */
//         }

//         .mobile-toggle-btn {
//           display: none;
//           position: fixed;
//           top: 16px;
//           left: 16px;
//           z-index: 999;
//           background: #05668d;
//           color: white;
//           border: none;
//           width: 50px;
//           height: 50px;
//           border-radius: 50%;
//           cursor: pointer;
//           box-shadow: 0 4px 15px rgba(5, 102, 141, 0.3);
//           align-items: center;
//           justify-content: center;
//         }

//         .page-header {
//           background: linear-gradient(135deg, #05668d, #0299d8);
//           color: white;
//           padding: 24px 32px;
//           text-align: center;
//           box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
//         }

//         .page-header h1 {
//           font-size: 2rem;
//           font-weight: 600;
//         }

//         .page-body {
//           padding: 32px;
//           min-height: calc(100vh - 90px);
//         }

//         @media (max-width: 992px) {
//           .main-content {
//             margin-left: 0 !important;
//           }
//           .mobile-toggle-btn {
//             display: flex;
//           }
//         }
//       `}</style>
//     </div>
//   );
// };

// export default DoctorLayout;





















// src/components/layout/DoctorLayout.jsx
import React, { useState } from "react";
import { FaBars } from "react-icons/fa";
import DoctorSidebar from "../DoctorSidebar";

const DoctorLayout = ({ children, title = "Doctor Dashboard" }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <>
      <style jsx>{`
        .layout {
          display: flex;
          min-height: 100vh;
          background: linear-gradient(135deg, #f0f7fb 0%, #e6f0fa 100%);
          font-family: "Segoe UI", sans-serif;
        }

        /* Sidebar Slide-in */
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

        /* Main Content Shift */
        .main-content {
          flex: 1;
          transition: margin-left 0.35s ease-in-out;
          margin-left: ${isSidebarOpen ? "250px" : "0"};
          min-height: 100vh;
        }

        /* Top Bar */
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
          background: #3fa3b9;
          transform: scale(1.1);
        }

        /* Page Container */
        .page-container {
          padding: 100px 40px 40px;
          max-width: 1300px;
          margin: 0 auto;
        }

        .page-header h1 {
          font-size: 2.8rem;
          font-weight: 700;
          text-align: center;
          color: #186476;
          margin-bottom: 2.5rem;
          text-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }

        /* Mobile Responsive */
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
          .page-header h1 {
            font-size: 2.4rem;
          }
          .toggle-btn {
            width: 36px;
            height: 36px;
          }
        }

        @media (max-width: 480px) {
          .page-header h1 {
            font-size: 2rem;
          }
        }
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <div className="sidebar-wrapper">
          <DoctorSidebar />
        </div>

        {/* Top Bar */}
        <div className="top-bar">
          <button className="toggle-btn" onClick={toggleSidebar}>
            <FaBars size={22} />
          </button>
        </div>

        {/* Main Section */}
        <div className="main-content">
          <div className="page-container">
            <header className="page-header">
              <h1>{title}</h1>
            </header>

            <main>{children}</main>
          </div>
        </div>
      </div>
    </>
  );
};

export default DoctorLayout;

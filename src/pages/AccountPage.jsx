import React, { useState, useRef } from "react";
import {
  FaPrint,
  FaTimes,
  FaFileInvoice,
  FaMoneyBill,
  FaClipboardList,
  FaChartBar,
  FaBars,
} from "react-icons/fa";
import { FaFileInvoiceDollar } from "react-icons/fa";

import DoctorSidebar from "../pages/DoctorSidebar";
import NewBill from "../pages/Tabs/NewBill";
import Receipts from "../pages/Tabs/Receipts";
import PatientLedger from "../pages/Tabs/PatientLedger";
import FinanceSummary from "../pages/Tabs/FinanceSummary";

// Redux
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";

const AccountPage = () => {
  // const [activeTab, setActiveTab] = useState("newBill");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate=useNavigate();
const location = useLocation();
const query = new URLSearchParams(location.search);
const tabFromQuery = query.get("tab");
 const [activeTab, setActiveTab] = useState(tabFromQuery||"newBill");
  // Redux state
  const {
    patient: selectedPatient,
    patientStatus,
    settings,
    billingHistory = [],
    billStatus,
    expenses = [],
  } = useSelector((state) => state.patientBilling);
  const handleTabChange = (tabId) => {
  if (tabId === activeTab) return;

  setActiveTab(tabId);

  const params = new URLSearchParams(location.search);
  params.set("tab", tabId);

  navigate({ search: params.toString() }, { replace: true });
};


  const receiptRef = useRef();
  const [showReceipt, setShowReceipt] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const openReceipt = (receipt) => {
    setSelectedReceipt(receipt);
    setShowReceipt(true);
  };

  const handlePrint = () => {
    const printContents = receiptRef.current.innerHTML;
    const originalContents = document.body.innerHTML;

    document.body.innerHTML = `
      <html>
        <head>
          <title>Receipt - ${selectedReceipt.billNumber}</title>
          <style>
            body { font-family: 'Segoe UI', sans-serif; padding: 40px; }
            h2 { color: #186476; text-align: center; }
            ul { padding-left: 20px; }
            .total { background: #e6f8fb; padding: 15px; border-radius: 8px; text-align: center; font-size: 1.4rem; font-weight: bold; color: #186476; }
          </style>
        </head>
        <body>${printContents}</body>
      </html>
    `;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  // Calculations
  const totalIncome = billingHistory.reduce(
    (sum, b) => sum + (b.totalAmount || 0),
    0
  );
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <>
      <style jsx>{`
        .layout {
          display: flex;
          min-height: 100vh;
          background: linear-gradient(to bottom, #f0f7fb, #e6f0fa);
          font-family: "Segoe UI", sans-serif;
        }

        .sidebar-wrapper {
          width: 250px;
          height: 100%;
          background: #fff;
          position: fixed;
          top: 0;
          left: 0;
          z-index: 999;
          transition: transform 0.35s ease;
          transform: translateX(${isSidebarOpen ? "0" : "-250px"});
          border-right: 1px solid #e2e8f0;
          box-shadow: 0 0 25px rgba(0, 0, 0, 0.08);
        }

        .top-bar {
          position: fixed;
          top: 0;
          left: ${isSidebarOpen ? "250px" : "0"};
          right: 0;
          height: 70px;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          padding: 0 2rem;
          z-index: 998;
          transition: left 0.35s ease;
        }

        .toggle-btn {
          background: #186476;
          width: 42px;
          height: 42px;
          color: #fff;
          border: none;
          border-radius: 12px;
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: all 0.3s;
        }

        .toggle-btn:hover {
          background: #0e4a5a;
        }

        .main-content {
          flex: 1;
          padding: 40px 25px 40px;
          transition: margin-left 0.35s ease;
          margin-left: ${isSidebarOpen ? "250px" : "0"};
        }

        h1 {
          text-align: center;
          font-size: 2.6rem;
          color: #186476;
          margin-bottom: 35px;
          font-weight: 600;
        }

        .tab-container {
          display: flex;
          justify-content: center;
          gap: 15px;
          flex-wrap: wrap;
          margin-bottom: 35px;
        }

        .tab-button {
          padding: 13px 25px;
          border-radius: 12px;
          border: none;
          display: flex;
          gap: 8px;
          align-items: center;
          background: #e6f8fb;
          color: #186476;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
        }

        .tab-button:hover {
          background: #cce9f0;
          transform: translateY(-2px);
        }

        .tab-button.active {
          background: #186476;
          color: #fff;
          box-shadow: 0 4px 15px rgba(24, 100, 118, 0.3);
        }

        .popup {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
          backdrop-filter: blur(5px);
        }

        .popup-content {
          background: white;
          padding: 2.5rem;
          border-radius: 16px;
          max-width: 520px;
          width: 90%;
          box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
          max-height: 90vh;
          overflow-y: auto;
        }

        .popup-actions {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-top: 30px;
        }

        .popup-actions button {
          padding: 12px 28px;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 15px;
          transition: all 0.3s;
        }

        .print-btn {
          background: #186476;
          color: white;
        }

        .print-btn:hover {
          background: #0e4a5a;
        }

        .close-btn {
          background: #f1f1f1;
          color: #444;
        }

        .close-btn:hover {
          background: #ddd;
        }
      `}</style>

      <div className="layout">
        {/* Sidebar */}
        <div className="sidebar-wrapper">
          <DoctorSidebar />
        </div>

        {/* Top Toggle */}
        <div className="top-bar">
          <button className="toggle-btn" onClick={toggleSidebar}>
            <FaBars size={21} />
          </button>
        </div>

        {/* Main Content */}
        <div className="main-content">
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
  <FaFileInvoiceDollar
    style={{
      fontSize: "2.4rem",
      color: "#186476",
    }}
  />
  Clinic Accounts & Billing
</h1>

          {/* <div className="back-btn-wrapper">
            <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
            </div> */}

          <div className="tab-container">
            {[
              { id: "newBill", label: "Generate Bill", icon: <FaFileInvoice /> },
              { id: "receipts", label: "Receipts", icon: <FaMoneyBill /> },
              {
                id: "ledger",
                label: "Patient Ledger",
                icon: <FaClipboardList />,
              },
              { id: "finance", label: "Billing Summary", icon: <FaChartBar /> },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`tab-button ${activeTab === tab.id ? "active" : ""}`}
                onClick={() => handleTabChange(tab.id)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* Tabs Content */}
          {activeTab === "newBill" && (
            <NewBill tax={settings?.tax?.gstPercent || 5} />
          )}

          {activeTab === "receipts" && (
            <Receipts billing={billingHistory} openReceipt={openReceipt} />
          )}

          {activeTab === "ledger" && <PatientLedger billing={billingHistory} />}

          {activeTab === "finance" && (
            <FinanceSummary
              totalIncome={totalIncome}
              totalExpenses={totalExpenses}
              expenses={expenses}
            />
          )}

          {/* Enhanced Receipt Popup */}
          {showReceipt && selectedReceipt && (
            <div className="popup" onClick={() => setShowReceipt(false)}>
              <div
                className="popup-content"
                ref={receiptRef}
                onClick={(e) => e.stopPropagation()}
              >
                <h2
                  style={{
                    textAlign: "center",
                    color: "#186476",
                    marginBottom: "20px",
                    fontSize: "1.8rem",
                  }}
                >
                  Clinic Receipt
                </h2>
                

                <div style={{ lineHeight: "2", fontSize: "15px" }}>
                  <p>
                    <strong>Bill No:</strong> {selectedReceipt.billNumber}
                  </p>
                  <p>
                    <strong>Patient Name:</strong> {selectedReceipt.patientName}
                  </p>
                  <p>
                    <strong>UHID:</strong> {selectedReceipt.patientUhid}
                  </p>
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(selectedReceipt.createdAt).toLocaleDateString(
                      "en-IN"
                    )}
                  </p>

                  {/* Services List with Consultation Highlight */}
                  {selectedReceipt.services &&
                    selectedReceipt.services.length > 0 && (
                      <div style={{ margin: "18px 0" }}>
                        <strong>Services:</strong>
                        <ul style={{ margin: "10px 0", paddingLeft: "25px" }}>
                          {selectedReceipt.services.map((service, index) => (
                            <li key={index} style={{ margin: "6px 0" }}>
                              {service.name}
                              {service.name
                                .toLowerCase()
                                .includes("consultation") && (
                                <span
                                  style={{
                                    color: "#186476",
                                    fontWeight: "600",
                                  }}
                                >
                                  {" "}
                                  (Consultation Fee)
                                </span>
                              )}{" "}
                              - ₹{service.amount?.toFixed(2)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  <div
                    style={{
                      borderTop: "2px dashed #186476",
                      paddingTop: "15px",
                      margin: "20px 0",
                    }}
                  >
                    <p>
                      <strong>Subtotal:</strong> ₹
                      {selectedReceipt.subtotal?.toFixed(2)}
                    </p>

                    {/* Discount - Only if > 0 */}
                    {selectedReceipt.discount > 0 && (
                      <p>
                        <strong>Discount:</strong> ₹
                        {selectedReceipt.discount?.toFixed(2)}
                      </p>
                    )}

                    {/* Tax - Only if applied */}
                    {selectedReceipt.taxAmount > 0 && (
                      <p>
                        <strong>
                          Tax (GST {settings?.tax?.gstPercent || 0}%):
                        </strong>{" "}
                        ₹{selectedReceipt.taxAmount?.toFixed(2)}
                      </p>
                    )}

                    <div
                      className="total"
                      style={{
                        marginTop: "20px",
                        fontSize: "1.5rem",
                        padding: "15px",
                        background: "#e6f8fb",
                        borderRadius: "10px",
                        textAlign: "center",
                        color: "#186476",
                        fontWeight: "bold",
                      }}
                    >
                      Total Amount: ₹{selectedReceipt.totalAmount?.toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="popup-actions">
                  <button className="print-btn" onClick={handlePrint}>
                    <FaPrint /> Print Receipt
                  </button>
                  <button
                    className="close-btn"
                    onClick={() => setShowReceipt(false)}
                  >
                    <FaTimes /> Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AccountPage;

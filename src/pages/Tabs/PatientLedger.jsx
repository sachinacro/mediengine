// import React, { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";

// import { fetchBillingLedger } from "../../redux/Slices/patientsBillingSlice";

// const getTodayDateString = () => new Date().toISOString().split("T")[0];

// const LedgerReport = () => {
//   const dispatch = useDispatch();

//   const ledgerData = useSelector((state) => state.patientBilling.ledgerData);
//   const status = useSelector((state) => state.patientBilling.ledgerStatus);
//   const error = useSelector((state) => state.patientBilling.ledgerError);

//   const isLoading = status === "loading";
//   const isFailed = status === "failed";

//   const todayString = getTodayDateString();
//   const [range, setRange] = useState("today");
//   const [startDate, setStartDate] = useState(todayString);
//   const [endDate, setEndDate] = useState(todayString);
//   const [uhid, setUhid] = useState("");

//   useEffect(() => {
//     let payload = {
//       range,
//       uhid: null,
//       startDate: null,
//       endDate: null,
//     };

//     if (range === "calendar") {
//       if (startDate && endDate) {
//         payload.startDate = startDate;
//         payload.endDate = endDate;
//       }
//     } else if (range === "UHID") {
//       if (uhid) {
//         payload.uhid = uhid;
//       }
//     }

//     dispatch(fetchBillingLedger(payload));
//   }, [dispatch, range, startDate, endDate, uhid]);

//   if (isLoading) {
//     return (
//       <div
//         className="card"
//         style={{ textAlign: "center", maxWidth: "800px", margin: "0 auto" }}
//       >
//         <h2 className="section-title">📒 Billing Ledger</h2>
//         <p style={{ color: "#186476", fontWeight: "600" }}>
//           Loading Ledger Data...
//         </p>
//       </div>
//     );
//   }

//   return (
//     <>
//       <style jsx>{`
//         .card {
//           background: white;
//           border-radius: 18px;
//           box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
//           padding: 32px 28px;
//           transition: all 0.35s ease;
//           max-width: 800px;
//           margin: 0 auto;
//           position: relative;
//           overflow: hidden;
//         }

//         .card::before {
//           content: "";
//           position: absolute;
//           top: 0;
//           left: 0;
//           height: 4px;
//           width: 100%;
//           background: linear-gradient(90deg, #1d9ad6, #44c2f5);
//           transform: scaleX(0);
//           transform-origin: left;
//           transition: transform 0.4s ease;
//         }

//         .card:hover::before {
//           transform: scaleX(1);
//         }

//         .card:hover {
//           transform: translateY(-8px);
//           box-shadow: 0 14px 26px rgba(0, 0, 0, 0.15);
//         }

//         .section-title {
//           font-size: 1.8rem;
//           font-weight: 600;
//           color: #025b84;
//           border-bottom: 2px solid #e6f2f7;
//           padding-bottom: 6px;
//           margin-bottom: 20px;
//         }

//         .table {
//           width: 100%;
//           border-collapse: collapse;
//           margin-top: 20px;
//         }

//         .th {
//           border: 1px solid #e6f2f7;
//           padding: 12px;
//           background: #186476;
//           color: white;
//           text-align: center;
//           font-weight: 600;
//         }

//         .td {
//           border: 1px solid #e6f2f7;
//           padding: 12px;
//           text-align: center;
//           color: #2c3e50;
//         }

//         @media (max-width: 768px) {
//           .card {
//             padding: 24px 16px;
//           }
//           .table {
//             display: block;
//             overflow-x: auto;
//             white-space: nowrap;
//           }
//         }

//         .filter-control-container {
//           display: flex;
//           flex-wrap: wrap;
//           gap: 15px;
//           margin-bottom: 20px;
//           align-items: center;
//         }
//         .filter-control-container label {
//           font-weight: 600;
//           color: #186476;
//           margin-right: 5px;
//         }
//         .filter-control-container select,
//         .filter-control-container input[type="date"],
//         .filter-control-container input[type="text"] {
//           padding: 8px;
//           border: 1px solid #ccc;
//           border-radius: 4px;
//         }
//       `}</style>

//       <div className="card">
//         <h2 className="section-title">📒 Billing Ledger</h2>

//         {isFailed && (
//           <div
//             style={{
//               color: "#dc3545",
//               textAlign: "center",
//               marginBottom: "15px",
//               fontWeight: "600",
//             }}
//           >
//             Error fetching ledger: {error}
//           </div>
//         )}

//         <div className="filter-control-container">
//           <label htmlFor="range-select">Report Range:</label>
//           <select
//             id="range-select"
//             value={range}
//             onChange={(e) => {
//               setRange(e.target.value);
//               if (e.target.value !== "UHID") {
//                 setUhid("");
//               }
//             }}
//           >
//             <option value="today">Today</option>
//             <option value="weekly">This Week</option>
//             <option value="monthly">This Month</option>
//             <option value="calendar">Custom Range</option>
//             <option value="UHID">By UHID</option>
//           </select>

//           {range === "calendar" && (
//             <>
//               <label htmlFor="startDate">Start Date:</label>
//               <input
//                 type="date"
//                 id="startDate"
//                 value={startDate}
//                 onChange={(e) => setStartDate(e.target.value)}
//               />
//               <label htmlFor="endDate">End Date:</label>
//               <input
//                 type="date"
//                 id="endDate"
//                 value={endDate}
//                 onChange={(e) => setEndDate(e.target.value)}
//               />
//             </>
//           )}

//           {range === "UHID" && (
//             <>
//               <label htmlFor="uhid-input">UHID:</label>
//               <input
//                 type="text"
//                 id="uhid-input"
//                 value={uhid}
//                 onChange={(e) => setUhid(e.target.value)}
//                 placeholder="e.g., JC-2025-0001"
//               />
//             </>
//           )}
//         </div>

//         <table className="table">
//           <thead>
//             <tr>
//               <th className="th">Date</th>
//               <th className="th">Patient (UHID)</th>
//               <th className="th">Doctor</th>
//               <th className="th">Consultation</th>
//               <th className="th">Services</th>
//               <th className="th">Discount</th>
//               <th className="th">Tax</th>
//               <th className="th">Total</th>
//               <th className="th">Payment</th>
//             </tr>
//           </thead>
//           <tbody>
//             {ledgerData.length > 0 ? (
//               ledgerData.map((t, index) => (
//                 <tr key={index}>
//                   <td className="td">{t.date}</td>
//                   <td className="td">
//                     {t.patient} ({t.uhid})
//                   </td>
//                   <td className="td">{t.doctor}</td>
//                   <td className="td">
//                     ₹{t.consultation ? t.consultation.toFixed(2) : "0.00"}
//                   </td>
//                   <td className="td">{t.services || "N/A"}</td>
//                   <td className="td">
//                     ₹{t.discount ? t.discount.toFixed(2) : "0.00"}
//                   </td>
//                   <td className="td">₹{t.tax ? t.tax.toFixed(2) : "0.00"}</td>
//                   <td className="td">
//                     ₹{t.total ? t.total.toFixed(2) : "0.00"}
//                   </td>
//                   <td className="td">{t.paymentMethod}</td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td className="td" colSpan="9">
//                   {isFailed
//                     ? "Failed to load data. Check error message above."
//                     : "No ledger entries found for the selected range."}
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </>
//   );
// };

// export default LedgerReport;

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBillingLedger } from "../../redux/Slices/patientsBillingSlice";
import { FaBookMedical } from "react-icons/fa";

const getTodayDateString = () => new Date().toISOString().split("T")[0];

const LedgerReport = () => {
  const dispatch = useDispatch();

  const ledgerData = useSelector((state) => state.patientBilling.ledgerData);
  console.log("ledgerData", ledgerData);
  const status = useSelector((state) => state.patientBilling.ledgerStatus);
  const error = useSelector((state) => state.patientBilling.ledgerError);

  const isLoading = status === "loading";
  const isFailed = status === "failed";

  const todayString = getTodayDateString();
  const [range, setRange] = useState("today");
  const [startDate, setStartDate] = useState(todayString);
  const [endDate, setEndDate] = useState(todayString);
  const [uhid, setUhid] = useState("");

  useEffect(() => {
    let payload = {
      range,
      uhid: null,
      startDate: null,
      endDate: null,
    };

    if (range === "calendar") {
      if (startDate && endDate) {
        payload.startDate = startDate;
        payload.endDate = endDate;
      }
    } else if (range === "UHID") {
      if (uhid) {
        payload.uhid = uhid;
      }
    }

    dispatch(fetchBillingLedger(payload));
  }, [dispatch, range, startDate, endDate, uhid]);
  const formatDate = (dateString) => {
    if (!dateString) return "—";

    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  };

  return (
    <>
      <style jsx>{`
        .page-container {
          padding: 40px 20px;
          max-width: 1200px;
          margin: auto;
          font-family: "Segoe UI", sans-serif;
        }

        /* HEADER */
        .title-section {
          text-align: center;
          margin-bottom: 35px;
        }

        .title-icon {
          font-size: 3rem;
          color: #0284b7;
          animation: float 2s infinite ease-in-out;
        }

        .page-title {
          font-size: 2.3rem;
          font-weight: 700;
          margin-top: 10px;
          color: #034f6d;
        }

        @keyframes float {
          0% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
          100% {
            transform: translateY(0px);
          }
        }

        /* CARD */
        .card {
          background: white;
          border-radius: 18px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          padding: 32px 28px;
          transition: all 0.35s ease;
          position: relative;
          overflow: hidden;
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          height: 4px;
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
          transform: translateY(-8px);
          box-shadow: 0 14px 26px rgba(0, 0, 0, 0.16);
        }

        /* FILTER BAR */
        .filter-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          margin-bottom: 20px;
          align-items: center;
          background: #f5fcff;
          padding: 15px;
          border-radius: 12px;
          border: 1px solid #d6eef7;
        }

        .filter-bar label {
          font-weight: 600;
          color: #186476;
        }

        .filter-bar select,
        .filter-bar input[type="date"],
        .filter-bar input[type="text"] {
          padding: 10px;
          border: 1px solid #c8e8f3;
          border-radius: 6px;
          font-size: 0.95rem;
          outline: none;
          transition: 0.2s;
        }

        .filter-bar select:focus,
        .filter-bar input:focus {
          border-color: #1d9ad6;
          box-shadow: 0 0 0 3px rgba(29, 154, 214, 0.2);
        }

        /* TABLE */
        .table-container {
          overflow-x: auto;
          margin-top: 20px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
        }

        th {
          background: #186476;
          color: white;
          padding: 12px;
          font-weight: 600;
          text-align: left;
          border: 1px solid #e6f2f7;
        }

        td {
          border: 1px solid #e6f2f7;
          padding: 12px;
          color: #2c3e50;
          background: white;
          transition: 0.2s ease-in-out;
        }

        tr:nth-child(even) td {
          background: #f7fcff;
        }

        tr:hover td {
          background: #eaf8ff;
          cursor: pointer;
        }

        /* RESPONSIVE */
        @media (max-width: 768px) {
          .page-title {
            font-size: 2rem;
          }
          .filter-bar {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        .error-msg {
          color: #d9534f;
          text-align: center;
          font-weight: 600;
          margin-bottom: 20px;
        }

        .loading-msg {
          color: #0b7ea6;
          text-align: center;
          font-weight: 600;
          margin-bottom: 10px;
        }
      `}</style>

      <div className="page-container">
        {/* HEADER */}
        <div className="title-section">
          <div className="title-icon">
            <FaBookMedical />
          </div>
          <h1 className="page-title">Billing Ledger</h1>
        </div>

        <div className="card">
          {isLoading && <p className="loading-msg">Loading Ledger Data...</p>}
          {isFailed && (
            <p className="error-msg">⚠ Error fetching ledger: {error}</p>
          )}

          {/* FILTER BAR */}
          <div className="filter-bar">
            <label>Report Range:</label>
            <select
              value={range}
              onChange={(e) => {
                setRange(e.target.value);
                if (e.target.value !== "UHID") setUhid("");
              }}
            >
              <option value="today">Today</option>
              <option value="weekly">This Week</option>
              <option value="monthly">This Month</option>
              <option value="calendar">Custom Range</option>
              <option value="UHID">By UHID</option>
            </select>

            {range === "calendar" && (
              <>
                <label>Start:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <label>End:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </>
            )}

            {range === "UHID" && (
              <>
                <label>UHID:</label>
                <input
                  type="text"
                  value={uhid}
                  placeholder="JC-2025-0001"
                  onChange={(e) => setUhid(e.target.value)}
                />
              </>
            )}
          </div>

          {/* TABLE */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Patient (UHID)</th>
                  <th>Doctor</th>
                  <th>Consultation</th>
                  <th>Follow Up Fees</th>
                  <th>Services</th>
                  <th>Concession</th>
                  <th>Tax</th>
                  <th>Total</th>
                  <th>Payment</th>
                </tr>
              </thead>

              <tbody>
                {ledgerData.length > 0 ? (
                  ledgerData.map((t, index) => (
                    <tr key={index}>
                      <td>{formatDate(t.date)}</td>
                      <td>
                        {t.patient} ({t.uhid})
                      </td>
                      <td>{t.doctor}</td>
                      <td>₹{t.consultation?.toFixed(2) || "0.00"}</td>
                      <td>₹{t.followUpFee?.toFixed(2) || "0.00"}</td>
                      <td>{t.services || "N/A"}</td>
                      <td>₹{t.discount?.toFixed(2) || "0.00"}</td>
                      <td>₹{t.tax?.toFixed(2) || "0.00"}</td>
                      <td>₹{t.total?.toFixed(2) || "0.00"}</td>
                      <td>{t.paymentMethod}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center" }}>
                      No ledger entries found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default LedgerReport;

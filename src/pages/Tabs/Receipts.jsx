import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchClinicReceipts,
  printReceiptPdf,
} from "../../redux/Slices/patientsBillingSlice";

const getTodayDateString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const Receipts = () => {
  const dispatch = useDispatch();

  const receiptsResponse = useSelector(
    (state) => state.patientBilling.receipts
  );
  const status = useSelector((state) => state.patientBilling.receiptsStatus);
  const error = useSelector((state) => state.patientBilling.receiptsError);
  const printStatus = useSelector((state) => state.patientBilling.printStatus);
  const printError = useSelector((state) => state.patientBilling.printError);

  const receiptsList = receiptsResponse.bills || [];

  const [startDate, setStartDate] = useState(getTodayDateString());
  const [endDate, setEndDate] = useState(getTodayDateString());

useEffect(() => {
  dispatch(
    fetchClinicReceipts({
      startDate,
      endDate,
    })
  );
}, [dispatch, startDate, endDate]);


  const filteredBills = useMemo(() => {
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (start) start.setHours(0, 0, 0, 0);
    if (end) end.setHours(23, 59, 59, 999);

    if (!start && !end) return receiptsList;

    return receiptsList.filter((t) => {
      const billDate = new Date(t.createdAt);
      const after = start ? billDate >= start : true;
      const before = end ? billDate <= end : true;
      return after && before;
    });
  }, [receiptsList, startDate, endDate]);

  const isLoading = status === "loading";
  const isFailed = status === "failed";
  const isPrinting = printStatus === "loading";

  const handlePrintReceipt = (bill) => {
    const billId = bill._id;
    if (printError) dispatch({ type: "patientBilling/resetPrintState" });

    dispatch(printReceiptPdf({ billId }))
      .unwrap()
      .catch((err) => console.error("PDF error:", err));
  };

  /* --------------------------------------------------------------------- */
  /* Loading / Printing overlay */
  /* --------------------------------------------------------------------- */
  if (isLoading || isPrinting) {
    return (
      <div className="card">
        <h2 className="section-title">Receipts</h2>
        <p className="loading-msg">
          {isPrinting
            ? "Generating PDF for printing..."
            : "Loading receipts..."}
        </p>
        <style jsx>{`
          .card {
            --bg: #fff;
            --primary: #186476;
            --accent: #3fa3b9;
            --shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
            background: var(--bg);
            border-radius: 18px;
            box-shadow: var(--shadow);
            padding: 2rem;
            max-width: 900px;
            margin: 0 auto;
            text-align: center;
          }
          .section-title {
            font-size: 1.8rem;
            font-weight: 600;
            color: var(--primary);
            margin-bottom: 1rem;
          }
          .loading-msg {
            color: var(--primary);
            font-weight: 600;
          }
        `}</style>
      </div>
    );
  }

  /* --------------------------------------------------------------------- */
  /* Main UI */
  /* --------------------------------------------------------------------- */
  return (
    <>
      <style jsx>{`
        :root {
          --bg: #fff;
          --card-bg: #fafafa;
          --primary: #186476;
          --accent: #3fa3b9;
          --danger: #dc3545;
          --border: #e6f2f7;
          --shadow-sm: 0 4px 12px rgba(0, 0, 0, 0.06);
          --shadow-md: 0 8px 20px rgba(0, 0, 0, 0.12);
          --radius: 12px;
          --gap: 1.5rem;
        }

        .card {
          background: var(--card-bg);
          border-radius: var(--radius);
          box-shadow: var(--shadow-sm);
          padding: 2rem;
          max-width: 960px;
          margin: 2rem auto;
          position: relative;
          overflow: hidden;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .card:hover {
          transform: translateY(-6px);
          box-shadow: var(--shadow-md);
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          background: linear-gradient(90deg, #1d9ad6, #44c2f5);
          transform: scaleX(0);
          transform-origin: left;
          transition: transform 0.4s ease;
        }

        .card:hover::before {
          transform: scaleX(1);
        }

        .section-title {
          font-size: 1.9rem;
          font-weight: 600;
          color: var(--primary);
          margin-bottom: 0.5rem;
          position: relative;
        }

        .section-title::after {
          content: "";
          position: absolute;
          bottom: -6px;
          left: 0;
          width: 60px;
          height: 3px;
          background: var(--accent);
          border-radius: 2px;
        }

        .error-msg {
          background: #ffe6e6;
          color: var(--danger);
          padding: 0.75rem 1rem;
          border-radius: 8px;
          margin-bottom: 1rem;
          text-align: center;
          font-weight: 600;
        }

        /* ---------- Filter Bar ---------- */
        .filter-bar {
          display: flex;
          flex-wrap: wrap;
          gap: var(--gap);
          align-items: flex-end;
          margin-bottom: 1.5rem;
        }

        .filter-group {
          display: flex;
          flex-direction: column;
          min-width: 160px;
        }

        .filter-group label {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--primary);
          margin-bottom: 0.35rem;
        }

        .filter-group input {
          padding: 0.55rem 0.75rem;
          border: 1.5px solid var(--accent);
          border-radius: 6px;
          font-size: 1rem;
          transition: border-color 0.2s;
        }

        .filter-group input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(24, 100, 118, 0.15);
        }

        .apply-btn {
          align-self: flex-end;
          padding: 0.55rem 1.2rem;
          background: var(--primary);
          color: #fff;
          border: none;
          border-radius: 6px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }

        .apply-btn:hover {
          background: var(--accent);
        }

        /* ---------- Desktop Table ---------- */
        .desktop-table {
          width: 100%;
          border-collapse: collapse;
          background: var(--bg);
          border-radius: var(--radius);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }

        .desktop-table thead {
          background: var(--primary);
          color: #fff;
          position: sticky;
          top: 0;
          z-index: 1;
        }

        .desktop-table th {
          padding: 1rem;
          text-align: center;
          font-weight: 600;
        }

        .desktop-table td {
          padding: 0.9rem 0.75rem;
          text-align: center;
          border-bottom: 1px solid var(--border);
          color: #2c3e50;
        }


        .print-link {
          background: none;
          border: none;
          color: var(--primary);
          text-decoration: underline;
          font-size: 0.95rem;
          cursor: pointer;
          transition: color 0.2s;
        }

        .print-link:hover {
          color: var(--accent);
        }

        .print-link:disabled {
          color: #95a5a6;
          cursor: not-allowed;
          text-decoration: none;
        }

        .no-data {
          text-align: center;
          padding: 2rem;
          color: #7f8c8d;
          font-style: italic;
        }

        /* ---------- Mobile Card List ---------- */
        .mobile-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .mobile-card {
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 1rem;
          box-shadow: var(--shadow-sm);
        }

        .mobile-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.4rem;
          font-size: 0.95rem;
        }

        .mobile-label {
          font-weight: 600;
          color: var(--primary);
        }

        .mobile-value {
          color: #2c3e50;
        }

        @media (max-width: 768px) {
          .desktop-table {
            display: none;
          }
          .mobile-list {
            display: flex;
          }
          .filter-bar {
            justify-content: center;
          }
          .apply-btn {
            width: 100%;
          }
        }

        @media (min-width: 769px) {
          .mobile-list {
            display: none;
          }
        }
      `}</style>

      <div className="card">
        <h2 className="section-title">Receipts</h2>

        {isFailed && (
          <div className="error-msg">Error fetching receipts: {error}</div>
        )}

        {printError && (
          <div className="error-msg">Print Error: {printError}</div>
        )}

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filter-group">
            <label htmlFor="startDate">Start Date</label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label htmlFor="endDate">End Date</label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          {/* Optional explicit Apply button (you can keep the live filter) */}
          {/* <button className="apply-btn" onClick={() => {}}>
            Apply
          </button> */}
        </div>

        {/* Desktop Table */}
        <table className="desktop-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Patient</th>
              <th>UHID</th>
              <th>Total</th>
              <th>Receipt</th>
            </tr>
          </thead>
          <tbody>
            {filteredBills.length > 0 ? (
              filteredBills.map((t) => {
                const patientName = t.patientId
                  ? `${t.patientId.firstName || ""} ${
                      t.patientId.lastName || ""
                    }`.trim()
                  : "Unknown";
                const patientUhid = t.uhid || t.patientId?.uhid || "N/A";
               const date = new Date(t.createdAt).toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

                const totalAmount = t.totalAmount || 0;

                return (
                  <tr key={t._id}>
                    <td>{date}</td>
                    <td>{patientName}</td>
                    <td>{patientUhid}</td>
                    <td>₹{totalAmount.toFixed(2)}</td>
                    <td>
                      <button
                        className="print-link"
                        onClick={() => handlePrintReceipt(t)}
                        disabled={isPrinting}
                        aria-label={`Print receipt for ${patientName}`}
                      >
                        View / Print
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={5} className="no-data">
                  {isFailed
                    ? "Please check connection or authentication."
                    : "No receipts match the selected filters."}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Mobile Card List */}
        <div className="mobile-list">
          {filteredBills.length > 0 ? (
            filteredBills.map((t) => {
             const patientName = t.patientId
  ? `${t.patientId.firstName || ""} ${t.patientId.lastName || ""}`.trim()
  : "Unknown";

              const patientUhid = t.uhid || t.patientId?.uhid || "N/A";
              const date = new Date(t.createdAt).toLocaleDateString();
              const totalAmount = t.totalAmount || 0;

              return (
                <div key={t._id} className="mobile-card">
                  <div className="mobile-row">
                    <span className="mobile-label">Date</span>
                    <span className="mobile-value">{date}</span>
                  </div>
                  <div className="mobile-row">
                    <span className="mobile-label">Patient</span>
                    <span className="mobile-value">{patientName}</span>
                  </div>
                  <div className="mobile-row">
                    <span className="mobile-label">UHID</span>
                    <span className="mobile-value">{patientUhid}</span>
                  </div>
                  <div className="mobile-row">
                    <span className="mobile-label">Total</span>
                    <span className="mobile-value">
                      ₹{totalAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="mobile-row" style={{ marginTop: "0.75rem" }}>
                    <button
                      className="print-link"
                      onClick={() => handlePrintReceipt(t)}
                      disabled={isPrinting}
                      style={{ fontWeight: "600" }}
                    >
                      View / Print
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="no-data">
              {isFailed
                ? "Please check connection or authentication."
                : "No receipts match the selected filters."}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Receipts;

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchFinanceSummary } from "../../redux/Slices/patientsBillingSlice";
import { FaSackDollar } from "react-icons/fa6";

const FinanceSummary = () => {
  const dispatch = useDispatch();

  const [range, setRange] = useState("daily");

  const {
    dailyIncome,
    dailyExpenses,
    monthlyIncome,
    yearlyIncome,
    monthlyExpenses,
    yearlyExpenses,
    weeklyIncome,
    weeklyExpenses
  } = useSelector((state) => state.patientBilling.financeSummary);

  const status = useSelector((state) => state.patientBilling.summaryStatus);
  const error = useSelector((state) => state.patientBilling.summaryError);

  const isLoading = status === "loading";

  useEffect(() => {
    dispatch(fetchFinanceSummary({ range }));
  }, [range, dispatch]);

  return (
    <>
      <style jsx>{`
        .page-container {
          padding: 40px 20px;
          max-width: 1200px;
          margin: auto;
          font-family: "Segoe UI", sans-serif;
          animation: fadeIn 0.5s ease-in-out;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .page-title-box {
          text-align: center;
          margin-bottom: 35px;
        }

        .title-icon {
          font-size: 3.8rem;
          color: #0284b7;
          animation: float 2s infinite ease-in-out;
          display: inline-block;
        }

        .page-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-top: 12px;
          color: #034f6d;
          letter-spacing: 0.5px;
        }

        @keyframes float {
          0% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
          100% {
            transform: translateY(0);
          }
        }

        /* Filter Bar */
        .filter-box {
          display: flex;
          gap: 15px;
          justify-content: center;
          margin-bottom: 25px;
          flex-wrap: wrap;
          padding: 15px;
          background: #f0faff;
          border-radius: 14px;
          border: 1px solid #cbe8f5;
        }

        .filter-select,
        .filter-input {
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #bcdff0;
          font-size: 1rem;
          outline: none;
          background: #f8fcff;
          transition: 0.3s ease;
        }

        .filter-select:focus,
        .filter-input:focus {
          border-color: #0284b7;
          box-shadow: 0 0 6px rgba(2, 132, 183, 0.4);
        }

        .filter-btn {
          padding: 10px 24px;
          background: #0284b7;
          color: #fff;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 600;
          transition: 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .filter-btn::after {
          content: "";
          position: absolute;
          width: 0;
          height: 100%;
          top: 0;
          left: 0;
          background: rgba(255, 255, 255, 0.2);
          transition: 0.4s;
        }

        .filter-btn:hover::after {
          width: 100%;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 22px;
          margin-top: 20px;
        }

        .summary-box {
          background: linear-gradient(145deg, #ffffff, #e8f8ff);
          border-radius: 18px;
          padding: 30px 25px;
          text-align: center;
          border: 1px solid #dff2fb;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .summary-box::before {
          content: "";
          position: absolute;
          top: -60%;
          left: -60%;
          width: 200%;
          height: 200%;
          background: radial-gradient(
            circle,
            rgba(2, 132, 183, 0.12),
            transparent 70%
          );
          transform: scale(0);
          transition: 0.4s ease;
          border-radius: 50%;
        }

        .summary-box:hover::before {
          transform: scale(1);
        }

        .summary-box:hover {
          transform: translateY(-6px) scale(1.02);
          box-shadow: 0 10px 32px rgba(0, 0, 0, 0.15);
        }

        .label-text {
          font-size: 1.15rem;
          font-weight: 600;
          color: #0a5773;
        }

        .value-text {
          margin-top: 8px;
          font-size: 2rem;
          font-weight: 700;
          color: #0b7ea6;
          letter-spacing: 0.5px;
        }

        .loading-text,
        .error-text {
          text-align: center;
          margin-top: 25px;
          font-weight: 600;
        }

        .loading-text {
          color: #0b7ea6;
        }

        .error-text {
          color: #d9534f;
        }
      `}</style>

      <div className="page-container">
        {/* Title */}
        <div className="page-title-box">
          <div className="title-icon">
            <FaSackDollar />
          </div>
          <h1 className="page-title">Finance Summary Dashboard</h1>
        </div>

        {/* 🔍 Filter Bar (UI unchanged below this) */}
        <div className="filter-box">
          <select
            className="filter-select"
            value={range}
            onChange={(e) => setRange(e.target.value)}
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        {/* Loading/Error */}
        {isLoading && (
          <p className="loading-text">Fetching financial data...</p>
        )}
        {status === "failed" && <p className="error-text">Error: {error}</p>}

        {/* Cards (Same UI as before) */}
        {!isLoading && status !== "failed" && (
          <div className="summary-grid">
            {/* DAILY */}
            {range === "daily" && (
              <>
                <div className="summary-box">
                  <p className="label-text">Daily Collection</p>
                  <p className="value-text">
                    ₹{dailyIncome?.toFixed(2) || "0.00"}
                  </p>
                </div>
                <div className="summary-box">
                  <p className="label-text">Daily Expenses</p>
                  <p className="value-text">
                    ₹{dailyExpenses?.toFixed(2) || "0.00"}
                  </p>
                </div>
              </>
            )}

            {range === "weekly" && (
              <>
                <div className="summary-box">
                  <p className="label-text">Weekly Collection</p>
                  <p className="value-text">
                    ₹{weeklyIncome?.toFixed(2) || "0.00"}
                  </p>
                </div>
                <div className="summary-box">
                  <p className="label-text">Weekly Expenses</p>
                  <p className="value-text">
                    ₹{weeklyExpenses?.toFixed(2) || "0.00"}
                  </p>
                </div>
              </>
            )}

            {/* MONTHLY */}
            {range === "monthly" && (
              <>
                <div className="summary-box">
                  <p className="label-text">Monthly Income</p>
                  <p className="value-text">
                    ₹{monthlyIncome?.toFixed(2) || "0.00"}
                  </p>
                </div>

                <div className="summary-box">
                  <p className="label-text">Monthly Expenses</p>
                  <p className="value-text">
                    ₹{monthlyExpenses?.toFixed(2) || "0.00"}
                  </p>
                </div>
              </>
            )}

            {/* YEARLY */}
            {range === "yearly" && (
              <>
                <div className="summary-box">
                  <p className="label-text">Yearly Income</p>
                  <p className="value-text">
                    ₹{yearlyIncome?.toFixed(2) || "0.00"}
                  </p>
                </div>

                <div className="summary-box">
                  <p className="label-text">Yearly Expenses</p>
                  <p className="value-text">
                    ₹{yearlyExpenses?.toFixed(2) || "0.00"}
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default FinanceSummary;

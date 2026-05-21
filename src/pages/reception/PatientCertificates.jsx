

// [Change Nov 17, 2025] Updated PatientCertificates.jsx with Dropdown Filter
import React, { useState, useEffect } from "react";
import { FaPrint, FaCalendarAlt, FaSearch } from "react-icons/fa";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchPatientCertificates,
  generateCertificatePdf,
} from "../../redux/Slices/receptionSlice";

const formatDate = (isoString) => {
  if (!isoString) return "N/A";
  try {
    return new Date(isoString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch (e) {
    return "Invalid Date";
  }
};

const PatientCertificates = ({
  clinicId,
  patientId,
  patientName,
  showDialog,
}) => {
  const dispatch = useDispatch();
  const receptionState = useSelector((state) => state.reception);

  // [Change Nov 17, 2025] New local states for filtering
  const [filter, setFilter] = useState(""); // Stores 'day', 'week', 'month'
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [type,setType]=useState("")

  const usePatientSpecific = !!patientId;

  const certificates = usePatientSpecific
    ? receptionState.patientCertificates
    : receptionState.certificates;
  const loading = usePatientSpecific
    ? receptionState.patientCertificatesLoading
    : receptionState.certificatesLoading;
  const error = usePatientSpecific
    ? receptionState.patientCertificatesError
    : receptionState.certificatesError;

  const { pdfGenerationLoading, pdfGenerationError } = receptionState;

  const [printingId, setPrintingId] = useState(null);

  // [Change Nov 17, 2025] Function to encapsulate fetch logic with filters
  const fetchCertificatesData = (isManualSearch = false) => {
    if (!clinicId) return;

    // Determine which date/filter parameters to use
    // If a quick filter is selected, date ranges are ignored in the payload
    const currentFilter = filter;
    const currentStartDate = isManualSearch ? startDate : "";
    const currentEndDate = isManualSearch ? endDate : "";

    const payload = {
      clinicIdArg: clinicId,
      filter: currentFilter,
      startDate: currentStartDate,
      endDate: currentEndDate,
    };

    if (usePatientSpecific && patientId) {
      dispatch(fetchPatientCertificatesByPatientId({ ...payload, patientId }));
    } else {
      dispatch(fetchPatientCertificates(payload));
    }
  };

  // [Change Nov 17, 2025] Dynamic fetch logic, hooks into filter state changes
  useEffect(() => {
    // Auto-fetch when quick filters change, or when initially loading (if no dates are set)
    if (filter || (!startDate && !endDate)) {
      fetchCertificatesData();
    }
  }, [clinicId, patientId, usePatientSpecific, filter, dispatch]);

  // Handle change on the Period dropdown
  const handlePeriodFilterChange = (e) => {
    const newFilter = e.target.value;
    setFilter(newFilter);
    setStartDate(""); // Clear date range when quick filter is selected
    setEndDate("");
    // The useEffect hook handles the dispatch
  };

  // Handle click on Date Range search button
  const handleDateRangeSearch = () => {
    if (startDate && endDate) {
      setFilter(""); // Clear quick filter
      // Dispatch immediately with date range
      fetchCertificatesData(true);
    } else {
      showDialog(
        "Warning",
        "Both Start Date and End Date are required for range search.",
        "warning"
      );
    }
  };

  const handlePrint = async (certificateId, certificateType) => {
    setPrintingId(certificateId);
    console.log("certificateType",certificateType)

    if (pdfGenerationError) dispatch({ type: "reception/clearPatientError" });

    try {
      const result = await dispatch(
        generateCertificatePdf({ certificateId, certificateType,type })
      ).unwrap();

      const blob = result.blob;

      if (blob) {
        const pdfUrl = window.URL.createObjectURL(blob);
        window.open(pdfUrl, "_blank");
        setTimeout(() => window.URL.revokeObjectURL(pdfUrl), 1000);

        showDialog(
          "PDF Generated",
          `Certificate (${certificateType}) ready for download/print.`,
          "success"
        );
      } else {
        throw new Error("Received empty response for PDF.");
      }
    } catch (err) {
      const errorMessage =
        err?.message ||
        pdfGenerationError ||
        "Failed to generate printable certificate.";
      showDialog("Print Error", errorMessage, "error");
    } finally {
      setPrintingId(null);
    }
  };

  const certificatesToDisplay = certificates;

  if (loading) {
    return (
      <div
        className="message"
        style={{
          margin: "20px",
          backgroundColor: "#e6f2f7",
          color: "#186476",
          textAlign: "center",
        }}
      >
        Loading certificates...
      </div>
    );
  }



  const CERT_TYPE_LABELS = {
  post: "Fit to Resume Duty",
  "school-college": "School / College Certificate",
  fitness: "Medical Fitness Certificate",
  "pregnancy-maternity": "Maternity Certificate",
  leave: "Medical Leave Certificate",
  recover: "Covid Recovery Certificate",
  travel: "Travel Certificate",
  insurance: "Insurance Certificate",
  surgical: "Surgical Certificate",
  pre: "Pre-Operative Fitness Certificate",
  illness: "Illness Certificate",
  vaccin: "Vaccination Certificate",
  hospital: "Hospitalization Certificate",
};


  return (
    <>
      <style jsx>{`
        .filter-controls {
          display: flex;
          gap: 15px;
          margin-bottom: 25px;
          align-items: center;
          flex-wrap: wrap;
          padding: 15px;
          background: #e6f2f7;
          border-radius: 8px;
        }
        .filter-controls select {
          padding: 8px 15px;
          border-radius: 6px;
          border: 1px solid #186476;
          background: #fff;
          color: #186476;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          appearance: none; /* Hide default arrow */
          background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23186476%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-6.5%200-12.8%202.8-17%207.8-4.5%205.3-4.9%2012.7-1%2018.5l133%20163.6c5.1%206.5%2012.8%209.6%2020.6%209.6s15.5-3%2020.6-9.6l133-163.6c3.9-5.8%203.5-13.2-1-18.5z%22%2F%3E%3C%2Fsvg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          background-size: 10px;
          padding-right: 30px;
        }
        .date-range-group {
          display: flex;
          gap: 10px;
          align-items: center;
        }
        .date-range-group input[type="date"] {
          padding: 8px;
          border: 1px solid #ccc;
          border-radius: 4px;
        }
        .search-btn {
          background: #025b84 !important;
          color: white !important;
          border: 1px solid #025b84 !important;
          padding: 8px 15px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
        }
        .card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
          padding: 28px;
          max-width: 900px;
          margin: 20px auto;
        }
        .section-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: #025b84;
          border-bottom: 2px solid #e6f2f7;
          padding-bottom: 6px;
          margin-bottom: 20px;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        .th,
        .td {
          border: 1px solid #e6f2f7;
          padding: 12px;
          text-align: left;
        }
        .th {
          background: #186476;
          color: white;
          font-weight: 600;
        }
        .td {
          color: #2c3e50;
        }
        .print-btn {
          padding: 8px 12px;
          border-radius: 6px;
          border: none;
          background: #2e7d32;
          color: white;
          cursor: pointer;
          font-weight: 600;
          transition: background-color 0.3s, transform 0.1s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .print-btn:hover {
          background: #1b5e20;
        }
        .print-btn:disabled {
          background: #ccc;
          cursor: not-allowed;
        }
        .no-data {
          text-align: center;
          padding: 30px;
          color: #7f8c8d;
          font-size: 1.1rem;
          background-color: #f4f7f9;
          border-radius: 8px;
        }
      `}</style>

      <div className="card">
        <h2 className="section-title">
          📄 Certificates{" "}
          {/* {patientName ? `for: ${patientName}` : `(Clinic View)`} */}
        </h2>

        {/* [Change Nov 17, 2025] Filter Controls Section with Dropdown */}
        <div className="filter-controls">
          <FaCalendarAlt style={{ color: "#186476", fontSize: "1.2rem" }} />

          {/* Quick Filter Dropdown */}
          <select value={filter} onChange={handlePeriodFilterChange}>
            <option value="">-- Filter by Period --</option>
            <option value="daily">Day-wise</option>
            <option value="weekly">Week-wise</option>
            <option value="monthly">Month-wise</option>
          </select>

          <span style={{ margin: "0 5px", color: "#777" }}>OR</span>

          {/* Date Range Filters */}
          <div className="date-range-group">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setFilter(""); // Clear quick filter
              }}
              placeholder="Start Date"
            />
            to
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setFilter(""); // Clear quick filter
              }}
              placeholder="End Date"
            />
            <button
              className="search-btn"
              onClick={handleDateRangeSearch}
              disabled={!startDate || !endDate}
            >
              <FaSearch /> Search
            </button>
          </div>
        </div>

        {error && (
          <div
            className="message error"
            style={{ color: "red", textAlign: "center" }}
          >
            {error}
          </div>
        )}

        {pdfGenerationError && (
          <div
            className="message error"
            style={{
              color: "red",
              textAlign: "center",
              marginBottom: "15px",
              padding: "10px",
              border: "1px solid red",
            }}
          >
            PDF Error: {pdfGenerationError}
          </div>
        )}

        {certificatesToDisplay.length === 0 ? (
          <div className="no-data">No certificates found.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th className="th">S.No</th>
                <th className="th">Patient Name</th>
                <th className="th">Type</th>
                {/* <th className="th">Diagnosis/Reason</th> */}
                <th className="th">Issue Date</th>
                <th className="th">Action</th>
              </tr>
            </thead>
            <tbody>
              {certificatesToDisplay.map((cert, index) => (
                <motion.tr
                  key={cert._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="hover:bg-gray-50"
                >
                  <td className="td">{index + 1}</td>
                  <td className="td font-semibold">{cert.name}</td>
                <td className="td font-medium">
  {CERT_TYPE_LABELS[cert.type] || cert.type}
</td>

                  {/* <td className="td">{cert.details?.diagnosis || "N/A"}</td> */}
                  <td className="td">{formatDate(cert.issueDate)}</td>
                  <td className="td">
                    <button
                      className="print-btn"
                      onClick={() => {
                         setType(cert?.type)
                        handlePrint(cert._id, cert.type)}}
                      disabled={printingId === cert._id || pdfGenerationLoading}
                    >
                      {printingId === cert._id ||
                      (printingId && pdfGenerationLoading) ? (
                        <>
                          <FaPrint className="animate-spin" /> Generating...
                        </>
                      ) : (
                        <>
                          <FaPrint /> Print/Download
                        </>
                      )}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default PatientCertificates;

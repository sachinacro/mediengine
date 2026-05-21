// src/pages/reception/Appointments.jsx
import React, { useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchDailyCalendar,
  fetchWeeklyCalendar,
  deleteAppointment,
} from "../../redux/Slices/receptionSlice";
import {
  startConsultation,
  markAppointmentNotArrived,
  // markAppointmentArrived,
  updateAppointmentStatus,
  startPendingReportConsultation,
  markAppointmentArrival,
} from "../../redux/Slices/appointmentsSlice";

const formatLocalDate = (isoString) => {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return isoString;
  }
};

// const toYYYYMMDD = (d) => {
//   if (!d) return new Date().toISOString().slice(0, 10);
//   if (typeof d === "string" && d.length === 10) return d;
//   const dt = new Date(d);
//   return dt.toISOString().slice(0, 10);
// };
const toYYYYMMDD = (d) => {
  const date = d ? new Date(d) : new Date();

  // ✅ Convert to IST manually
  const istOffset = 330; // minutes
  const istTime = new Date(date.getTime() + istOffset * 60 * 1000);

  return istTime.toISOString().slice(0, 10);
};


const Appointments = ({
  clinicId: clinicIdProp,
  appointments: propsAppointments = [],
  calendarView,
  setCalendarView,
  selectedDate,
  setSelectedDate,
  showDialog,
}) => {
  const dispatch = useDispatch();
  const { startingPendingReport } = useSelector((s) => s.appointments || {});
  // const markingNotArrived = useSelector((s) => s.appointments);
  const handleSkip = async (appointmentId) => {
    if (!clinicId) return;

    try {
      await dispatch(
        markAppointmentNotArrived({ appointmentId, clinicId }),
      ).unwrap();

      // 🔥 Auto-refresh appointments list
      loadCalendar();
    } catch (err) {
      showDialog("Error", err.message || "Failed to skip appointment", "error");
    }
  };

  const [openMenuId, setOpenMenuId] = useState(null);
  // const [arrivalStepId, setArrivalStepId] = useState(null);
  const [arrivalSelectedId, setArrivalSelectedId] = useState(null);

  // Clinic ID Logic
  const clinicIdFromStorage = localStorage.getItem("clinicId");
  const auth = useSelector((s) => s.auth || {});
  const clinicIdFromAuth = auth?.clinic?.id || auth?.user?.clinicId || null;
  const clinicId = clinicIdProp || clinicIdFromStorage || clinicIdFromAuth;

  // Calendar Data from Redux
  const {
    dailyCalendar = [],
    weeklyCalendar = [],
    calendarLoading,
    calendarError,
    weeklyLoading,
    weeklyError,
  } = useSelector((s) => s.reception || {});

  // Only Next Patient State
  const { starting, startError } = useSelector((s) => s.appointments || {});

  const appointmentsFromRedux =
    calendarView === "weekly" ? weeklyCalendar : dailyCalendar;

  let appointments = [];
  // prefer passed-in propsAppointments when available
  if (Array.isArray(propsAppointments) && propsAppointments.length > 0) {
    appointments = propsAppointments;
  } else if (Array.isArray(appointmentsFromRedux)) {
    appointments = appointmentsFromRedux;
  } else {
    appointments = [];
  }

  // ⬇️ ADD THIS BLOCK RIGHT HERE

  const safeDate = toYYYYMMDD(selectedDate);

  // search state (client-side, debounced)
  const [todayIST, setTodayIST] = useState(() => {
  const now = new Date();
  const ist = new Date(now.getTime() + 330 * 60000);
  return ist.toISOString().slice(0, 10);
});

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const debounceRef = useRef(null);
  const DEBOUNCE_MS = 300;
  
useEffect(() => {
  const interval = setInterval(() => {
    const now = new Date();
    const ist = new Date(now.getTime() + 330 * 60000);
    const currentISTDate = ist.toISOString().slice(0, 10);

    setTodayIST((prev) => {
      if (prev !== currentISTDate) {
        return currentISTDate; // 🔥 midnight hit
      }
      return prev;
    });
  }, 10 * 1000); // har 10 sec check

  return () => clearInterval(interval);
}, []);
useEffect(() => {
  if (todayIST !== selectedDate) {
    setSelectedDate(todayIST);
    setCalendarView("daily");
  }
}, [todayIST]);


  // debounce search input
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedTerm(searchTerm.trim());
    }, DEBOUNCE_MS);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchTerm]);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  // filteredAppointments must be defined after debouncedTerm exists
  const filteredAppointments = useMemo(() => {
    if (!debouncedTerm) return appointments;
    const q = debouncedTerm.toLowerCase();

    return appointments.filter((a) => {
      const patient = a.patientId || {};
      const name = `${patient.firstName || ""} ${patient.lastName || ""}`
        .toLowerCase()
        .trim();

      const apptId = (a.appointmentId || "").toLowerCase();
      const token = String(a.tokenNumber || "").toLowerCase();
      const uhid = (patient.uhid || "").toLowerCase();

      return (
        name.includes(q) ||
        apptId.includes(q) ||
        token.includes(q) ||
        uhid.includes(q)
      );
    });
  }, [appointments, debouncedTerm]);

  const isSearchActive = debouncedTerm.length > 0;

  // Load Calendar
  const loadCalendar = () => {
    if (!clinicId) return;
    const payload = { date: safeDate, clinicId };
    if (calendarView === "weekly") {
      dispatch(fetchWeeklyCalendar(payload));
    } else {
      dispatch(fetchDailyCalendar(payload));
    }
  };

  useEffect(() => {
    loadCalendar();
  }, [clinicId, safeDate, calendarView, dispatch]);

  const isLoading =
    calendarView === "weekly" ? !!weeklyLoading : !!calendarLoading;
  const error = calendarView === "weekly" ? weeklyError : calendarError;

  // Call Next Patient Only
  const handleStartConsultation = async () => {
    if (!clinicId) {
      showDialog("Error", "Clinic ID missing!", "error");
      return;
    }

    try {
      const result = await dispatch(startConsultation({ clinicId })).unwrap();
      const token = result.nextPatient.patientName || "Unknown";
      console.log("token", token);
      showDialog("Success", `Next Patient Name is: ${token}`, "success");
      loadCalendar();
    } catch (err) {
      showDialog(
        "Error",
        err.message || "Failed to call next patient",
        "error",
      );
    }
  };

  const handleArrived = async (appointmentId) => {
    if (!clinicId) return;

    try {
      await dispatch(
        markAppointmentArrival({
          appointmentId,
          clinicId,
          status: "arrived",
        }),
      ).unwrap();

      showDialog("Success", "Patient marked as ARRIVED", "success");
      loadCalendar();
    } catch (err) {
      showDialog(
        "Error",
        err?.message || "Failed to mark patient arrived",
        "error",
      );
    }
  };

  const handleLateArrived = async (appointmentId) => {
    if (!clinicId) return;

    try {
      await dispatch(
        markAppointmentArrival({
          appointmentId,
          clinicId,
          status: "late-arrived",
        }),
      ).unwrap();

      showDialog("Success", "Patient marked as LATE ARRIVED", "success");
      loadCalendar();
    } catch (err) {
      showDialog(
        "Error",
        err?.message || "Failed to mark late arrival",
        "error",
      );
    }
  };

  const handleStatusChange = async (appointmentId, status) => {
    if (!clinicId) return;

    try {
      await dispatch(
        updateAppointmentStatus({ appointmentId, clinicId, status }),
      ).unwrap();

      showDialog(
        "Success",
        `Status updated to ${status.toUpperCase()}`,
        "success",
      );

      loadCalendar(); // refresh
    } catch (err) {
      showDialog("Error", err || "Failed to update status", "error");
    }
  };

  const handlePendingReportConsult = async (appointmentId) => {
    if (!clinicId) return;

    try {
      await dispatch(
        startPendingReportConsultation({ clinicId, appointmentId }),
      ).unwrap();

      showDialog(
        "Success",
        "Patient sent back to consultation for pending reports",
        "success",
      );

      loadCalendar(); // refresh list
    } catch (err) {
      showDialog(
        "Error",
        err?.message || "Failed to start pending report consultation",
        "error",
      );
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!clinicId) return;

    try {
      await dispatch(deleteAppointment({ appointmentId, clinicId })).unwrap();

      showDialog("Success", "Appointment cancelled successfully", "success");

      loadCalendar(); // 🔥 refresh list
    } catch (err) {
      showDialog(
        "Error",
        err?.message || "Failed to cancel appointment",
        "error",
      );
    }
  };

  const menuBtnStyle = (color) => ({
    width: "100%",
    padding: "10px 14px",
    border: "none",
    background: "transparent",
    textAlign: "left",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 500,
    color,
  });

  return (
    <>
      <style jsx>{`
        .card {
          background: #ffffff;
          padding: 24px;
          border-radius: 12px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
          margin-bottom: 24px;
          font-family:
            system-ui,
            -apple-system,
            sans-serif;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 12px;
        }
        .section-title {
          font-size: 22px;
          font-weight: 700;
          color: #1a1a1a;
          margin: 0;
        }
        .action-buttons {
          display: flex;
          gap: 12px;
        }
        .btn {
          padding: 11px 20px;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14.5px;
          cursor: pointer;
          background: #007bff;
          color: #fff;
          box-shadow: 0 2px 8px rgba(0, 123, 255, 0.25);
          transition: all 0.2s;
        }
        .btn:hover:not(:disabled) {
          background: #0056b3;
          transform: translateY(-1px);
        }
        .btn:disabled {
          background: #6c757d;
          cursor: not-allowed;
        }
        .calendar-toggle {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        .tab-button {
          padding: 10px 20px;
          border-radius: 8px;
          border: 1.5px solid #d1d5db;
          background: #fff;
          color: #4b5563;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.2s;
        }
        .tab-button.active {
          background: #186476;
          color: #fff;
          border-color: #186476;
        }
        .input {
          padding: 10px 12px;
          border-radius: 8px;
          border: 1.5px solid #d1d5db;
          font-size: 14px;
          background: #f9fafb;
          min-width: 160px;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          
          font-size: 14px;
        }
        .th {
          background: #f1f5f9;
          padding: 14px 12px;
          text-align: left;
          font-weight: 600;
          color: #374151;
          border-bottom: 2px solid #e2e8f0;
        }
        .td {
          padding: 12px;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: middle;
        }
        .token {
          font-weight: 700;
          font-family: "Courier New", monospace;
          color: #186476;
        }
        .appointment-id {
          font-family: "Courier New", monospace;
          font-size: 13px;
          color: #1e40af;
          background: #ebf8ff;
          padding: 4px 8px;
          border-radius: 6px;
        }
        .patient-name {
          font-weight: 600;
          color: #1f2937;
        }
        .uhid {
          font-size: 12px;
          color: #6b7280;
          margin-top: 2px;
        }
        .status-badge {
          padding: 5px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
        }
        .status-waiting {
          background: #fef3c7;
          color: #92400e;
        }
        .status-in_consultation {
          background: #dbeafe;
          color: #1e40af;
        }
        .status-completed {
          background: #d1fae5;
          color: #065f46;
        }
        .status-default {
          background: #e5e7eb;
          color: #4b5563;
        }
        .loading,
        .error-msg,
        .call-error {
          padding: 14px;
          border-radius: 8px;
          text-align: center;
          margin: 12px 0;
          font-size: 14.5px;
        }
        .loading {
          background: #dbeafe;
          color: #1e40af;
        }
        .error-msg {
          background: #fee2e2;
          color: #991b1b;
        }
        .call-error {
          background: #fef3c7;
          color: #92400e;
        }
        .empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #6b7280;
          font-style: italic;
        }
        @media (max-width: 768px) {
          .header {
            flex-direction: column;
            align-items: stretch;
          }
          .action-buttons {
            justify-content: center;
            margin-top: 12px;
          }
          .calendar-toggle {
            flex-direction: column;
            align-items: stretch;
          }
          .tab-button,
          .input {
            width: 100%;
            text-align: center;
          }
          .table {
            display: block;
            overflow-x: auto;
            white-space: nowrap;
          }
        }
        .table-wrapper {
          max-height: 420px; /* adjust height if needed */
          overflow-y: auto; /* vertical scroll */
          overflow-x: auto; /* horizontal scroll safety */
          border: 1px solid #e5e7eb;
          border-radius: 8px;
        }

        
          
      `}</style>

      <div className="card">
        {/* Header - Only Call Next Patient */}
        <div className="header">
          <h2 className="section-title">Appointments & Queue</h2>
          {/* <div className="action-buttons">
            <button
              className="btn"
              onClick={handleStartConsultation}
              disabled={starting}
            >
              {starting ? "Calling..." : "Start Consultation"}
            </button>
          </div> */}
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {/* SEARCH BAR */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                border: "1.5px solid #d1d5db",
                borderRadius: "8px",
                padding: "6px 8px",
                background: "#fff",
              }}
            >
              <input
                type="search"
                placeholder="Search by name, appointment ID, token or UHID"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  border: "none",
                  outline: "none",
                  padding: "8px",
                  fontSize: "14px",
                  background: "transparent",
                  minWidth: "200px",
                }}
              />
              {searchTerm && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setDebouncedTerm("");
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "18px",
                    padding: "0 6px",
                  }}
                >
                  ×
                </button>
              )}
            </div>

            {/* START BUTTON */}
            <div className="action-buttons">
              <button
                className="btn"
                onClick={handleStartConsultation}
                disabled={starting}
              >
                {starting ? "Calling..." : "Start Consultation"}
              </button>
            </div>
          </div>
        </div>

        {/* Tabs + Date Picker */}
        <div className="calendar-toggle">
          <button
            className={`tab-button ${calendarView === "daily" ? "active" : ""}`}
            onClick={() => setCalendarView("daily")}
          >
            Daily View
          </button>
          <button
            className={`tab-button ${
              calendarView === "weekly" ? "active" : ""
            }`}
            onClick={() => setCalendarView("weekly")}
          >
            Weekly View
          </button>
          <input
            type="date"
            className="input"
            value={safeDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setCalendarView("daily");
            }}
          />
        </div>

        {/* Loading & Errors */}
        {isLoading && <div className="loading">Loading appointments...</div>}
        {error && <div className="error-msg">Error: {error}</div>}
        {startError && (
          <div className="call-error">
            Failed to call next patient:{" "}
            {startError.message || "Please try again"}
          </div>
        )}

        {/* Appointments Table */}
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th className="th">S.No</th>
                <th className="th">Appointment ID</th>
                <th className="th">Patient</th>
                <th className="th">Date</th>
                <th className="th">Time</th>
                <th className="th">Status</th>
                <th className="th">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((a) => {
                  const patient = a.patientId || {};
                  const status = (a.status || "").toString().toLowerCase();
                  const isArrivalDone =
                    status === "arrived" || status === "late-arrived";
                  const canShowMenu = [
                    "not-arrived",
                    "arrived",
                    "late-arrived",
                    "waiting",
                    "emergency",
                    "consulted-pending-reports",
                  ].includes(status);
                  const statusClass =
                    status === "waiting"
                      ? "status-waiting"
                      : status === "in_consultation"
                        ? "status-in_consultation"
                        : status === "completed"
                          ? "status-completed"
                          : "status-default";

                  const apptId =
                    a.appointmentId || a.id || a.tokenNumber || "—";

                  return (
                    <tr
                      key={a._id || a.id || a.tokenNumber}
                      style={
                        isSearchActive
                          ? {
                              background: "#e3f2fd",
                              // borderLeft: "4px solid #1976d2",
                            }
                          : {}
                      }
                    >
                      <td className="td">
                        <span className="token">
                          #
                          {String(a.tokenNumber || a.token || "—").padStart(
                            3,
                            "0",
                          )}
                        </span>
                      </td>
                      <td className="td">
                        <span className="appointment-id">{apptId}</span>
                      </td>
                      <td className="td">
                        <div className="patient-name">
                          {`${patient.firstName || ""} ${
                            patient.lastName || ""
                          }`.trim() || "Unknown"}
                        </div>
                        {patient.uhid && (
                          <div className="uhid">({patient.uhid})</div>
                        )}
                      </td>
                      <td className="td">
                        {formatLocalDate(a.date || safeDate)}
                      </td>
                      <td className="td">{a.time || a.slot || "—"}</td>
                      <td className="td">
                        <span className={`status-badge ${statusClass}`}>
                          {status ? status.replace(/_/g, " ") : "Scheduled"}
                        </span>
                      </td>
                      <td className="td" style={{ position: "relative" }}>
                        {canShowMenu && (
                          <>
                            {/* MENU ICON */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId(
                                  openMenuId === a._id ? null : a._id,
                                );
                              }}
                              style={{
                                background: "transparent",
                                border: "none",
                                fontSize: "20px",
                                cursor: "pointer",
                                padding: "4px 8px",
                              }}
                            >
                              ⋮
                            </button>

                            {/* MENU */}
                            {openMenuId === a._id && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                  position: "absolute",
                                  right: "8px",
                                  top: "34px",
                                  background: "#fff",
                                  borderRadius: "10px",
                                  boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                                  border: "1px solid #e5e7eb",
                                  zIndex: 9999,
                                  minWidth: "180px",
                                  overflow: "hidden",
                                }}
                              >
                                {/* ===== CASE 1: ARRIVAL NOT DONE ===== */}
                                {!isArrivalDone && status === "not-arrived" && (
                                  <>
                                    <button
                                      onClick={async () => {
                                        await handleArrived(a._id);
                                        setOpenMenuId(null);
                                      }}
                                      style={menuBtnStyle("#16a34a")}
                                    >
                                      ✅ Arrived
                                    </button>

                                    <button
                                      onClick={async () => {
                                        await handleLateArrived(a._id);
                                        setOpenMenuId(null);
                                      }}
                                      style={menuBtnStyle("#f59e0b")}
                                    >
                                      ⏰ Late Arrived
                                    </button>
                                  </>
                                )}

                                {/* ===== CASE 2: ARRIVAL DONE ===== */}
                                {isArrivalDone && (
                                  <>
                                    <button
                                      onClick={() => {
                                        handleStatusChange(a._id, "emergency");
                                        setOpenMenuId(null);
                                      }}
                                      style={menuBtnStyle("#dc2626")}
                                    >
                                      🚨 Emergency
                                    </button>

                                    <button
                                      onClick={() => {
                                        handleStatusChange(a._id, "waiting");
                                        setOpenMenuId(null);
                                      }}
                                      style={menuBtnStyle("#2563eb")}
                                    >
                                      ⏳ Waiting
                                    </button>
                                    <button
                                      onClick={async () => {
                                        await handleCancelAppointment(a._id);
                                        setOpenMenuId(null);
                                      }}
                                      style={menuBtnStyle("#991b1b")}
                                    >
                                      ❌ Cancel Appointment
                                    </button>
                                  </>
                                )}

                                {/* ===== WAITING (ONLY CANCEL) ===== */}
                                {(status === "waiting" ||
                                  status === "emergency") && (
                                  <button
                                    onClick={async () => {
                                      await handleCancelAppointment(a._id);
                                      setOpenMenuId(null);
                                    }}
                                    style={menuBtnStyle("#991b1b")}
                                  >
                                    ❌ Cancel Appointment
                                  </button>
                                )}

                                {/* ===== AGAIN CONSULT ===== */}
                                {status === "consulted-pending-reports" && (
                                  <button
                                    onClick={() => {
                                      handlePendingReportConsult(a._id);
                                      setOpenMenuId(null);
                                    }}
                                    style={menuBtnStyle("#059669")}
                                  >
                                    🔄 Again Consult
                                  </button>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state">
                    {clinicId
                      ? isLoading
                        ? "Loading appointments..."
                        : "No appointments for selected date"
                      : "Please select a clinic"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default Appointments;

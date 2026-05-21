// src/pages/reception/Dashboard.jsx
import React from "react";

/**
 * extractAppointments
 * - Tries multiple common shapes that APIs return.
 * - Returns a non-empty array of appointments when found.
 * - If API explicitly indicates zero (count:0/total:0) or returns an empty array,
 *   it returns [] and does NOT spam console.warn.
 * - If nothing matches, returns [].
 */
const extractAppointments = (data) => {
  if (data === null || data === undefined) return [];

  // If top-level is a number or boolean, treat as empty
  if (typeof data === "number" || typeof data === "boolean") return [];

  // If object explicitly indicates zero items, treat as empty
  if (
    typeof data === "object" &&
    (data.count === 0 || data.total === 0 || data.length === 0)
  ) {
    return [];
  }

  const candidates = [
    data.appointments,
    data.data?.appointments,
    data.daily?.appointments,
    data.daily?.slots,
    data.slots,
    data.items,
    data.schedule,
    data.list,
  ];

  for (const arr of candidates) {
    if (Array.isArray(arr) && arr.length > 0) return arr;
  }

  if (Array.isArray(data) && data.length > 0) return data;

  // If we get here, nothing useful found. Return empty array silently.
  return [];
};

// small helper to safely render token with padding
const formatToken = (val) => {
  if (val === undefined || val === null || val === "") return "—";
  const s = String(val);
  // if it's numeric-like, pad to 3
  if (!Number.isNaN(Number(s))) return s.padStart(3, "0");
  return s;
};

// robust rendering for a single queue item (handles multiple shapes)
const renderQueueItemContents = (item) => {
  // token may be in tokenNumber, token, id, _id (not ideal), appointmentId
  const token =
    item?.tokenNumber ??
    item?.token ??
    (item?.id && (typeof item.id === "number" || typeof item.id === "string")
      ? item.id
      : undefined) ??
    item?.appointmentId ??
    undefined;

  // name may be at top-level (p.name) or inside patientId.name
  const name =
    `${item?.patientId?.firstName || ""} ${
      item?.patientId?.lastName || ""
    }`.trim() ||
    item?.patientName ||
    "Unknown Patient";

  // age, gender (optional, may not exist)
  const age = item?.age ?? item?.patientId?.age ?? "";
  const gender = item?.gender ?? item?.patientId?.gender ?? "";

  return {
    token: formatToken(token),
    name,
    age,
    gender,
  };
};

// ---------------------------------------------------------------
// Dashboard Component
// ---------------------------------------------------------------
const Dashboard = ({
  dailyCalendar, // Full calendar API response
  calendarLoading = false,
  calendarError = null,

  todayDashboard = {
    todaysPatients: 0,
    todaysAppointments: 0,
    todaysBilling: 0,
  },
  dashboardLoading = false,
  dashboardError = null,

  patients = [],
  appointments = [],
  billing = [],
  selectedDate,
  waiting = [],
  completed = [],
  emergency = [],
  consultedPendingReports = [],
  handleUpdatePatientStatus,

  // NEW PROPS
  todayAppointments = [],
  todayAppointmentsLoading = false,
  todayAppointmentsCount = 0,
}) => {
  const [waitingOpen, setWaitingOpen] = React.useState(true);
  const [emergencyOpen, setEmergencyOpen] = React.useState(true);
  const [completedOpen, setCompletedOpen] = React.useState(true);
  const [consultedPendingOpen, setConsultedPendingOpen] = React.useState(true);

  // --- Extract Appointments from Calendar API (only non-empty arrays) ---
  const apiAppointments = extractAppointments(dailyCalendar);
  const apiCount = Array.isArray(apiAppointments) ? apiAppointments.length : 0;

  // --- Local Fallback Counts ---
  const localTodayCount = (appointments || []).filter(
    (a) => a.date === selectedDate,
  ).length;
  const localBillingToday = (billing || [])
    .filter((b) => b.date === selectedDate)
    .reduce((sum, b) => sum + (b.amount - (b.discount || 0)), 0);

  // --- Final Display Values with Priority: API → Local ---
  /*const displayPatients = dashboardLoading
    ? "…"
    : (todayDashboard?.todaysPatients ?? 0) > 0
    ? todayDashboard.todaysPatients
    : patients.length;
    */
  const displayPatients = dashboardLoading
    ? "…"
    : todayDashboard?.todaysPatients !== undefined
      ? todayDashboard.todaysPatients
      : 0; // ← Hamesha API ya 0, kabhi patients.length nahi!

  const displayAppointments = calendarLoading
    ? "…"
    : apiCount > 0
      ? apiCount
      : (todayDashboard?.todaysAppointments ?? 0) > 0
        ? todayDashboard.todaysAppointments
        : localTodayCount;

  const displayBilling = dashboardLoading
    ? "…"
    : (todayDashboard?.todaysBilling ?? 0) > 0
      ? parseInt(todayDashboard.todaysBilling)
      : parseInt(localBillingToday || 0);

  // --- Status Messages ---
  const getAppointmentStatusMessage = () => {
    if (calendarLoading) {
      return (
        <div className="api-status api-loading">Loading appointments…</div>
      );
    }
    if (calendarError) {
      return (
        <div className="api-status api-error">
          Using local data (API failed)
        </div>
      );
    }
    if (apiCount > 0 && localTodayCount > 0 && apiCount !== localTodayCount) {
      return (
        <div
          className="api-status"
          style={{ background: "#e8f5e9", color: "#2e7d32" }}
        >
          Synced ({apiCount}) – local: {localTodayCount}
        </div>
      );
    }
    return null;
  };

  const getStatsStatusMessage = () => {
    if (dashboardLoading) {
      return <div className="api-status api-loading">Loading stats…</div>;
    }
    if (dashboardError) {
      return <div className="api-status api-error">Using local data</div>;
    }
    return null;
  };

  return (
    <>
      <style jsx>{`
        .overview-card {
          display: inline-block;
          width: 220px;
          padding: 15px;
          margin: 10px;
          background: #186476;
          color: #fff;
          border-radius: 8px;
          text-align: center;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s;
        }
        .overview-card:hover {
          transform: translateY(-3px);
        }

        .queue-container {
          display: flex;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .queue-card {
          flex: 1;
          min-width: 220px;
          background: #fff;
          padding: 15px;
          border-radius: 8px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
        }

        .queue-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #f0f0f0;
        }

        .queue-item:last-child {
          border-bottom: none;
        }

        .token-badge {
          display: inline-block;
          min-width: 56px;
          text-align: center;
          font-weight: 700;
        }

        .patient-info {
          flex: 1;
          margin-left: 12px;
          text-align: left;
        }

        .patient-meta {
          color: #666;
          font-size: 0.85rem;
        }

        .section-title {
          margin-top: 30px;
          text-align: center;
          font-size: 20px;
          font-weight: bold;
          color: #333;
        }

        .status-button {
          padding: 5px 10px;
          margin-left: 10px;
          border-radius: 4px;
          border: none;
          cursor: pointer;
          color: #fff;
          font-weight: bold;
          transition: all 0.3s;
        }
        .status-button:hover {
          transform: scale(1.05);
          opacity: 0.9;
        }

        .btn-done {
          background: #28a745;
        }
        .btn-update {
          background: #ffc107;
          color: #000;
        }
        .btn-urgent {
          background: #dc3545;
        }

        .api-status {
          margin: 8px 0 0;
          padding: 6px;
          border-radius: 6px;
          font-size: 0.85rem;
          text-align: center;
        }
        .api-loading {
          background: #e3f2fd;
          color: #1976d2;
        }
        .api-error {
          background: #ffebee;
          color: #c62828;
        }

        @media (max-width: 768px) {
          .overview-card {
            width: 100%;
            margin: 10px 0;
          }
          .queue-container {
            flex-direction: column;
          }
        }
      `}</style>

      <div>
        {/* ==================== OVERVIEW CARDS ==================== */}
        <div style={{ textAlign: "center" }}>
          {/* Today's Patients */}
          <div className="overview-card">
            New Patients
            <br />
            <strong style={{ fontSize: "1.8rem" }}>{displayPatients}</strong>
            {getStatsStatusMessage()}
          </div>

          {/* Today’s Appointments */}
          <div className="overview-card">
            Today’s Appointments
            <br />
            <strong style={{ fontSize: "1.8rem" }}>
              {displayAppointments}
            </strong>
            {getAppointmentStatusMessage()}
          </div>

          {/* Total Billing */}
          <div className="overview-card">
            Today's Billing Count
            <br />
            <strong style={{ fontSize: "1.6rem" }}>{displayBilling}</strong>
            {getStatsStatusMessage()}
          </div>
        </div>

        {/* ==================== PATIENT QUEUE ==================== */}
        <h2 className="section-title">Patient Queue</h2>
        <div className="queue-container">
          {/* 1. Waiting - Collapsible */}
          <div className="queue-card">
            <h3
              onClick={() => setWaitingOpen(!waitingOpen)}
              style={{
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                margin: "0 0 10px 0",
                paddingBottom: "8px",
                borderBottom: "2px solid #e0e0e0",
              }}
            >
              <span>Waiting ({(waiting || []).length})</span>
              <span style={{ fontSize: "1.4rem", color: "#186476" }}>
                {waitingOpen ? "−" : "+"}
              </span>
            </h3>

            {waitingOpen && (
              <div>
                {waiting && waiting.length > 0 ? (
                  waiting.slice(0, 3).map((p, idx) => {
                    const { token, name, age, gender } =
                      renderQueueItemContents(p);
                    return (
                      <div className="queue-item" key={p._id ?? p.id ?? idx}>
                        <div className="token-badge">#{token}</div>
                        <div className="patient-info">
                          <div>{name}</div>
                          <div className="patient-meta">
                            {age ? `${age}y` : ""}
                            {age && gender ? ", " : ""} {gender || ""}
                          </div>
                        </div>
                        {/* <button
                          className="status-button btn-done"
                          onClick={() =>
                            handleUpdatePatientStatus &&
                            handleUpdatePatientStatus(p, "completed")
                          }
                        >
                          Mark Done
                        </button> */}
                      </div>
                    );
                  })
                ) : (
                  <p style={{ color: "#999", fontStyle: "italic" }}>
                    No patients waiting
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 2. Emergency - Collapsible */}
          <div className="queue-card">
            <h3
              onClick={() => setEmergencyOpen(!emergencyOpen)}
              style={{
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                margin: "0 0 10px 0",
                paddingBottom: "8px",
                borderBottom: "2px solid #e0e0e0",
                color: "#d32f2f",
              }}
            >
              <span>Emergency ({(emergency || []).length})</span>
              <span style={{ fontSize: "1.4rem", color: "#d32f2f" }}>
                {emergencyOpen ? "−" : "+"}
              </span>
            </h3>

            {emergencyOpen && (
              <div>
                {emergency && emergency.length > 0 ? (
                  emergency.slice(0, 3).map((p, idx) => {
                    const { token, name } = renderQueueItemContents(p);
                    return (
                      <div className="queue-item" key={p._id ?? p.id ?? idx}>
                        <div className="token-badge">#{token}</div>
                        <div className="patient-info">
                          <div>{name}</div>
                        </div>
                        {/* <button className="status-button btn-urgent">
                          Urgent
                        </button> */}
                      </div>
                    );
                  })
                ) : (
                  <p style={{ color: "#999", fontStyle: "italic" }}>
                    No emergency patients
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 2.5 Consulted – Pending Reports */}
          <div className="queue-card">
            <h3
              onClick={() => setConsultedPendingOpen(!consultedPendingOpen)}
              style={{
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                margin: "0 0 10px 0",
                paddingBottom: "8px",
                borderBottom: "2px solid #e0e0e0",
                color: "#6f42c1",
              }}
            >
              <span>
                Review Patient ({(consultedPendingReports || []).length})
              </span>
              <span style={{ fontSize: "1.4rem", color: "#6f42c1" }}>
                {consultedPendingOpen ? "−" : "+"}
              </span>
            </h3>

            {consultedPendingOpen && (
              <div>
                {consultedPendingReports &&
                consultedPendingReports.length > 0 ? (
                  consultedPendingReports
                    .slice(0,3)
                    .map((p, idx) => {
                      const { token, name, age, gender } =
                        renderQueueItemContents(p);
                      return (
                        <div className="queue-item" key={p._id ?? p.id ?? idx}>
                          <div className="token-badge">#{token}</div>
                          <div className="patient-info">
                            <div>{name}</div>
                            <div className="patient-meta">
                              {age ? `${age}y` : ""}
                              {age && gender ? ", " : ""} {gender || ""}
                            </div>
                          </div>
                          {/* <span
                          style={{
                            background: "#6f42c1",
                            color: "white",
                            padding: "6px 12px",
                            borderRadius: "20px",
                            fontSize: "0.75rem",
                            fontWeight: "bold",
                          }}
                        >
                          Reports Pending
                        </span> */}
                        </div>
                      );
                    })
                ) : (
                  <p style={{ color: "#999", fontStyle: "italic" }}>
                    No pending reports
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 3. Completed - Collapsible */}
          <div className="queue-card">
            <h3
              onClick={() => setCompletedOpen(!completedOpen)}
              style={{
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                margin: "0 0 10px 0",
                paddingBottom: "8px",
                borderBottom: "2px solid #e0e0e0",
                color: "#2e7d32",
              }}
            >
              <span>Completed ({(completed || []).length})</span>
              <span style={{ fontSize: "1.4rem", color: "#2e7d32" }}>
                {completedOpen ? "−" : "+"}
              </span>
            </h3>

            {completed
              .slice(-3) // last 3 completed
              .reverse() // newest first
              .map((p, idx) => {
                const { token, name, age, gender } = renderQueueItemContents(p);

                return (
                  <div className="queue-item" key={p._id ?? p.id ?? idx}>
                    <div className="token-badge">#{token}</div>
                    <div className="patient-info">
                      <div>{name}</div>
                      <div className="patient-meta">
                        {age ? `${age}y` : ""}
                        {age && gender ? ", " : ""} {gender || ""}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* ==================== LIVE APPOINTMENTS LIST ==================== */}
        {/* Only render Live block if API actually returned appointments (non-empty) and not loading */}
        {Array.isArray(apiAppointments) &&
          apiAppointments.length > 0 &&
          !calendarLoading && (
            <>
              <h2 className="section-title">
                Today’s Appointments (Live) • {(todayAppointments || []).length}{" "}
                patients
              </h2>

              {todayAppointmentsLoading ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "40px",
                    color: "#186476",
                    fontSize: "1.1rem",
                  }}
                >
                  Loading appointments…
                </div>
              ) : !todayAppointments || todayAppointments.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "60px 20px",
                    color: "#666",
                    background: "#f8f9fa",
                    borderRadius: "12px",
                    fontSize: "1.1rem",
                    fontStyle: "italic",
                  }}
                >
                  No appointments scheduled for today
                </div>
              ) : (
                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e0e0e0",
                    borderRadius: "12px",
                    padding: "16px",
                    maxHeight: "520px",
                    overflowY: "auto",
                    boxShadow: "0 4px 12px rgba(179, 153, 153, 0.05)",
                  }}
                >
                  {todayAppointments.map((apt) => {
                    const patient = apt.patientId || apt.patient || {};
                    console.log("patient", patient);
                    const token = apt.tokenNumber
                      ? String(apt.tokenNumber).padStart(3, "0")
                      : "—";
                    const time = apt.time || apt.slot || "—";
                    const status = (apt.status || "waiting").toLowerCase();

                    const statusColor =
                      status === "completed"
                        ? "#28a745"
                        : status === "in-consultation" ||
                            status === "in consultation"
                          ? "#ffc107"
                          : status === "emergency"
                            ? "#ff0000d2"
                            : status === "waiting"
                              ? "#17a2b8"
                              : "#6c757d";

                    const statusText = status
                      .replace(/-/g, " ")
                      .replace("in consultation", "In Consultation")
                      .replace("waiting", "Waiting")
                      .replace("completed", "Completed");

                    return (
                      <div
                        key={apt._id || apt.id}
                        style={{
                          padding: "16px 0",
                          borderBottom: "1px solid #f0f0f0",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                          }}
                        >
                          <div
                            style={{
                              background: "#186476",
                              color: "white",
                              width: "48px",
                              height: "48px",
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: "bold",
                              fontSize: "1.2rem",
                              flexShrink: 0,
                            }}
                          >
                            {token}
                          </div>

                          {/* <div>
                            <div
                              style={{
                                fontWeight: "600",
                                fontSize: "1.15rem",
                                color: "#1a1a1a",
                              }}
                            >
                              {patient.name || "Unknown Patient"}
                            </div>
                            <div style={{ fontSize: "0.9rem", color: "#555" }}>
                              {patient.age ? `${patient.age}y` : ""}
                              {patient.age && patient.gender ? " • " : " "}
                              {patient.gender || ""}{" "}
                              {time !== "—" ? `• ${time}` : ""}
                            </div>
                          </div> */}
                          <div>
                            <div
                              style={{
                                fontWeight: "600",
                                fontSize: "1.15rem",
                                color: "#1a1a1a",
                                display: "flex",
                                gap: "8px",
                                alignItems: "center",
                              }}
                            >
                              <span>
                                {`${patient.firstName || ""} ${
                                  patient.lastName || ""
                                }`.trim() || "Unknown Patient"}
                              </span>

                              {/* Category badge (shows only when category exists) */}
                              {patient.category ? (
                                <span
                                  style={{
                                    background: "#eef2ff",
                                    color: "#1e40af",
                                    padding: "4px 8px",
                                    borderRadius: "12px",
                                    fontSize: "0.75rem",
                                    fontWeight: "600",
                                    textTransform: "capitalize",
                                  }}
                                >
                                  {patient.category}
                                </span>
                              ) : null}
                            </div>

                            <div style={{ fontSize: "0.9rem", color: "#555" }}>
                              {patient.age ? `${patient.age} ${patient.ageUnit}` : ""}
                              {patient.age && patient.gender ? " • " : " "}
                              {patient.gender || ""}{" "}
                              {time !== "—" ? `• ${time}` : ""}
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            background: statusColor,
                            color: "white",
                            padding: "8px 16px",
                            borderRadius: "30px",
                            fontSize: "0.85rem",
                            fontWeight: "bold",
                            textTransform: "capitalize",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                          }}
                        >
                          {statusText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
      </div>
    </>
  );
};

export default Dashboard;

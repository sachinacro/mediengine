// import React, { useEffect, useMemo, useCallback } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { fetchOrCreateFeedbackQR } from "../../redux/Slices/backupSlice";
// import { MdQrCode } from "react-icons/md";

// export default function FeedbackQRDisplay() {
//   const dispatch = useDispatch();

//   // ------------------ CLINIC ID ------------------
//   const authClinicId = useSelector((state) => state.auth?.clinic?.id);
//   const localClinicId = localStorage.getItem("selectedClinicId");

//   const clinicId = useMemo(
//     () => authClinicId || localClinicId,
//     [authClinicId, localClinicId]
//   );

//   // ------------------ REDUX STATE ------------------
//   const { feedbackQRUrl, qrLoading, qrError } = useSelector(
//     (state) => state.backup
//   );

//   // --------------- FETCH ONCE ONLY -----------------
//   const handleFetchQR = useCallback(() => {
//     if (!clinicId) return;

//     // Do NOT fetch if already loaded
//     if (feedbackQRUrl) return;

//     // Do NOT fetch if loading
//     if (qrLoading) return;

//     dispatch(fetchOrCreateFeedbackQR(clinicId));
//   }, [dispatch, clinicId, feedbackQRUrl, qrLoading]);

//   // Fetch QR only on first load
//   useEffect(() => {
//     if (clinicId && !feedbackQRUrl) {
//       handleFetchQR();
//     }
//   }, [clinicId]);

//   // ------------------ STYLES ------------------
//   const buttonStyle = {
//     padding: "10px 15px",
//     background: "#28a745",
//     color: "white",
//     border: "none",
//     borderRadius: "6px",
//     fontWeight: "600",
//     cursor: qrLoading ? "not-allowed" : "pointer",
//     opacity: qrLoading ? 0.7 : 1,
//     marginTop: "10px",
//   };

//   // ------------------ UI ------------------
//   if (qrLoading && !feedbackQRUrl) {
//     return (
//       <div style={{ textAlign: "center", padding: "20px" }}>
//         Loading QR Code...
//       </div>
//     );
//   }

//   return (
//     <div
//       style={{
//         padding: "20px",
//         background: "white",
//         borderRadius: "12px",
//         boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
//       }}
//     >
//       <h3
//         style={{
//           borderBottom: "1px solid #eee",
//           paddingBottom: "10px",
//           marginBottom: "20px",
//           color: "#2c3e50",
//         }}
//       >
//         Patient Feedback QR Code
//       </h3>

//       {qrError && (
//         <div
//           style={{
//             color: "red",
//             padding: "10px",
//             background: "#ffebee",
//             borderRadius: "5px",
//             marginBottom: "15px",
//           }}
//         >
//           {qrError}
//         </div>
//       )}

//       {feedbackQRUrl ? (
//         <div style={{ textAlign: "center" }}>
//           <p style={{ color: "#555" }}>
//             Scan this code to leave feedback instantly.
//           </p>

//           <div
//             style={{
//               margin: "20px auto",
//               width: "200px",
//               height: "200px",
//               border: "5px solid #007bff",
//               borderRadius: "10px",
//               overflow: "hidden",
//             }}
//           >
//             <img
//               src={feedbackQRUrl}
//               alt="Feedback QR Code"
//               style={{ width: "100%", height: "100%", objectFit: "cover" }}
//             />
//           </div>
//         </div>
//       ) : (
//         <div
//           style={{
//             textAlign: "center",
//             padding: "40px",
//             color: "#777",
//             border: "1px dashed #ccc",
//             borderRadius: "8px",
//           }}
//         >
//           <MdQrCode size={40} style={{ marginBottom: "10px" }} />
//           <p>No QR Code found yet.</p>

//           <button onClick={handleFetchQR} style={buttonStyle} disabled={qrLoading}>
//             {qrLoading ? "Generating..." : "Generate QR Code"}
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

//CHANGE UI CLIENT BASED ON FEEDBACK

import React, { useEffect, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MdQrCode } from "react-icons/md";
import { FaStar, FaRegStar, FaStarHalfAlt } from "react-icons/fa";
import {
  fetchOrCreateFeedbackQR,
  fetchFeedbackStats,
  fetchClinicFeedback, // ✅ already imported
} from "../../redux/Slices/backupSlice";

export default function FeedbackQRDisplay() {
  const dispatch = useDispatch();

  // ---------- CLINIC ID ----------
  const authClinicId = useSelector((state) => state.auth?.clinic?.id);
  const localClinicId = localStorage.getItem("selectedClinicId");

  const clinicId = useMemo(
    () => authClinicId || localClinicId,
    [authClinicId, localClinicId],
  );

  // ---------- REDUX STATE ----------
  const {
    feedbackQRUrl,
    feedbackStats,
    feedbackList, // ✅ CHANGE 1: include feedbackList
    feedbackLoading,
    feedbackError,
    qrLoading,
    qrError,
  } = useSelector((state) => state.backup);

  // ---------- FETCH QR (ONCE ONLY) ----------
  const handleFetchQR = useCallback(() => {
    if (!clinicId) return;
    if (feedbackQRUrl || qrLoading) return;
    dispatch(fetchOrCreateFeedbackQR(clinicId));
  }, [dispatch, clinicId, feedbackQRUrl, qrLoading]);

  useEffect(() => {
    if (!clinicId) return;

    if (!feedbackQRUrl) {
      handleFetchQR();
    }

    dispatch(fetchFeedbackStats(clinicId));
    dispatch(fetchClinicFeedback(clinicId)); // ✅ CHANGE 2: fetch all feedback
  }, [clinicId, feedbackQRUrl, handleFetchQR, dispatch]);

  // ---------- RATING UI LOGIC ----------
  const rating = feedbackStats?.avgRating ?? 0;
  const totalFeedback = feedbackStats?.totalFeedback ?? 0;

  let ratingColor = "#e8f5e9";
  let ratingTextColor = "#1b5e20";
  let ratingLabel = "Excellent";
  let ratingSubtitle = "Patients are very happy with your care.";

  if (rating >= 4.5) {
    ratingColor = "#e3f2fd";
    ratingTextColor = "#0d47a1";
    ratingLabel = "Outstanding";
    ratingSubtitle = "You’re delivering outstanding patient experience.";
  } else if (rating >= 4) {
    ratingColor = "#e8f5e9";
    ratingTextColor = "#1b5e20";
    ratingLabel = "Great";
    ratingSubtitle = "Most patients are very satisfied.";
  } else if (rating >= 3) {
    ratingColor = "#fff8e1";
    ratingTextColor = "#ff6f00";
    ratingLabel = "Good";
    ratingSubtitle = "There’s room for improvement.";
  } else if (rating > 0) {
    ratingColor = "#ffebee";
    ratingTextColor = "#b71c1c";
    ratingLabel = "Needs Attention";
    ratingSubtitle = "Consider reviewing recent patient feedback.";
  } else {
    ratingColor = "#f5f5f5";
    ratingTextColor = "#616161";
    ratingLabel = "No Feedback Yet";
    ratingSubtitle = "Ask patients to scan the QR and share feedback.";
  }

  // Amazon-style stars for overall rating
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating - fullStars >= 0.25 && rating - fullStars < 0.75;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  // ---------- UI ----------
  if (qrLoading && !feedbackQRUrl) {
    return (
      <div style={{ textAlign: "center", padding: "20px" }}>
        Loading QR Code...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "20px",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
      }}
    >
      <h3
        style={{
          borderBottom: "1px solid #eee",
          paddingBottom: "10px",
          marginBottom: "20px",
          color: "#005c70",
          fontWeight: 600,
        }}
      >
        Patient Feedback QR Code
      </h3>

      {qrError && (
        <div
          style={{
            color: "red",
            padding: "10px",
            background: "#ffebee",
            borderRadius: "5px",
            marginBottom: "15px",
          }}
        >
          Unable to load QR. Please try again.
        </div>
      )}

      {feedbackQRUrl ? (
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#555" }}>
            Scan this code to leave feedback instantly.
          </p>

          <div
            style={{
              margin: "20px auto",
              width: "220px",
              height: "220px",
              border: "4px solid #0D6EFD",
              borderRadius: "14px",
              padding: "20px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              background: "white",
            }}
          >
            <img
              src={feedbackQRUrl}
              alt="Feedback QR Code"
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
        </div>
      ) : (
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            color: "#777",
            border: "1px dashed #ccc",
            borderRadius: "8px",
          }}
        >
          <MdQrCode size={40} style={{ marginBottom: "10px" }} />
          <p>No QR Code found yet.</p>

          <button
            onClick={handleFetchQR}
            style={{
              padding: "10px 15px",
              background: "#28a745",
              color: "white",
              border: "none",
              borderRadius: "6px",
              fontWeight: "600",
              cursor: qrLoading ? "not-allowed" : "pointer",
              opacity: qrLoading ? 0.7 : 1,
              marginTop: "10px",
            }}
            disabled={qrLoading}
          >
            {qrLoading ? "Generating..." : "Generate QR Code"}
          </button>
        </div>
      )}

      {/* ---------- RATING CARD ---------- */}
      <div style={{ marginTop: "24px" }}>
        {feedbackLoading && (
          <p style={{ textAlign: "center", marginTop: "12px" }}>
            Loading feedback...
          </p>
        )}

        {feedbackError && (
          <p style={{ textAlign: "center", marginTop: "12px", color: "red" }}>
            {feedbackError}
          </p>
        )}

        <div
          style={{
            marginTop: "10px",
            padding: "16px 18px",
            borderRadius: "12px",
            background: ratingColor,
          }}
        >
          {/* Title + stars row (Amazon style) */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <span
              style={{
                fontWeight: 600,
                fontSize: "15px",
                color: "#111",
              }}
            >
              Patient reviews
            </span>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <div style={{ display: "flex", color: "#f59b24" }}>
                {Array.from({ length: fullStars }).map((_, idx) => (
                  <FaStar key={`full-${idx}`} />
                ))}

                {hasHalfStar && <FaStarHalfAlt />}

                {Array.from({ length: emptyStars }).map((_, idx) => (
                  <FaRegStar key={`empty-${idx}`} />
                ))}
              </div>

              <span style={{ fontSize: "14px", color: "#111" }}>
                {rating > 0 ? rating.toFixed(1) : "0.0"} out of 5
              </span>
            </div>
          </div>

          {/* Total feedback count */}
          <div
            style={{ fontSize: "12px", color: "#555", marginBottom: "10px" }}
          >
            {totalFeedback} rating{totalFeedback === 1 ? "" : "s"}
          </div>

          {/* Bottom: big score + bar + subtitle */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
            }}
          >
            {/* Left: Big Rating */}
            <div
              style={{
                minWidth: "70px",
                textAlign: "center",
                padding: "10px 8px",
                borderRadius: "10px",
                background: "rgba(255, 255, 255, 0.7)",
                boxShadow: "0 1px 4px rgba(0,0,0,0.07)",
              }}
            >
              <div
                style={{
                  fontSize: "26px",
                  fontWeight: 700,
                  color: ratingTextColor,
                }}
              >
                {rating > 0 ? rating.toFixed(1) : "-"}
              </div>
              <div
                style={{ fontSize: "11px", color: "#777", marginTop: "2px" }}
              >
                / 5.0
              </div>
              <div style={{ fontSize: "14px", marginTop: "4px" }}>⭐</div>
            </div>

            {/* Right: bar + subtitle */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  width: "100%",
                  height: "8px",
                  borderRadius: "999px",
                  background: "rgba(0,0,0,0.06)",
                  overflow: "hidden",
                  marginBottom: "6px",
                }}
              >
                <div
                  style={{
                    width: `${(rating / 5) * 100}%`,
                    height: "100%",
                    borderRadius: "999px",
                    background:
                      rating >= 4
                        ? "#2ecc71"
                        : rating >= 3
                          ? "#f1c40f"
                          : "#e74c3c",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>

              <div style={{ fontSize: "12px", color: "#555" }}>
                {ratingSubtitle}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- REVIEWS LIST (from /feedback/all) ---------- */}
      <div style={{ marginTop: "24px" }}>
        <h4
          style={{
            marginBottom: "10px",
            color: "#2c3e50",
            fontWeight: 600,
            fontSize: "15px",
          }}
        >
          Recent feedback
        </h4>

        {!feedbackLoading && (!feedbackList || feedbackList.length === 0) && (
          <p style={{ fontSize: "14px", color: "#777" }}>
            No patient feedback yet.
          </p>
        )}

        {feedbackList &&
          feedbackList.map((fb) => {
            const full = Math.floor(fb.rating);
            const empty = 5 - full;

            return (
              <div
                key={fb._id}
                style={{
                  border: "1px solid #eee",
                  borderRadius: "8px",
                  padding: "10px 12px",
                  marginBottom: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "4px",
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: "14px" }}>
                    {fb.patientName || "Anonymous"}
                  </span>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <div style={{ display: "flex", color: "#f59b24" }}>
                      {Array.from({ length: full }).map((_, i) => (
                        <FaStar key={`fb-full-${fb._id}-${i}`} />
                      ))}
                      {Array.from({ length: empty }).map((_, i) => (
                        <FaRegStar key={`fb-empty-${fb._id}-${i}`} />
                      ))}
                    </div>
                    <span style={{ fontSize: "12px", color: "#555" }}>
                      {fb.rating}/5
                    </span>
                  </div>
                </div>

                {fb.comment && (
                  <div style={{ fontSize: "13px", color: "#444" }}>
                    {fb.comment}
                  </div>
                )}

                <div
                  style={{
                    fontSize: "11px",
                    color: "#999",
                    marginTop: "4px",
                  }}
                >
                  {fb.createdAt ? new Date(fb.createdAt).toLocaleString() : ""}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}

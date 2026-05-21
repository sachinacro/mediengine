
import React, { useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { submitFeedback } from "../../redux/Slices/backupSlice";
import { BsStarFill, BsStar } from "react-icons/bs";
import { toast } from "react-toastify";

const RatingInput = ({ rating, setRating }) => {
  const starStyle = {
    transition: "transform 0.2s ease, color 0.2s ease",
  };

  return (
    <div style={{ display: "flex", gap: "8px", cursor: "pointer" }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          onClick={() => setRating(star)}
          onMouseEnter={(e) => (e.target.style.transform = "scale(1.2)")}
          onMouseLeave={(e) => (e.target.style.transform = "scale(1)")}
          style={starStyle}
        >
          {star <= rating ? (
            <BsStarFill color="#ffb300" size={28} />
          ) : (
            <BsStar color="#c7c7c7" size={28} />
          )}
        </span>
      ))}
    </div>
  );
};

export default function DoctorFeedbackForm({ onSuccess }) {
  const dispatch = useDispatch();
  const { clinicId: clinicIdFromParams } = useParams();

  const backupState = useSelector((state) => state.backup);

  // -----------------------------------------------------
  // ⭐ Dynamic Clinic ID (URL Params → LocalStorage → Redux)
  // -----------------------------------------------------
  const clinicId = useMemo(() => {
    const idFromUrl = clinicIdFromParams;
    const idFromLocal = localStorage.getItem("selectedClinicId");
    const idFromRedux = backupState?.clinicId;

    const finalId = idFromUrl || idFromLocal || idFromRedux;

    if (finalId) {
      localStorage.setItem("selectedClinicId", finalId);
    }

    return finalId;
  }, [clinicIdFromParams, backupState?.clinicId]);

  const [patientName, setPatientName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const { submissionLoading, submissionError, submissionSuccess } = backupState;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!clinicId) {
      toast.error("Clinic ID is missing.");
      return;
    }
    if (rating === 0) {
      toast.warn("Rating is required.");
      return;
    }

    const result = await dispatch(
      submitFeedback({
        clinicId,
        rating,
        comment: comment.trim(),
        patientName: patientName.trim(),
      })
    );

    if (submitFeedback.fulfilled.match(result)) {
      toast.success("Feedback submitted successfully")
      setPatientName("");
      setRating(0);
      setComment("");
      if (onSuccess) onSuccess();
    }else{
      toast.error(
        result?.payload?.message || "Failed to submit feedback ❌"
      );
    }
  };

  // ---------- STYLES (same as before) ----------
  const formStyles = {
    maxWidth: "600px",
    margin: "60px auto",
    padding: "40px",
    background: "linear-gradient(135deg, #ffffff 0%, #f8faff 100%)",
    borderRadius: "18px",
    boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
    fontFamily: "'Poppins', sans-serif",
  };

  const labelStyles = {
    display: "block",
    marginBottom: "8px",
    fontWeight: 600,
    color: "#444",
    fontSize: "14px",
  };

  const inputStyles = {
    width: "100%",
    padding: "12px 14px",
    marginBottom: "22px",
    border: "1px solid #d0d7e4",
    borderRadius: "10px",
    outline: "none",
    fontSize: "14px",
    background: "#fafbfd",
  };

  const buttonStyles = {
    width: "100%",
    padding: "14px",
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "17px",
    fontWeight: "600",
    marginTop: "15px",
    boxShadow: "0 4px 12px rgba(0,123,255,0.3)",
  };

  return (
    <form style={formStyles} onSubmit={handleSubmit}>
      <h2
        style={{
          textAlign: "center",
          marginBottom: "25px",
          fontWeight: "700",
          fontSize: "26px",
          color: "#007bff",
        }}
      >
        Share Your Feedback
      </h2>

      {submissionError && (
        <div
          style={{
            background: "#fdecea",
            color: "#b71c1c",
            padding: "12px",
            marginBottom: "15px",
            borderRadius: "8px",
          }}
        >
          ❌ {submissionError}
        </div>
      )}

      {submissionSuccess && (
        <div
          style={{
            background: "#e8f5e9",
            color: "#256029",
            padding: "12px",
            marginBottom: "15px",
            borderRadius: "8px",
          }}
        >
          ✅ {submissionSuccess}
        </div>
      )}

      {!clinicId && (
        <div
          style={{
            background: "#fff4e5",
            color: "#b26a00",
            padding: "12px",
            marginBottom: "15px",
            borderRadius: "8px",
          }}
        >
          ⚠️ Clinic ID is missing.
        </div>
      )}

      <label style={labelStyles}>Rating *</label>
      <RatingInput rating={rating} setRating={setRating} />

      <label style={labelStyles}>Patient Name (Optional)</label>
      <input
        type="text"
        value={patientName}
        onChange={(e) => setPatientName(e.target.value)}
        style={inputStyles}
        placeholder="Enter your name"
      />

      <label style={labelStyles}>Comment (Optional)</label>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        style={{ ...inputStyles, minHeight: "120px" }}
        placeholder="Share your experience (optional)"
      ></textarea>

      <button disabled={submissionLoading || !clinicId} type="submit" style={buttonStyles}>
        {submissionLoading ? "Submitting..." : "Submit Feedback"}
      </button>
    </form>
  );
}

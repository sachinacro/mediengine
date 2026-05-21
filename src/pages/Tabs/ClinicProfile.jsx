import React, { useState, useEffect, useRef } from "react";
import { updateClinic } from "../../redux/Slices/clinicSlice";
import { useDispatch } from "react-redux";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { toast } from "react-toastify";
import { MdMyLocation } from "react-icons/md";
import StateCitySelect from "../../components/StateCitySelect";

const WEEKDAYS = [
  { key: "Mon", label: "Mon" },
  { key: "Tue", label: "Tue" },
  { key: "Wed", label: "Wed" },
  { key: "Thu", label: "Thu" },
  { key: "Fri", label: "Fri" },
  { key: "Sat", label: "Sat" },
  { key: "Sun", label: "Sun" },
];

const MAX_SELECTABLE_DAYS = 2;

const ClinicProfile = ({ clinicData, onSave }) => {
  const clinicNameRef = useRef(null);
  const contactNumberRef = useRef(null);
  const emailRef = useRef(null);
  const addressRef = useRef(null);
  const defaultClinicData = {
    clinicName: "",
    address: "",
    village: "",
    city: "",
    state: "",
    contactNumber: "",
    secondryNumber: "",
    email: "",
    whatsappLink: "",
    logo: null,
    // services removed
    // holidays: [{ startDate: "", endDate: "" }],

    // new normalized consultingHours: array of { days: [], startTime, endTime }
    consultingHours: [
      {
        days: [],
        slots: [{ start: "", end: "" }],
      },
    ],
    qrCodes: { payment: null, feedback: null },
    googleMapsLink: "",
  };

  const scrollToRef = (ref) => {
    if (ref?.current) {
      ref.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      ref.current.focus({ preventScroll: true });
    }
  };

  const [formData, setFormData] = useState(defaultClinicData);

  const [consultingHours, setConsultingHours] = useState([
    {
      days: [],
      slots: [{ start: "", end: "" }],
    },
  ]);

  const [logoPreview, setLogoPreview] = useState(null);
  const [paymentQrPreview, setPaymentQrPreview] = useState(null);
  const [feedbackQrPreview, setFeedbackQrPreview] = useState(null);

  const [errors, setErrors] = useState({
    clinicName: "",
    contactNumber: "",
    email: "",
    address: "",
    city: "",
    state: "",
    village: "",
  });

  const dispatch = useDispatch();
  const [saving, setSaving] = useState(false);

  // Updated state: now stores an object { url: string, isPdf: boolean }
  const [fullScreenMedia, setFullScreenMedia] = useState(null);

  const toTime = (t) => {
    if (!t) return null;
    if (t instanceof Date) return t;
    if (typeof t !== "string") return null;
    if (!t.includes(":")) return null;
    const [h, m] = t.split(":");
    const d = new Date();
    d.setHours(Number(h));
    d.setMinutes(Number(m));
    d.setSeconds(0);
    d.setMilliseconds(0);
    return isNaN(d.getTime()) ? null : d;
  };

  const formatTime = (date) => {
    if (!date) return "";
    let h = String(date.getHours()).padStart(2, "0");
    let m = String(date.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  };

  const getDayName = (date) => {
    if (!(date instanceof Date)) return "";
    return date.toLocaleDateString("en-US", { weekday: "long" });
  };

  const parseDayValue = (raw) => {
    if (!raw) return { day: null, dayName: "" };
    if (raw instanceof Date && !isNaN(raw)) {
      return { day: raw, dayName: getDayName(raw) };
    }
    const maybeDate = new Date(raw);
    if (!isNaN(maybeDate.getTime())) {
      return { day: maybeDate, dayName: getDayName(maybeDate) };
    }
    const name = String(raw).trim();
    return { day: null, dayName: name };
  };

  const localDateToIsoStartOfDay = (d) => {
    if (!d) return "";
    const date = d instanceof Date ? new Date(d) : new Date(d);
    date.setHours(0, 0, 0, 0); // local midnight
    return date.toISOString();
  };

  // ---------- Holiday helpers ----------
  const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const isBeforeToday = (isoOrDate) => {
    if (!isoOrDate) return false;
    const d =
      isoOrDate instanceof Date ? new Date(isoOrDate) : new Date(isoOrDate);
    if (isNaN(d.getTime())) return false;
    const today = startOfToday();
    d.setHours(0, 0, 0, 0);
    return d < today;
  };

  const clampStartToTodayIso = (isoOrDate) => {
    const today = startOfToday();
    return localDateToIsoStartOfDay(today);
  };
  // --------------------------------------

  const localDateToIsoEndOfDay = (d) => {
    if (!d) return "";
    const date = d instanceof Date ? new Date(d) : new Date(d);
    date.setHours(23, 59, 59, 999); // local end of day
    return date.toISOString();
  };

  const handleHolidayRangeChange = (index, start, end) => {
    const today = startOfToday();
    // clamp start to today if start < today
    let finalStart = start ? new Date(start) : null;
    let finalEnd = end ? new Date(end) : null;

    if (finalStart && finalStart < today) finalStart = today;
    // if end exists and end < today -> ignore (treat as no end)
    if (finalEnd && finalEnd < today) finalEnd = null;

    const updated = [...formData.holidays];
    updated[index] = {
      startDate: finalStart ? localDateToIsoStartOfDay(finalStart) : "",
      endDate: finalEnd ? localDateToIsoEndOfDay(finalEnd) : "",
    };
    setFormData((prev) => ({ ...prev, holidays: updated }));
  };

  const HolidayRangeInput = React.forwardRef(
    ({ value, onClick, displayValue }, ref) => {
      return (
        <input
          ref={ref}
          onClick={onClick}
          value={displayValue || value || ""}
          readOnly
          placeholder="Select Holiday"
          className="clinic-input"
          style={{
            cursor: "pointer",
            background: displayValue ? "#f0fdfa" : "#f9fcfd",
            border: displayValue ? "1.5px solid #14b8a6" : "1px solid #a9d3db",
            fontWeight: displayValue ? 600 : 500,
          }}
        />
      );
    }
  );

  const isSameDay = (d1, d2) =>
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear();

  const isToday = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const d = new Date(date);
    d.setHours(0, 0, 0, 0);

    return isSameDay(today, d);
  };

  const formatSingleDate = (date) =>
    `${date.getDate()} ${date.toLocaleString("en-US", { month: "short" })}`;

  const formatRange = (startIso, endIso) => {
    if (!startIso) return "";

    const start = new Date(startIso);
    const end = endIso ? new Date(endIso) : null;

    // ✅ ONLY TODAY (single day)
    if (!end && isToday(start)) {
      return "Today";
    }

    // ✅ SAME DAY (not today)
    if (end && isSameDay(start, end)) {
      return formatSingleDate(start);
    }

    // ✅ RANGE
    if (end) {
      return `${formatSingleDate(start)} – ${formatSingleDate(end)}`;
    }

    return formatSingleDate(start);
  };

  const parseOldHolidayString = (str) => {
    if (!str || !str.includes("-")) {
      return { startDate: "", endDate: "" };
    }
    const [s, e] = str.split("-").map((x) => x.trim());
    return {
      startDate: new Date(s).toISOString(),
      endDate: new Date(e).toISOString(),
    };
  };

  const addHolidayRange = () => {
    setFormData((prev) => ({
      ...prev,
      holidays: [...prev.holidays, { startDate: "", endDate: "" }],
    }));
  };

  const handleConsultingHoursChange = (i, field, value) => {
    const updated = [...consultingHours];
    updated[i][field] = value;

    setConsultingHours(updated);
    setFormData((prev) => ({ ...prev, consultingHours: updated }));
  };

  const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // const getRemainingDays = (consultingHours) => {
  //   const selectedDays = new Set();

  //   consultingHours.forEach((ch) => {
  //     (ch.days || []).forEach((d) => selectedDays.add(d));
  //   });

  //   return ALL_DAYS.filter((d) => !selectedDays.has(d));
  // };

  const getUsedDaysExceptCurrent = (consultingHours, currentIndex) => {
    const used = new Set();

    consultingHours.forEach((group, idx) => {
      if (idx !== currentIndex) {
        (group.days || []).forEach((d) => used.add(d));
      }
    });

    return used;
  };

  useEffect(() => {
    if (!clinicData) return;

    // =========================
    // ✅ NORMALIZE CONSULTING HOURS
    // =========================
    let normalizedConsultingHours = [
      { days: [], slots: [{ start: "", end: "" }] },
    ];

    if (
      Array.isArray(clinicData.consultingHours) &&
      clinicData.consultingHours.length > 0
    ) {
      const grouped = {};

      clinicData.consultingHours.forEach((ch) => {
        const daysKey = JSON.stringify(ch.days || []);

        if (!grouped[daysKey]) {
          grouped[daysKey] = {
            days: ch.days || [],
            slots: [],
          };
        }

        // OLD backend format → start/end
        if (ch.start && ch.end) {
          grouped[daysKey].slots.push({
            start: ch.start,
            end: ch.end,
          });
        }

        // NEW backend format → slots[]
        if (Array.isArray(ch.slots)) {
          ch.slots.forEach((s) => {
            if (s.start && s.end) {
              grouped[daysKey].slots.push({
                start: s.start,
                end: s.end,
              });
            }
          });
        }
      });

      normalizedConsultingHours = Object.values(grouped).map((g) => ({
        days: g.days,
        slots: g.slots.length ? g.slots : [{ start: "", end: "" }],
      }));
    }

    // =========================
    // ✅ SET CONSULTING HOURS STATE
    // =========================
    setConsultingHours(normalizedConsultingHours);

    // =========================
    // ✅ SET FULL FORM DATA (VERY IMPORTANT)
    // =========================
    setFormData((prev) => ({
      ...prev,

      clinicName: clinicData.clinicName || "",
      address: clinicData.address || "",
      village: clinicData.village || "", // ✅ ADD
      city: clinicData.city || "", // ✅ ADD
      state: clinicData.state || "",
      contactNumber: clinicData.contactNumber
        ? clinicData.contactNumber.replace(/^(\+91)/, "")
        : "",
      secondryNumber: clinicData.secondryNumber
        ? clinicData.secondryNumber.replace(/^(\+91)/, "")
        : "",

      email: clinicData.email || "",

      whatsappLink: clinicData.whatsappLink || "",

      googleMapsLink:
        clinicData.qrCodes?.maps || clinicData.googleMapsLink || "",
      logo: clinicData.logo,

      holidays: Array.isArray(clinicData.holidays) ? clinicData.holidays : [],

      consultingHours: normalizedConsultingHours,

      qrCodes: {
        payment: clinicData.qrCodes?.payment || null,
        feedback: clinicData.qrCodes?.feedback || null,
        maps: clinicData.qrCodes?.maps || "",
      },
    }));

    // =========================
    // ✅ IMAGE PREVIEWS
    // =========================
    setLogoPreview(clinicData.logoUrl || null);
    setPaymentQrPreview(clinicData.qrCodes?.payment || null);
    setFeedbackQrPreview(clinicData.qrCodes?.feedback || null);
  }, [clinicData]);

  useEffect(() => {
    return () => {
      if (logoPreview?.startsWith("blob:")) URL.revokeObjectURL(logoPreview);
      if (paymentQrPreview?.startsWith("blob:"))
        URL.revokeObjectURL(paymentQrPreview);
      if (feedbackQrPreview?.startsWith("blob:"))
        URL.revokeObjectURL(feedbackQrPreview);
    };
  }, [logoPreview, paymentQrPreview, feedbackQrPreview]);

  // useEffect(() => {
  //   if (consultingHours.length !== 1) return;

  //   const remaining = getRemainingDays(consultingHours);

  //   if (remaining.length > 0) {
  //     setRemainingDays(remaining);
  //     setShowHolidayPopup(true);
  //   } else {
  //     setShowHolidayPopup(false);
  //   }
  // }, [consultingHours]);

  // const handleInputChange = (e) => {
  //   const { name, value } = e.target;

  //   const numberFields = ["contactNumber"];
  //   const numberFieldsSecondry = ["secondryNumber"];

  //   // Number validation (already correct)
  //   if (numberFields.includes(name)) {
  //     if (!/^\d*$/.test(value)) return;
  //     if (value.length > 10) return;
  //   }
  //   if (numberFieldsSecondry.includes(name)) {
  //     if (!/^\d*$/.test(value)) return;
  //     if (value.length > 10) return;
  //   }

  //   // 🔥 Clinic name validation (NEW)
  //   if (name === "clinicName") {
  //     // Allow only letters + spaces
  //     if (!/^[A-Za-z\s]*$/.test(value)) return;

  //     // Max 30 characters
  //     if (value.length > 30) return;
  //   }

  //   setFormData((prev) => ({ ...prev, [name]: value }));
  // };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    if (name === "contactNumber" || name === "secondryNumber") {
      if (!/^\d*$/.test(value)) return;
      if (value.length > 10) return;
    }

    if (name === "clinicName") {
      if (!/^[A-Za-z\s]*$/.test(value)) return;
      if (value.length > 30) return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSlotTimeChange = (dayIndex, slotIndex, field, value) => {
    const updated = [...consultingHours];
    updated[dayIndex].slots[slotIndex][field] =
      value instanceof Date ? formatTime(value) : value;
    setConsultingHours(updated);
  };

  const addSlot = (dayIndex) => {
    const updated = [...consultingHours];
    updated[dayIndex].slots.push({ start: "", end: "" });
    setConsultingHours(updated);
  };

  const removeSlot = (dayIndex, slotIndex) => {
    const updated = [...consultingHours];
    updated[dayIndex].slots.splice(slotIndex, 1);
    setConsultingHours(updated);
  };

  const addConsultingHour = () => {
    setConsultingHours([
      ...consultingHours,
      { days: [], slots: [{ start: "", end: "" }] },
    ]);
  };

  // const removeConsultingHour = (i) => {
  //   setConsultingHours(consultingHours.filter((_, idx) => idx !== i));
  // };

  const removeConsultingHour = (i) => {
    const updated = consultingHours.filter((_, idx) => idx !== i);
    setConsultingHours(updated);
    setFormData((prev) => ({ ...prev, consultingHours: updated }));
  };

  // keep removeArrayItem because holidays use it
  const removeArrayItem = (type, index) => {
    const current = Array.isArray(formData[type]) ? formData[type] : [];
    const updated = current.filter((_, i) => i !== index);

    setFormData((prev) => ({
      ...prev,
      [type]: updated,
    }));
  };

  const isImageBlurry = (img) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    let variance = 0;
    let mean = 0;

    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      mean += gray;
    }

    mean /= data.length / 4;

    for (let i = 0; i < data.length; i += 4) {
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      variance += Math.pow(gray - mean, 2);
    }

    variance /= data.length / 4;

    // 🔥 Threshold: lower = blur
    return variance < 120;
  };

  const handleFileChange = (field, e) => {
    const file = e.target.files[0];
    if (!file) return;

    // ===== 1️⃣ FILE TYPE CHECK =====
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Logo must be JPG, PNG or WEBP format.");
      e.target.value = "";
      return;
    }

    // ===== 2️⃣ FILE SIZE CHECK (1 MB) =====
    const MAX_SIZE = 1 * 1024 * 1024; // 1MB
    if (file.size > MAX_SIZE) {
      toast.error("Logo size must be less than 1 MB.");
      e.target.value = "";
      return;
    }

    // ===== 3️⃣ IMAGE DIMENSION CHECK =====
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      const { width, height } = img;

      // Minimum resolution
      if (width < 300 || height < 300) {
        toast.error("Logo resolution must be at least 300 × 300 pixels.");
        URL.revokeObjectURL(objectUrl);
        e.target.value = "";
        return;
      }

      if (isImageBlurry(img)) {
        toast.error(
          "Logo is too blurry. Please upload a clear, high-quality logo."
        );
        URL.revokeObjectURL(objectUrl);
        e.target.value = "";
        return;
      }

      // Aspect ratio check (square-ish)
      const ratio = width / height;
      if (ratio < 0.8 || ratio > 1.25) {
        toast.error("Logo should be square (1:1 ratio).");
        URL.revokeObjectURL(objectUrl);
        e.target.value = "";
        return;
      }

      // ===== ✅ PASSED ALL CHECKS =====
      if (logoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }

      setFormData((prev) => ({ ...prev, [field]: file }));
      setLogoPreview(objectUrl);
    };

    img.onerror = () => {
      toast.error("Invalid image file.");
      URL.revokeObjectURL(objectUrl);
    };

    img.src = objectUrl;
  };

  const handleQRCodeUpload = (key, e) => {
    const file = e.target.files[0];
    if (file) {
      const previewKey =
        key === "payment" ? paymentQrPreview : feedbackQrPreview;
      if (previewKey?.startsWith("blob:")) URL.revokeObjectURL(previewKey);
      setFormData((prev) => ({
        ...prev,
        qrCodes: { ...prev.qrCodes, [key]: file },
      }));
      if (key === "payment") setPaymentQrPreview(URL.createObjectURL(file));
      if (key === "feedback") setFeedbackQrPreview(URL.createObjectURL(file));
    }
  };

  const handleMediaClick = (mediaUrl) => {
    if (mediaUrl) {
      const isPdf = mediaUrl.toLowerCase().includes(".pdf");
      setFullScreenMedia({ url: mediaUrl, isPdf: isPdf });
    }
  };

  const handleCloseModal = () => {
    setFullScreenMedia(null);
  };

  const handleSave = async (e) => {
    e.preventDefault(); // 🔥 VERY IMPORTANT
    const clinicName = formData.clinicName.trim();
    const contact = formData.contactNumber.trim();
    const email = formData.email.trim();
    const address = formData.address.trim();

    let hasError = false;
    const newErrors = {
      clinicName: "",
      contactNumber: "",
      email: "",
      address: "",
      city: "",
      state: "",
    };

    // Clinic Name
    if (!clinicName) {
      newErrors.clinicName = "Clinic name is required.";
      hasError = true;
    } else if (clinicName.length < 3) {
      newErrors.clinicName = "Minimum 3 characters required.";
      hasError = true;
    }

    // Contact
    if (!contact) {
      newErrors.contactNumber = "Contact number is required.";
      hasError = true;
    } else if (!/^[6-9]\d{9}$/.test(contact)) {
      newErrors.contactNumber = "Enter a valid 10-digit number.";
      hasError = true;
    }

    // Email
    if (!email) {
      newErrors.email = "Email is required.";
      hasError = true;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address.";
      hasError = true;
    }

    // Address
    if (!address) {
      newErrors.address = "Address is required.";
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);

      // 🔥 AUTO-SCROLL TO FIRST ERROR
      if (newErrors.clinicName) {
        scrollToRef(clinicNameRef);
      } else if (newErrors.contactNumber) {
        scrollToRef(contactNumberRef);
      } else if (newErrors.email) {
        scrollToRef(emailRef);
      } else if (newErrors.address) {
        scrollToRef(addressRef);
      }

      return;
    }

    setErrors({
      clinicName: "",
      contactNumber: "",
      email: "",
      address: "",
      city: "",
      state: "",
    });
    // Build FormData (same as you had)
    const data = new FormData();

    [
      "clinicName",
      "address",
      "village", // ✅ ADD
      "city",
      "state",
      "contactNumber",
      "secondryNumber",
      "email",
      "whatsappLink",
      "googleMapsLink",
    ].forEach((key) => data.append(key, formData[key] ?? ""));

    const holidaysPayload =
      Array.isArray(formData.holidays) && formData.holidays.length > 0
        ? formData.holidays
        : []; // 👈 IMPORTANT

    data.append("holidays", JSON.stringify(holidaysPayload));

    // Serialize consultingHours to backend expected shape:
    // [{ days: [...], start: "HH:MM", end: "HH:MM" }]
    const validConsultingHours = consultingHours.flatMap((h) => {
      const days = Array.isArray(h.days) ? h.days : [];
      const slots = Array.isArray(h.slots) ? h.slots : [];

      if (!days.length) return [];

      // 🔥 EACH SLOT → SEPARATE BACKEND ENTRY
      return slots
        .filter((s) => s.start && s.end)
        .map((s) => ({
          days,
          start: s.start,
          end: s.end,
        }));
    });

    data.append("consultingHours", JSON.stringify(validConsultingHours));

    if (formData.logo instanceof File) data.append("logo", formData.logo);
    if (formData.qrCodes?.payment instanceof File)
      data.append("paymentQR", formData.qrCodes.payment);
    if (formData.qrCodes?.feedback instanceof File)
      data.append("feedbackQR", formData.qrCodes.feedback);

    // Logging (keeps your original logs)
    console.log(
      "--- ClinicProfile: Preparing Data for Backend Submission (FormData contents) ---"
    );
    const submittedData = {};
    for (const [key, value] of data.entries()) {
      if (value instanceof File) {
        submittedData[key] = `[File: ${value.name}, Type: ${
          value.type
        }, Size: ${Math.round(value.size / 1024)} KB]`;
      } else {
        submittedData[key] = value;
      }
    }
    console.table(submittedData);
    console.log("--- End of ClinicProfile FormData Log ---");

    const clinicId =
      (clinicData &&
        (clinicData.id || clinicData._id || clinicData.clinicId)) ||
      localStorage.getItem("clinicId") ||
      null;

    if (!clinicId) {
      toast.error("Clinic ID not found. Cannot update profile.");
      return;
    }

    setSaving(true);
    try {
      const resultAction = await dispatch(
        updateClinic({
          clinicId,
          clinicData: data,
        })
      );

      if (updateClinic.fulfilled.match(resultAction)) {
        toast.success("Clinic profile updated successfully!");

        const payload = resultAction.payload;

        if (typeof onSave === "function") {
          try {
            onSave(payload);
          } catch (e) {
            console.warn("onSave callback error:", e);
          }
        }
      } else {
        const errMsg =
          resultAction.payload ||
          resultAction.error?.message ||
          "Failed to save clinic profile";
        toast.error(errMsg);
        console.error("updateClinic rejected:", resultAction);
      }
    } catch (err) {
      console.error("Unexpected error while saving clinic profile:", err);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const isPdfPreview = (url) => url && url.toLowerCase().includes(".pdf");
  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    toast.info("Fetching your current location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;

        setFormData((prev) => ({
          ...prev,
          googleMapsLink: mapsUrl,
        }));

        toast.success("Location captured successfully!");
      },
      (error) => {
        toast.error("Unable to fetch location. Please allow location access.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="clinic-profile-container">
      <h2 className="clinic-title">Clinic Profile</h2>
      <div className="clinic-card">
        <div className="clinic-grid">
          <div className="clinic-field">
            <label>
              Clinic Name <span style={{ color: "red" }}>*</span>
            </label>
            <input
              ref={clinicNameRef}
              type="text"
              name="clinicName"
              value={formData.clinicName}
              onChange={handleInputChange}
              placeholder="Enter clinic name"
            />

            {errors.clinicName && (
              <p className="error-text">{errors.clinicName}</p>
            )}
          </div>

          <div className="clinic-field">
            <label>
              Contact Number <span style={{ color: "red" }}>*</span>
            </label>
            <input
              ref={contactNumberRef}
              type="text"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleInputChange}
              placeholder="Enter contact number"
              inputMode="numeric"
            />
            {errors.contactNumber && (
              <p className="error-text">{errors.contactNumber}</p>
            )}
          </div>
          <div className="clinic-field">
            <label>Secondry Contact Number</label>
            <input
              type="number"
              name="secondryNumber"
              value={formData.secondryNumber}
              onChange={handleInputChange}
              placeholder="Enter Secondry contact number"
              // type="text"
              maxLength={10}
              inputMode="numeric"
            />
          </div>

          <div className="clinic-field">
            <label>
              Email <span style={{ color: "red" }}>*</span>
            </label>
            <input
              ref={emailRef}
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Enter email address"
            />
            {errors.email && <p className="error-text">{errors.email}</p>}
          </div>

          <div className="clinic-field">
            <label>WhatsApp Link</label>
            <input
              name="whatsappLink"
              value={formData.whatsappLink}
              onChange={handleInputChange}
              placeholder="Enter WhatsApp link"
            />
          </div>

          <div className="clinic-field full">
            <label>
              Address 1<span style={{ color: "red" }}>*</span>
            </label>
            <input
              ref={addressRef}
              type="text"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="Street / Road name, Landmark"
            />
            {errors.address && <p className="error-text">{errors.address}</p>}
          </div>

          <div className="clinic-field full">
            <label>Address 2</label>
            <input
              type="text"
              name="village"
              value={formData.village || ""}
              onChange={handleInputChange}
              placeholder="Apartment / Building / Area / Colony"
            />
          </div>

          {/* <div className="clinic-field full">
            <label>City <span style={{ color: "red" }}>*</span></label>
            <input
              type="text"
              name="city"
              value={formData.city || ""}
              onChange={handleInputChange}
              placeholder="City"
            />
          </div>
          <div className="clinic-field full">
            <label>State <span style={{ color: "red" }}>*</span></label>
            <input
              type="text"
              name="state"
              value={formData.state || ""}
              onChange={handleInputChange}
              placeholder="state"
            />
          </div> */}

          <StateCitySelect
            stateValue={formData.state}
            cityValue={formData.city}
            onStateChange={(stateCode) => {
              setFormData((prev) => ({
                ...prev,
                state: stateCode, // ISO code (MH, UP, etc.)
                city: "", // state change → city reset
              }));
            }}
            onCityChange={(cityName) => {
              setFormData((prev) => ({
                ...prev,
                city: cityName,
              }));
            }}
          />

          {/* ===== NEW consultingHours UI ===== */}
          <div className="clinic-section full">
            <h3>Consulting Hours</h3>

            {Array.isArray(consultingHours) &&
              consultingHours.map((entry, i) => (
                <div key={i} className="day-group-card">
                  {/* ================= DAYS SELECTION ================= */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    <h4 className="day-group-title">Select Days</h4>

                    {/* Quick Buttons */}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="clinic-add-btn"
                        onClick={() =>
                          handleConsultingHoursChange(
                            i,
                            "days",
                            WEEKDAYS.map((d) => d.key)
                          )
                        }
                      >
                        All Days
                      </button>

                      <button
                        type="button"
                        className="clinic-add-btn"
                        onClick={() =>
                          handleConsultingHoursChange(i, "days", [
                            "Mon",
                            "Tue",
                            "Wed",
                            "Thu",
                            "Fri",
                            "Sat",
                          ])
                        }
                      >
                        Mon–Sat
                      </button>
                    </div>

                    {/* Day Pills */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                      {WEEKDAYS.map((wd) => {
                        const isSelected = (entry.days || []).includes(wd.key);

                        const usedDays = getUsedDaysExceptCurrent(
                          consultingHours,
                          i
                        );
                        const isDisabled = usedDays.has(wd.key);

                        return (
                          <span
                            key={wd.key}
                            className={`day-pill 
        ${isSelected ? "selected" : ""} 
        ${isDisabled ? "disabled" : ""}
      `}
                            onClick={() => {
                              if (isDisabled) return;

                              const current = entry.days || [];
                              const updated = isSelected
                                ? current.filter((d) => d !== wd.key)
                                : [...current, wd.key];

                              handleConsultingHoursChange(i, "days", updated);
                            }}
                            title={
                              isDisabled
                                ? "This day is already used in another group"
                                : ""
                            }
                          >
                            {wd.label}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* ================= TIME SLOTS ================= */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                    }}
                  >
                    {(entry.slots || []).map((slot, sIdx) => (
                      <div key={sIdx} className="slot-row">
                        <DatePicker
                          selected={toTime(slot.start)}
                          onChange={(time) =>
                            handleSlotTimeChange(i, sIdx, "start", time)
                          }
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          dateFormat="HH:mm"
                          placeholderText="Start"
                          className="clinic-input"
                        />

                        <DatePicker
                          selected={toTime(slot.end)}
                          onChange={(time) =>
                            handleSlotTimeChange(i, sIdx, "end", time)
                          }
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          dateFormat="HH:mm"
                          placeholderText="End"
                          className="clinic-input"
                        />

                        {entry.slots.length > 1 && (
                          <button
                            type="button"
                            className="slot-remove-btn"
                            onClick={() => removeSlot(i, sIdx)}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}

                    {/* Add Slot */}
                    <button
                      type="button"
                      className="add-slot-btn"
                      onClick={() => addSlot(i)}
                    >
                      + Add another slot
                    </button>
                  </div>

                  {/* Remove Day Group */}
                  {consultingHours.length > 1 && (
                    <div className="day-group-danger">
                      <button
                        type="button"
                        className="remove-day-group-btn"
                        onClick={() => removeConsultingHour(i)}
                      >
                        Remove this day group
                      </button>
                    </div>
                  )}
                </div>
              ))}

            <button className="clinic-add-btn" onClick={addConsultingHour}>
              + Add another day schedule
            </button>
          </div>
          {/* ===== end consultingHours UI ===== */}

          {/* Holidays (unchanged) */}
          <div className="clinic-section full">
            <h3>Holidays</h3>

            {Array.isArray(formData.holidays) &&
              formData.holidays.map((holiday, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: "#f0fdfa",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1.5px solid #99f6e4",
                  }}
                >
                  {/* ✅ Date Picker */}
                  <DatePicker
                    selectsRange
                    startDate={
                      holiday.startDate ? new Date(holiday.startDate) : null
                    }
                    endDate={holiday.endDate ? new Date(holiday.endDate) : null}
                    minDate={new Date()}
                    onChange={(dates) => {
                      const [start, end] = dates || [];
                      handleHolidayRangeChange(i, start, end);
                    }}
                    customInput={
                      <HolidayRangeInput
                        displayValue={formatRange(
                          holiday.startDate,
                          holiday.endDate
                        )}
                      />
                    }
                    popperPlacement="bottom-start"
                    shouldCloseOnSelect={false}
                  />

                  <button
                    type="button"
                    className="clinic-remove-btn"
                    onClick={() => removeArrayItem("holidays", i)}
                  >
                    Remove
                  </button>
                </div>
              ))}

            <button
              type="button"
              className="clinic-add-btn"
              onClick={addHolidayRange}
            >
              ➕ Add Holiday
            </button>
          </div>

          {/* File Uploads, QRs, Maps (unchanged) */}
          <div className="clinic-field">
            <label>Clinic Logo</label>
            <input type="file" onChange={(e) => handleFileChange("logo", e)} />
            {logoPreview && (
              <button
                type="button"
                className="image-preview-wrapper"
                onClick={() => handleMediaClick(logoPreview)}
              >
                {isPdfPreview(logoPreview) ? (
                  <span className="pdf-icon">📄 View PDF</span>
                ) : (
                  <img
                    src={logoPreview}
                    alt="Clinic Logo"
                    className="clinic-preview"
                  />
                )}
              </button>
            )}
          </div>

          <div className="clinic-field">
            <label>Payment QR</label>
            <input
              type="file"
              onChange={(e) => handleQRCodeUpload("payment", e)}
            />
            {paymentQrPreview && (
              <button
                type="button"
                className="image-preview-wrapper"
                onClick={() => handleMediaClick(paymentQrPreview)}
              >
                {isPdfPreview(paymentQrPreview) ? (
                  <span className="pdf-icon">📄 View PDF</span>
                ) : (
                  <img
                    src={paymentQrPreview}
                    alt="Payment QR"
                    className="clinic-preview"
                  />
                )}
              </button>
            )}
          </div>

          <div className="clinic-field full">
            <label>Google Maps Link</label>

            <div style={{ display: "flex", gap: "10px" }}>
              <input
                name="googleMapsLink"
                value={formData.googleMapsLink}
                onChange={handleInputChange}
                placeholder="Enter Google Maps URL"
                style={{ flex: 1 }}
              />

              <button
                type="button"
                onClick={useCurrentLocation}
                className="clinic-add-btn"
                style={{
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <MdMyLocation size={18} />
                <span>Use Current Location</span>
              </button>
            </div>

            {formData.googleMapsLink && (
              <a
                href={formData.googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  marginTop: "6px",
                  color: "#007bff",
                  textDecoration: "underline",
                  fontWeight: 500,
                }}
              >
                Open Google Maps
              </a>
            )}
          </div>
        </div>

        <button
          className="clinic-save-btn"
          type="button"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save Clinic Profile"}
        </button>
      </div>

      {/* --- MODAL/OVERLAY: UPDATED TO RENDER IFRAME FOR PDF --- */}
      {fullScreenMedia && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={handleCloseModal}>
              &times;
            </button>

            {fullScreenMedia.isPdf ? (
              <iframe
                src={fullScreenMedia.url}
                className="full-screen-document"
                title="Document Viewer"
              />
            ) : (
              <img
                src={fullScreenMedia.url}
                alt="Full screen view"
                className="full-screen-image"
              />
            )}
          </div>
        </div>
      )}
      <style jsx>{`
        .clinic-profile-container {
          max-width: 1000px;
          margin: 2rem auto;
          padding: 1.5rem;
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
          color: #1a3a4a;
          box-sizing: border-box;
        }
        .clinic-title {
          text-align: center;
          font-size: 2rem;
          font-weight: 700;
          color: #005c70;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        .clinic-card {
          background: #ffffff;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.08);
          border: 1px solid #e6f0f5;
        }
        .clinic-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        .clinic-field {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .clinic-field label {
          font-weight: 600;
          color: #004d63;
          font-size: 0.95rem;
        }
        input,
        textarea {
          padding: 10px;
          border: 1px solid #a9d3db;
          border-radius: 8px;
          background: #f9fcfd;
          transition: all 0.2s;
          font-size: 1rem;
          transition: all 0.25s ease;
          box-sizing: border-box;
          width: 100%;
        }
        input:focus,
        textarea:focus {
          outline: none;
          border-color: #00a1b4;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(0, 161, 180, 0.15);
        }

        textarea {
          resize: vertical;
          min-height: 80px;
        }
        .full {
          grid-column: 1 / -1;
        }
        .clinic-section {
          background: #f8fcfd;
          padding: 1.25rem;
          border-radius: 12px;
          border: 1.5px solid #d7e9ec;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .clinic-section h3 {
          margin: 0 0 0.75rem 0;
          color: #007b8f;
          font-size: 1.1rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }
        .clinic-row {
          display: flex;
          gap: 0.75rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .input-group {
          flex: 1;
          min-width: 120px;
        }

        .input-group.time {
          flex: 0 0 100px;
        }

        .input-group.flex-full {
          flex: 1;
          min-width: 200px;
        }

        .clinic-add-btn,
        .clinic-remove-btn {
          padding: 0.5rem 0.75rem;
          border: none;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
        }
        .clinic-add-btn {
          background: #007b8f;
          color: white;
          border: none;
          padding: 8px 14px;
          border-radius: 8px;
          cursor: pointer;
          margin-top: 6px;
          transition: 0.2s;
        }
        .clinic-add-btn:hover {
          background: #009fb8;
          transform: translateY(-1px);
        }
        .clinic-remove-btn {
          background: #ff4d4f;
          color: white;
          border: none;
          padding: 6px 10px;
          border-radius: 6px;
          cursor: pointer;
          transition: 0.2s;
        }
        .clinic-remove-btn:hover {
          background: #ff3335;
        }

        .image-preview-wrapper {
          border: none;
          background: transparent;
          padding: 0;
          cursor: pointer;
          margin-top: 10px;
          align-self: flex-start;
          display: block; /* Important for alignment */
        }

        .clinic-preview {
          width: 90px;
          height: 90px;
          object-fit: contain;
          border-radius: 8px;
          border: 1px solid #ddd;
          transition: transform 0.2s;
        }

        .pdf-icon {
          display: block;
          padding: 8px 12px;
          background: #f0f8ff;
          color: #007b8f;
          border: 1px solid #007b8f;
          border-radius: 8px;
          font-size: 0.85rem;
          font-weight: 600;
        }

        .image-preview-wrapper:hover .clinic-preview {
          transform: scale(1.05);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }

        .clinic-save-btn {
          margin-top: 2rem;
          background: #005c70;
          color: white;
          border: none;
          border-radius: 12px;
          padding: 1rem;
          width: 100%;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }
        .clinic-save-btn:hover {
          background: #00849a;
          transform: translateY(-2px);
          box-shadow: 0 0 0 4px rgba(0, 132, 154, 0.25);
        }

        /* --- NEW MODAL STYLES --- */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0, 0, 0, 0.9);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 10000;
        }
        .modal-content {
          position: relative;
          max-width: 90%;
          max-height: 90%;
          background: white;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
        }
        .modal-close-btn {
          position: absolute;
          top: -15px;
          right: -15px;
          background: #ff4d4f;
          color: white;
          border: none;
          border-radius: 50%;
          width: 35px;
          height: 35px;
          font-size: 1.5rem;
          cursor: pointer;
          line-height: 1;
          transition: background 0.2s;
        }
        .modal-close-btn:hover {
          background: #ff3335;
        }

        .full-screen-image {
          max-width: 100%;
          max-height: 85vh;
          object-fit: contain;
          display: block;
        }

        /* PDF viewer (iframe) styling */
        .full-screen-document {
          width: 80vw;
          height: 85vh;
          border: none;
        }

        @media (max-width: 480px) {
          /* ... (responsive styles for modal/image preview) ... */
          .clinic-profile-container {
            margin: 1rem;
            padding: 1rem;
          }

          .clinic-title {
            font-size: 1.5rem;
          }

          .clinic-card {
            padding: 1.25rem;
            border-radius: 12px;
          }

          .clinic-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .clinic-row {
            flex-direction: column;
            align-items: stretch;
          }

          .input-group,
          .input-group.time,
          .input-group.flex-full {
            min-width: 100%;
            flex: 1;
          }

          .clinic-add-btn,
          .clinic-remove-btn {
            width: 100%;
            padding: 0.75rem;
          }

          .clinic-preview {
            width: 70px;
            height: 70px;
          }

          .clinic-save-btn {
            padding: 0.9rem;
            font-size: 1rem;
          }
        }

        @media (min-width: 481px) and (max-width: 768px) {
          .clinic-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .clinic-row {
            flex-wrap: wrap;
          }

          .input-group.time {
            flex: 0 0 48%;
          }

          .preview-wrapper {
            justify-content: flex-start;
          }
        }

        @media (min-width: 769px) and (max-width: 1024px) {
          .clinic-profile-container {
            padding: 2rem;
          }

          .clinic-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 1.25rem;
          }

          .input-group.time {
            flex: 0 0 100px;
          }
        }

        @media (min-width: 1025px) {
          .clinic-grid {
            gap: 1.75rem;
          }
        }

        .no-qr {
          padding: 8px 12px;
          border-radius: 8px;
          background: #fff8f0;
          border: 1px solid #ffd8b3;
          color: #7a4a00;
          font-weight: 600;
          display: inline-block;
          margin-top: 10px;
        }

        .day-pill {
          border: 1px solid #cfecee;
          background: white;
          color: #064e52;
          padding: 6px 10px;
          border-radius: 999px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: transform 0.08s ease, background 0.12s;
        }
        .day-pill:hover {
          transform: translateY(-2px);
        }
        .day-pill.selected {
          background: #0ea5a3;
          color: white;
          border-color: #0ea5a3;
        }

        .day-pill.disabled {
          opacity: 0.4;
          cursor: not-allowed;
          background: #e5e7eb;
          color: #6b7280;
          border-color: #d1d5db;
          pointer-events: none;
        }

        .day-group-card {
          background: #ffffff;
          border: 1px solid #dbeafe;
          border-radius: 14px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .day-group-title {
          font-size: 14px;
          font-weight: 700;
          color: #004d63;
        }

        .slot-row {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #f9fcfd;
          border: 1px solid #dbeafe;
          padding: 10px;
          border-radius: 10px;
        }

        .slot-remove-btn {
          background: transparent;
          border: none;
          color: #ef4444;
          font-size: 18px;
          cursor: pointer;
        }

        .add-slot-btn {
          background: transparent;
          border: none;
          color: #007b8f;
          font-weight: 600;
          cursor: pointer;
          align-self: flex-start;
        }
        .day-group-danger {
          border-top: 1px dashed #fca5a5;
          padding-top: 12px;
        }

        .remove-day-group-btn {
          background: #fee2e2;
          color: #991b1b;
          border: none;
          padding: 8px 12px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }

        .error-text {
          color: #dc2626;
          font-size: 13px;
          margin-top: 4px;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

export default ClinicProfile;

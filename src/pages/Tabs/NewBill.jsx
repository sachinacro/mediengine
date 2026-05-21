import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchPatientByUhid,
  generateBill,
  resetPatientState,
  fetchBillingSettings,
  resetBillState,
  selectPatient,
} from "../../redux/Slices/patientsBillingSlice";
import { toast } from "react-toastify";

const SETTINGS_ID = "690893db053f3d308bb2c449";
const CUSTOM_SERVICE_OPTION = "Other / Custom Service";

const NewBill = ({ tax }) => {
  const dispatch = useDispatch();

  const {
    patient: selectedPatient,
    patientList,
    patientStatus,
    patientError,
    settings,
    settingsStatus,
    billStatus,
    billResponse,
    billError,
  } = useSelector((state) => state.patientBilling);

  console.log("Settings", settings);

  const debounceRef = React.useRef(null);

  const isSettingsLoading = settingsStatus === "loading" || !settings;

  // Fees
  const consultationFeeFromSettings =
    settings?.consultationFees?.consultationFee ||
    settings?.defaultConsultationFee ||
    0;

  const followUpFeeFromSettings = settings?.consultationFees?.followUpFee || 0;

  let taxRate = 0;

  if (settings?.tax?.enabled === true) {
    const rate = Number(settings.tax.gstPercent);

    if (!isNaN(rate) && rate > 0) {
      taxRate = rate;
    }
  }

  const defaultDiscount = Number(settings?.discountPercent ?? 0);

  // Payment methods
  // const paymentMethods = useMemo(() => {
  //   if (!settings?.paymentMethods) return [];
  //   return Object.keys(settings.paymentMethods).filter(
  //     (key) => settings.paymentMethods[key]
  //   );
  // }, [settings?.paymentMethods]);

  const paymentMethods = useMemo(() => {
    if (!settings?.paymentMethods) return [];

    // If backend sends array
    if (Array.isArray(settings.paymentMethods)) {
      return settings.paymentMethods;
    }

    // If backend sends object
    return Object.keys(settings.paymentMethods).filter(
      (key) => settings.paymentMethods[key],
    );
  }, [settings?.paymentMethods]);

  // Services
  const serviceOptions = useMemo(() => {
    if (!settings?.services || settings?.services.length === 0) {
      return [CUSTOM_SERVICE_OPTION];
    }
    const predefined = settings.services.map((s) => s.name);
    const unique = [...new Set(predefined)];
    return unique
      .filter((s) => s !== CUSTOM_SERVICE_OPTION)
      .concat(CUSTOM_SERVICE_OPTION);
  }, [settings?.services]);

  // Local states
  const [uhidInput, setUhidInput] = React.useState("");

  const [enableConsultation, setEnableConsultation] = React.useState(true);
  const [enableFollowup, setEnableFollowup] = React.useState(false);

  const [consultationFee, setConsultationFee] = React.useState("");
  const [followupFee, setFollowupFee] = React.useState("");

  const [paymentMethod, setPaymentMethod] = React.useState("");
  const [services, setServices] = React.useState([]);

  const [isSearchLocked, setIsSearchLocked] = React.useState(false);

  // Auto-fill fees
  useEffect(() => {
    if (consultationFee === "" && consultationFeeFromSettings > 0) {
      setConsultationFee(consultationFeeFromSettings.toString());
    }

    if (followupFee === "" && followUpFeeFromSettings > 0) {
      setFollowupFee(followUpFeeFromSettings.toString());
    }
  }, [consultationFeeFromSettings, followUpFeeFromSettings]);

  // Auto-select payment method
  useEffect(() => {
    if (paymentMethods.length > 0 && !paymentMethod) {
      setPaymentMethod(paymentMethods[0]);
    }
  }, [paymentMethods]);

  // Fetch settings
  useEffect(() => {
    dispatch(fetchBillingSettings(SETTINGS_ID));
  }, [dispatch]);
  //   useEffect(() => {
  //   if (!isSettingsLoading && !settings) {

  //     toast.error(
  //       "Billing settings not found. Please go to clinic billing settings and create one."
  //     );
  //   }
  // }, [isSettingsLoading, settings]);

  // Bill status effects
  useEffect(() => {
    if (billStatus === "succeeded") {
      toast.success(
        `Bill generated successfully! Bill No: #${billResponse.bill.billNumber}`,
      );

      setUhidInput("");
      setServices([]);
      setEnableConsultation(true);
      setEnableFollowup(false);

      setConsultationFee(consultationFeeFromSettings.toString());
      setFollowupFee(followUpFeeFromSettings.toString());

      setPaymentMethod(paymentMethods[0] || "");

      dispatch(resetPatientState());
      dispatch(resetBillState());
    }

    if (billStatus === "failed") {
      toast.error("Failed to generate bill: " + (billError || "Unknown error"));
      dispatch(resetBillState());
    }
  }, [
    billStatus,
    billResponse,
    billError,
    dispatch,
    paymentMethods,
    consultationFeeFromSettings,
    followUpFeeFromSettings,
  ]);

  // Search UHID
  const handleUhidChange = (e) => {
    const value = e.target.value.trim();
    setUhidInput(value);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!value) {
      dispatch(resetPatientState());
      return;
    }

    debounceRef.current = setTimeout(() => {
      // If input has any digit → treat as UHID
      const hasNumber = /\d/.test(value);

      dispatch(
        fetchPatientByUhid({
          uhid: hasNumber ? value : undefined,
          name: hasNumber ? undefined : value,
        }),
      );
    }, 600);
  };

  // Service add
  const addServiceRow = () => {
    setServices([
      ...services,
      {
        id: Date.now(),
        service: "",
        customName: "",
        amount: "",
        quantity: 1, // ✅ NEW
      },
    ]);
  };

  // const updateService = (id, field, value) => {
  //   setServices((prev) =>
  //     prev.map((s) => {
  //       if (s.id !== id) return s;

  //       const updated = { ...s, [field]: value };

  //       if (
  //         field === "service" &&
  //         value !== CUSTOM_SERVICE_OPTION &&
  //         value !== ""
  //       ) {
  //         const found = settings?.services?.find((x) => x.name === value);

  //         updated.amount = found?.defaultAmount?.toString() || "";
  //         updated.customName = "";
  //       }

  //       if (field === "service") {
  //         if (value !== CUSTOM_SERVICE_OPTION) {
  //           updated.customName = "";
  //         }
  //       }

  //       return updated;
  //     }),
  //   );
  // };

  const updateService = (id, field, value) => {
    setServices((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;

        const updated = { ...s, [field]: value };

        if (field === "quantity") {
          updated.quantity = value; // 👈 allow "", "2", "12"
        }
        // existing logic
        if (
          field === "service" &&
          value !== CUSTOM_SERVICE_OPTION &&
          value !== ""
        ) {
          const found = settings?.services?.find((x) => x.name === value);
          updated.amount = found?.defaultAmount?.toString() || "";
          updated.customName = "";
        }

        return updated;
      }),
    );
  };

  const removeService = (id) => {
    setServices(services.filter((s) => s.id !== id));
  };

  // Generate bill
  const handleGenerate = () => {
    if (!selectedPatient)
      return toast.warn("Please search and select a patient first.");
    if (!paymentMethod) return toast.warn("Select payment method.");

    const consultationAmount = enableConsultation
      ? Number(consultationFee || 0)
      : 0;

    const followupAmount = enableFollowup ? Number(followupFee || 0) : 0;

    const totalServicesAmount = services.reduce(
      (sum, s) => sum + Number(s.amount || 0),
      0,
    );

    if (consultationAmount + followupAmount + totalServicesAmount === 0) {
      return toast.warn("Add at least one charge before generating bill.");
    }

    const billServices = [];

    if (consultationAmount > 0) {
      billServices.push({
        name: "Consultation Fee",
        quantity: 1,
        customAmount: consultationAmount,
      });
    }

    if (followupAmount > 0) {
      billServices.push({
        name: "Follow-Up Fee",
        quantity: 1,
        customAmount: followupAmount,
      });
    }

    for (const s of services) {
      if (!s.amount || Number(s.amount) <= 0) continue;

      let name = "";

      if (s.service === CUSTOM_SERVICE_OPTION) {
        name = (s.customName || "").trim();
        if (!name) {
          toast.warn("Custom service name required.");
          return;
        }
      } else {
        name = s.service;
      }
      const qty = Math.max(1, Number(s.quantity || 1));
      billServices.push({
        name,
        quantity: qty,
        customAmount: Number(s.amount),
      });
    }

    dispatch(
      generateBill({
        billData: {
          patientUhid: selectedPatient.uhid,
          services: billServices,
          discount:
            (consultationAmount + followupAmount + totalServicesAmount) *
            (defaultDiscount / 100),
          paymentMethod,
          status: "paid",
        },
      }),
    );
  };

  // Calculations
  const consultationAmount = enableConsultation
    ? Number(consultationFee || 0)
    : 0;

  const followupAmount = enableFollowup ? Number(followupFee || 0) : 0;

  const subtotal =
    consultationAmount +
    followupAmount +
    services.reduce(
      (sum, s) => sum + Number(s.amount || 0) * Number(s.quantity || 1),
      0,
    );

  const discountAmt = subtotal * (defaultDiscount / 100);
  const taxableAmount = subtotal - discountAmt;
  const taxAmt = taxableAmount * (taxRate / 100);
  const total = taxableAmount + taxAmt;

  // UI loading view
  if (isSettingsLoading) {
    return <div className="loading-box">Loading billing settings...</div>;
  }

  const isDuplicateService = (name, ignoreId) => {
    if (!name || typeof name !== "string") return false;

    const normalizedName = name.trim().toLowerCase();

    return services.some((s) => {
      if (s.id === ignoreId) return false;

      const serviceName =
        typeof s.service === "string" && s.service !== CUSTOM_SERVICE_OPTION
          ? s.service
          : "";

      const customName = typeof s.customName === "string" ? s.customName : "";

      const existingName = (serviceName || customName).trim().toLowerCase();

      return existingName === normalizedName;
    });
  };

  return (
    <div className="newbill-wrapper">
      {/* ===================  ENHANCED UI CSS  =================== */}
      <style jsx>{`
        .search-msg.not-found {
          color: #de3030;
          font-size: 13px;
          margin-top: 4px;
          margin-left:2px;
        }

        .newbill-wrapper {
          max-width: 1150px;
          margin: 2rem auto;
          padding: 1rem;
          font-family: "Inter", sans-serif;
        }

        .page-title {
          font-size: 2.2rem;
          color: #14586d;
          font-weight: 700;
          margin-bottom: 1.5rem;
          text-align: center;
        }

        .card {
          background: #ffffff;
          padding: 1.8rem;
          margin-bottom: 1.6rem;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
          transition: 0.3s ease;
        }

        .card:hover {
          box-shadow: 0 6px 26px rgba(0, 0, 0, 0.09);
        }

        .section-title {
          font-size: 1.3rem;
          font-weight: 600;
          color: #14586d;
          margin-bottom: 1rem;
          border-left: 5px solid #1abc9c;
          padding-left: 0.7rem;
        }

        .grid {
          display: grid;
          grid-template-columns: 2fr 1.5fr 1fr 1fr;
          gap: 1.2rem;
          align-items: end;
        }

        .label {
          font-weight: 600;
          margin-bottom: 0.4rem;
          font-size: 0.95rem;
          color: #2d3e50;
        }

        .input,
        .select {
          padding: 0.85rem 1rem;
          border: 1.8px solid #cfd8dc;
          border-radius: 10px;
          font-size: 1rem;
          transition: 0.25s;
          background: #fcfcfc;
        }

        .input:focus,
        .select:focus {
          border-color: #1abc9c;
          box-shadow: 0 0 0 3px rgba(26, 188, 156, 0.25);
          outline: none;
        }

        .fee-toggle {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 0.5rem;
          margin-bottom: 0.4rem;
        }

        .services-header {
          margin-bottom: 1rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .add-btn {
          background: #1abc9c;
          color: white;
          padding: 0.6rem 1.2rem;
          border-radius: 10px;
          font-size: 0.95rem;
          border: none;
        }

        .add-btn:hover {
          background: #16a085;
        }

        .service-row {
          display: grid;
          grid-template-columns: 1.7fr 1.5fr 1fr auto;
          gap: 0.8rem;
          padding: 1rem;
          background: #f7fafc;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          margin-bottom: 0.8rem;
        }

        .remove-btn {
          background: #e74c3c;
          border: none;
          color: white;
          border-radius: 10px;
          width: 40px;
          height: 40px;
          font-size: 1.4rem;
        }

        .summary-card {
          text-align: center;
          padding: 2rem;
          border-radius: 16px;
          background: #f0fbff;
          border: 1px solid #d0edf7;
        }

        .total-amount {
          font-size: 2.4rem;
          font-weight: 700;
          color: #14586d;
          margin: 1rem 0;
        }

        .submit-btn {
          background: #14586d;
          color: white;
          padding: 1rem 3rem;
          border-radius: 10px;
          font-size: 1.2rem;
          font-weight: 600;
          border: none;
          margin-top: 1rem;
        }

        .submit-btn:hover {
          background: #0e4250;
        }

        .search-col {
          width: 100%;
        }

        .patient-info-grid {
          display: contents;
        }
        .suggestion-box {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #ffffff;
          border: 1px solid #ddd;
          border-radius: 10px;
          margin-top: 4px;
          max-height: 220px;
          overflow-y: auto;
          z-index: 20;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
        }

        .suggestion-item {
          padding: 10px 12px;
          cursor: pointer;
          border-bottom: 1px solid #f1f1f1;
        }

        .suggestion-item:hover {
          background: #f4fbfd;
        }

        .suggestion-sub {
          font-size: 0.85rem;
          opacity: 0.7;
        }
        .input[readonly] {
          background: #f9fbfc;
          cursor: not-allowed;
        }

        .search-input-wrapper {
          position: relative;
          width: 100%;
        }
        .with-clear {
          padding-right: 36px;
        }

        .search-input {
          padding-right: 2.8rem; /* space for × button */
        }

        .clear-btn {
          position: absolute;
          right: 10px;
          top: 42%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          font-size: 18px;
          cursor: pointer;
          color: #64748b;
        }

        .clear-btn:hover {
          color: #dc2626;
        }
        .search-msg {
          margin-top: 6px;
          font-size: 0.85rem;
        }
        .search-msg.loading {
          color: #2980b9;
        }
        .search-msg.error {
          color: #dc2626;
        }
      `}</style>

      <h1 className="page-title">Generate New Bill</h1>

      {/* ==================== SEARCH PATIENT CARD ==================== */}
      <div className="card">
        <h2 className="section-title">Patient Search</h2>

        <div className="grid">
          <div className="search-col">
            <label className="label">Search by UHID or Name *</label>

            {/* 🔥 SEARCH INPUT WRAPPER */}
            <div className="search-input-wrapper">
              <input
                className="input search-input with-clear"
                value={uhidInput}
                placeholder="Enter UHID or Patient Name"
                onChange={handleUhidChange}
                disabled={isSearchLocked}
              />

              {/* ❌ CLEAR BUTTON */}
              {isSearchLocked && (
                <button
                  type="button"
                  className="clear-btn"
                  onClick={() => {
                    setUhidInput("");
                    setIsSearchLocked(false);
                    dispatch(resetPatientState());
                  }}
                >
                  ×
                </button>
              )}

              {/* 🔄 LOADING */}
              {patientStatus === "loading" && (
                <p className="search-msg loading">Searching...</p>
              )}

              {/* ❌ ERROR */}
              {patientError && (
                <p className="search-msg error">{patientError}</p>
              )}

              {/* 🚫 NOT FOUND */}
              {patientStatus === "succeeded" &&
                uhidInput.trim() !== "" &&
                patientList.length === 0 && (
                  <p className="search-msg not-found">Patient not found</p>
                )}

              {/* 🔽 AUTO SUGGESTION */}
              {patientList.length > 1 && !selectedPatient && (
                <div className="suggestion-box">
                  {patientList.map((p) => (
                    <div
                      key={p._id}
                      className="suggestion-item"
                      onClick={() => {
                        dispatch(selectPatient(p));
                        setUhidInput(p.name);
                        setIsSearchLocked(true);
                      }}
                    >
                      <strong>{p.name}</strong>
                      <div className="suggestion-sub">
                        UHID: {p.uhid} | {p.age} / {p.gender}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ✅ SELECTED PATIENT DETAILS */}
          {selectedPatient && (
            <div className="patient-info-grid">
              <div>
                <label className="label">Name</label>
                <input
                  className="input"
                  value={selectedPatient.name}
                  readOnly
                />
              </div>

              <div>
                <label className="label">Age / Gender</label>
                <input
                  className="input"
                  value={`${selectedPatient.age} / ${selectedPatient.gender}`}
                  readOnly
                />
              </div>

              <div>
                <label className="label">Mobile</label>
                <input
                  className="input"
                  value={selectedPatient.phone || selectedPatient.mobile || "-"}
                  readOnly
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==================== FEES CARD ==================== */}
      <div className="card">
        <h2 className="section-title">Fees</h2>

        {/* Consultation */}
        <div className="fee-toggle">
          <input
            type="checkbox"
            checked={enableConsultation}
            onChange={() => setEnableConsultation(!enableConsultation)}
          />
          <strong>First Visit Consultation Charges</strong>
          <span style={{ color: "#1abc9c" }}>
            (₹{consultationFeeFromSettings})
          </span>
        </div>

        {enableConsultation && (
          <input
            type="number"
            className="input"
            value={consultationFee}
            onChange={(e) => setConsultationFee(e.target.value)}
            placeholder="Consultation Fee"
          />
        )}

        {/* Follow-up */}
        <div className="fee-toggle" style={{ marginTop: "1rem" }}>
          <input
            type="checkbox"
            checked={enableFollowup}
            onChange={() => setEnableFollowup(!enableFollowup)}
          />
          <strong>Follow-Up Consultation Charges</strong>
          <span style={{ color: "#1abc9c" }}>(₹{followUpFeeFromSettings})</span>
        </div>

        {enableFollowup && (
          <input
            type="number"
            className="input"
            value={followupFee}
            onChange={(e) => setFollowupFee(e.target.value)}
            placeholder="Follow-up Fee"
          />
        )}
      </div>

      {/* ==================== PAYMENT METHOD ==================== */}
      <div className="card">
        <h2 className="section-title">Payment Method</h2>

        <select
          className="select"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          disabled={paymentMethods.length === 0}
        >
          {paymentMethods.length === 0 ? (
            <option>No payment methods configured</option>
          ) : (
            paymentMethods.map((m) => (
              <option key={m} value={m}>
                {m.toUpperCase()}
              </option>
            ))
          )}
        </select>
      </div>

      {/* ==================== SERVICES CARD ==================== */}
      <div className="card">
        <div className="services-header">
          <h2 className="section-title">Services / Tests / Procedures</h2>

          <button className="add-btn" onClick={addServiceRow}>
            + Add Service
          </button>
        </div>

        {services.length === 0 && (
          <p style={{ textAlign: "center", opacity: 0.6 }}>
            No services added yet.
          </p>
        )}

        {services.map((item) => (
          <div key={item.id} className="service-row">
            <select
              className="select"
              value={item.service}
              onChange={(e) => {
                const value = e.target.value;

                if (value && value !== CUSTOM_SERVICE_OPTION) {
                  if (isDuplicateService(value, item.id)) {
                    toast.error("This service already exists");
                    return;
                  }
                }

                updateService(item.id, "service", value);
              }}
            >
              <option value="">-- Select Service --</option>
              {serviceOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            {item.service &&
              (item.service === CUSTOM_SERVICE_OPTION ? (
                <input
                  className="input"
                  placeholder="Enter custom name"
                  value={item.customName}
                  onChange={(e) =>
                    updateService(item.id, "customName", e.target.value)
                  }
                />
              ) : (
                <input className="input" readOnly value={item.service} />
              ))}

            {/* ✅ QUANTITY INPUT — PUT IT HERE */}
            {item.service && (
              <input
                type="number"
                className="input"
                placeholder="Qty"
                min="1"
                step="1"
                value={item.quantity}
                onChange={(e) => {
                  const value = e.target.value;

                  // ❌ block negative numbers
                  if (value === "" || Number(value) >= 1) {
                    updateService(item.id, "quantity", value);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "-" || e.key === "e") {
                    e.preventDefault(); // ❌ block - and scientific notation
                  }
                }}
                onBlur={() => {
                  if (!item.quantity || Number(item.quantity) < 1) {
                    updateService(item.id, "quantity", 1);
                  }
                }}
              />
            )}

            <input
              type="number"
              className="input"
              placeholder="Amount"
              value={item.amount}
              onChange={(e) => updateService(item.id, "amount", e.target.value)}
            />

            <button
              className="remove-btn"
              onClick={() => removeService(item.id)}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* ==================== SUMMARY CARD ==================== */}
      <div className="card summary-card">
        <div>
          <p>
            Subtotal: <strong>₹{subtotal.toFixed(2)}</strong>
          </p>

          {defaultDiscount > 0 && (
            <p style={{ color: "#27ae60" }}>
              Discount ({defaultDiscount}%): -₹
              {discountAmt.toFixed(2)}
            </p>
          )}

          <p>
            GST ({taxRate}%): ₹{taxAmt.toFixed(2)}
          </p>

          <div className="total-amount">₹{total.toFixed(2)}</div>

          <button
            className="submit-btn"
            onClick={handleGenerate}
            disabled={!selectedPatient || billStatus === "loading"}
          >
            {billStatus === "loading" ? "Generating..." : "Generate Bill"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewBill;

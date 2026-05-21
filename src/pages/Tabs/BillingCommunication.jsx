import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  saveBillingSettings,
  getBillingSettings,
} from "../../redux/Slices/billingSlice";
import { toast } from "react-toastify"; // <-- Toast import
import {
  FaConciergeBell,
  FaCreditCard,
  FaPercentage,
  FaReceipt,
  FaUserMd,
} from "react-icons/fa";
import { number } from "prop-types";
//Billing-Communication
const icons = {
  consultation: <FaUserMd />,
  discount: <FaPercentage />,
  tax: <FaReceipt />,
  payment: <FaCreditCard />,
  services: <FaConciergeBell />,
};

const availableCategories = [
  "Procedure",
  "Certificate",
  "Therapy",
  "Diagnostics",
  "Consultation",
  "Investigation",
  "Other",
];

const BillingCommunication = ({ clinicData = {}, onChange = () => {} }) => {
  const dispatch = useDispatch();
  const { currentClinic } = useSelector((state) => state.clinic);
  const { loading, error, message, billingSettings } = useSelector(
    (state) => state.billing,
  );

  const clinicId = clinicData.clinicId || currentClinic?._id;

  // internal form shape uses consultationFees object to match API
  const [data, setData] = useState({
    consultationFees: { consultationFee: "", followUpFee: "" },
    discountPercent: "",
    tax: { enabled: false, gstPercent: "" },
    paymentMethods: { cash: false, upi: false, card: false, insurance: false },
    services: [],
  });

  const [newService, setNewService] = useState({
    name: "",
    category: "",
    customCategory: "",
    defaultAmount: "",
  });

  // Fetch billing settings on mount or clinicId change
  useEffect(() => {
    if (clinicId) {
      dispatch(getBillingSettings(clinicId));
    }
  }, [clinicId, dispatch]);

  // Populate form when data comes from Redux or props
  useEffect(() => {
    if (!billingSettings || Object.keys(billingSettings).length === 0) return;

    setData({
      consultationFees: {
        consultationFee:
          billingSettings.consultationFees?.consultationFee ?? "",
        followUpFee: billingSettings.consultationFees?.followUpFee ?? "",
      },
      discountPercent: billingSettings.discountPercent ?? "",
      tax: {
        enabled: !!billingSettings.tax?.enabled,
        gstPercent:
          billingSettings.tax?.gstPercent === null ||
          billingSettings.tax?.gstPercent === undefined
            ? ""
            : String(billingSettings.tax.gstPercent), // ✅ FIX
      },
      paymentMethods: {
        cash: !!billingSettings.paymentMethods?.cash,
        upi: !!billingSettings.paymentMethods?.upi,
        card: !!billingSettings.paymentMethods?.card,
        insurance: !!billingSettings.paymentMethods?.insurance,
      },
      services: Array.isArray(billingSettings.services)
        ? billingSettings.services
        : [],
    });
  }, [billingSettings]);

  // Notify parent component of changes (for form wizards, etc.)
  // useEffect(() => {
  //   onChange({ target: { name: "billingData", value: data } });
  // }, [data, onChange]);

  const handleInputChange = (e, field, nestedField) => {
    const value = e.target.value;
    console.log("value", value);
    if (nestedField) {
      setData((prev) => ({
        ...prev,
        [field]: { ...prev[field], [nestedField]: value },
      }));
    } else {
      setData((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleCheckboxChange = (e, field, nestedField) => {
    const checked = e.target.checked;
    console.log("checked", checked);
    if (nestedField) {
      setData((prev) => ({
        ...prev,
        [field]: { ...prev[field], [nestedField]: checked },
      }));
    } else {
      setData((prev) => ({ ...prev, [field]: checked }));
    }
  };

  const removeService = (index) => {
    setData((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
    toast.success("Service removed");
  };

  const handleServiceChange = (index, field, value) => {
    setData((prev) => ({
      ...prev,
      services: prev.services.map((service, i) =>
        i === index
          ? {
              ...service,
              [field]:
                field === "defaultAmount"
                  ? value === ""
                    ? ""
                    : Number(value)
                  : value,
            }
          : service,
      ),
    }));
  };

  const addNewService = () => {
    const name = newService.name.trim();
    let category =
      newService.category === "Other"
        ? newService.customCategory.trim()
        : newService.category;
    const amountRaw = newService.defaultAmount;
    const amount = amountRaw === "" ? 0 : Number(amountRaw);

    if (!name || !category || !amount || amount <= 0) {
      toast.error("Please fill all fields correctly!");
      return;
    }

    const exists = data.services.some(
      (s) =>
        s.name.toString().toLowerCase() === name.toLowerCase() &&
        s.category?.toString().toLowerCase() === category.toLowerCase(),
    );

    if (exists) {
      toast.error("This service already exists!");
      return;
    }

    setData((prev) => ({
      ...prev,
      services: [...prev.services, { name, category, defaultAmount: amount }],
    }));

    setNewService({
      name: "",
      category: "",
      customCategory: "",
      defaultAmount: "",
    });
    toast.success("Service added successfully!");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addNewService();
    }
  };

  // Build API-shaped payload and save
  const handleSave = async () => {
    onChange({ target: { name: "billingData", value: data } });
    if (!clinicId) {
      toast.error("Clinic ID is missing!");
      return;
    }

    // ✅ BUILD PAYLOAD INSIDE FUNCTION
    const billingData = {
      consultationFees: {
        consultationFee:
          data.consultationFees.consultationFee === "" ||
          data.consultationFees.consultationFee === null
            ? undefined
            : Number(data.consultationFees.consultationFee),
        followUpFee:
          data.consultationFees.followUpFee === "" ||
          data.consultationFees.followUpFee === null
            ? undefined
            : Number(data.consultationFees.followUpFee),
      },
      discountPercent:
        data.discountPercent === "" || data.discountPercent === null
          ? undefined
          : Number(data.discountPercent),
      tax: {
        enabled: !!data.tax.enabled,
        gstPercent:
          data.tax.gstPercent === "" || data.tax.gstPercent === null
            ? undefined
            : Number(data.tax.gstPercent),
      },
      paymentMethods: {
        cash: !!data.paymentMethods.cash,
        upi: !!data.paymentMethods.upi,
        card: !!data.paymentMethods.card,
        insurance: !!data.paymentMethods.insurance,
      },
      services: (Array.isArray(data.services) ? data.services : []).map(
        (s) => ({
          ...(s._id && { _id: s._id }),
          name: s.name || "",
          category: s.category || "Procedure",
          defaultAmount:
            s.defaultAmount === "" || s.defaultAmount === null
              ? 0
              : Number(s.defaultAmount),
        }),
      ),
    };

    // ✅ CLEAN PAYLOAD (remove undefined safely)
    const cleanPayload = JSON.parse(
      JSON.stringify(billingData, (k, v) => (v === undefined ? null : v)),
    );

    try {
      // 🔵 LOADING TOAST
      toast.loading("Saving billing settings...", {
        toastId: "billing-save",
      });

      // 1️⃣ SAVE API
      await dispatch(
        saveBillingSettings({ clinicId, billingData: cleanPayload }),
      ).unwrap();

      // 2️⃣ GET API (WAIT!)
      await dispatch(getBillingSettings(clinicId)).unwrap();

      // 🟢 SUCCESS TOAST
      toast.update("billing-save", {
        render: "Billing settings saved successfully!",
        type: "success",
        isLoading: false,
        autoClose: 4000,
      });
    } catch (err) {
      // 🔴 ERROR TOAST
      toast.update("billing-save", {
        render: err?.message || err?.error || "Failed to save settings",
        type: "error",
        isLoading: false,
        autoClose: 5000,
      });
    }
  };

  return (
    <div className="billing-wrapper">
      <div className="billing-container">
        <h2 className="billing-title">Billing & Communication</h2>

        {/* Consultation & Discount */}
        <div className="billing-card">
          <h3 className="card-title">
            {icons.consultation} Consultation & Discount
          </h3>
          <div className="input-row">
            <div className="input-group">
              <label>First Visit Consultation Charges</label>
              <input
                type="number"
                min="0"
                value={data.consultationFees.consultationFee}
                onChange={(e) =>
                  handleInputChange(e, "consultationFees", "consultationFee")
                }
                placeholder="e.g. 500"
              />
            </div>
            <div className="input-group">
              <label>Follow-up Consulatation Charges </label>
              <input
                type="number"
                min="0"
                value={data.consultationFees.followUpFee}
                onChange={(e) =>
                  handleInputChange(e, "consultationFees", "followUpFee")
                }
                placeholder="e.g. 300"
              />
            </div>
            <div className="input-group">
              <label>Discount (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={data.discountPercent}
                onChange={(e) => handleInputChange(e, "discountPercent")}
                placeholder="e.g. 10"
              />
            </div>
          </div>
        </div>

        {/* Tax Settings */}
        <div className="billing-card">
          <h3 className="card-title">{icons.tax} Tax Settings</h3>
          <div className="input-row">
            <label className="checkbox-group">
              <input
                type="checkbox"
                checked={data.tax.enabled}
                onChange={(e) => handleCheckboxChange(e, "tax", "enabled")}
              />
              <span>Enable GST</span>
            </label>
            {data.tax.enabled && (
              <div className="input-group inline">
                <input
                  type="text"
                  min="0"
                  max="100"
                  value={data.tax.gstPercent}
                  onChange={(e) => handleInputChange(e, "tax", "gstPercent")}
                  placeholder="GST %"
                />
              </div>
            )}
          </div>
        </div>

        {/* Payment Methods */}
        <div className="billing-card">
          <h3 className="card-title">{icons.payment} Payment Methods</h3>
          <div className="checkbox-grid">
            {Object.keys(data.paymentMethods).map((method) => (
              <label key={method} className="checkbox-group">
                <input
                  type="checkbox"
                  checked={data.paymentMethods[method]}
                  onChange={(e) =>
                    handleCheckboxChange(e, "paymentMethods", method)
                  }
                />
                <span>{method.charAt(0).toUpperCase() + method.slice(1)}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Services List */}
        <div className="billing-card">
          <h3 className="card-title">{icons.services} Services</h3>

          <div className="services-grid">
            {data.services.map((service, index) => (
              <div key={index} className="service-item">
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => removeService(index)}
                >
                  ×
                </button>
                <div className="category-badge">{service.category}</div>
                <input
                  type="text"
                  value={service.name}
                  onChange={(e) =>
                    handleServiceChange(index, "name", e.target.value)
                  }
                  placeholder="Service Name"
                />
                <input
                  type="number"
                  value={service.defaultAmount}
                  onChange={(e) =>
                    handleServiceChange(index, "defaultAmount", e.target.value)
                  }
                  placeholder="Amount"
                  min="0"
                />
              </div>
            ))}
          </div>

          {/* Add New Service */}
          <div className="add-service-form">
            <div className="input-group small">
              <input
                type="text"
                placeholder="Service Name (e.g. Root Canal)"
                value={newService.name}
                onChange={(e) =>
                  setNewService((prev) => ({ ...prev, name: e.target.value }))
                }
                onKeyDown={handleKeyDown}
              />
            </div>

            <div className="input-group small">
              {newService.category === "Other" ? (
                <input
                  type="text"
                  placeholder="Custom Category"
                  value={newService.customCategory}
                  onChange={(e) =>
                    setNewService((prev) => ({
                      ...prev,
                      customCategory: e.target.value,
                    }))
                  }
                  onKeyDown={handleKeyDown}
                />
              ) : (
                <select
                  value={newService.category}
                  onChange={(e) =>
                    setNewService((prev) => ({
                      ...prev,
                      category: e.target.value,
                      customCategory:
                        e.target.value === "Other" ? prev.customCategory : "",
                    }))
                  }
                >
                  <option value="">Select Category</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="input-group small">
              <input
                type="number"
                placeholder="Amount (₹)"
                value={newService.defaultAmount}
                onChange={(e) =>
                  setNewService((prev) => ({
                    ...prev,
                    defaultAmount: e.target.value,
                  }))
                }
                min="0"
                onKeyDown={handleKeyDown}
              />
            </div>

            <button type="button" className="add-btn" onClick={addNewService}>
              + Add Service
            </button>
          </div>
        </div>

        {/* Save Button */}
        <button className="save-btn" onClick={handleSave} disabled={loading}>
          {loading ? (
            <>
              <span className="spinner small"></span> Saving...
            </>
          ) : (
            "Save Settings"
          )}
        </button>
      </div>

      {/* Beautiful CSS (unchanged except the typo fix) */}
      <style jsx>{`
        /* Chrome, Edge, Safari */
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }

        /* Firefox */
        input[type="number"] {
          -moz-appearance: textfield;
        }
        :root {
          --primary: #035b69;
          --primary-dark: #024a55;
          --primary-light: #0a7b8c;
          --primary-bg: #e6f4f6;
        }

        .billing-wrapper {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          padding: 2rem 1rem;
          font-family: "Poppins", sans-serif;
        }
        .billing-container {
          max-width: 1000px;
          margin: 0 auto;
        }
        .billing-title {
          text-align: center;
          font-size: 2rem;
          font-weight: 700;
          color: var(--primary);
          margin-bottom: 2rem;
        }
        .billing-card {
          background: #fff;
          border-radius: 18px;
          padding: 1.75rem;
          margin-bottom: 1.75rem;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
          border: 1px solid #e2e8f0;
        }
        .card-title {
          font-size: 1.35rem;
          font-weight: 600;
          color: var(--primary);

          margin-bottom: 1.25rem;
        }
        .input-row {
          display: flex;
          gap: 1.25rem;
          flex-wrap: wrap;
          align-items: end;
        }
        .input-group {
          flex: 1;
          min-width: 200px;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .input-group.small {
          min-width: 160px;
        }
        .input-group.inline {
          flex: none;
          width: 120px;
        }
        input,
        select {
          padding: 0.75rem 1rem;
          border: 1.8px solid #cbd5e1;
          border-radius: 10px;
          background: #fafcfd;
          transition: all 0.25s;
        }
        input:focus,
        select:focus {
          outline: none;
          border-color: var(--primary);
          background: #fff;
          box-shadow: 0 0 0 4px rgba(3, 91, 105, 0.2);
        }
        .checkbox-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 1rem;
        }
        .checkbox-group {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          cursor: pointer;
          font-size: 1rem;
        }
        .services-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }
        .service-item {
          position: relative;
          background: #f8fafc;
          border: 1.8px dashed #cbd5e1;
          border-radius: 14px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .remove-btn {
          position: absolute;
          top: 8px;
          right: 10px;
          background: #ef4444;
          color: white;
          border: none;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          cursor: pointer;
          font-size: 1.1rem;
          font-weight: bold;
        }
        .category-badge {
          background: linear-gradient(
            135deg,
            var(--primary-light),
            var(--primary)
          );
          color: white;
          font-size: 0.75rem;
          padding: 0.35rem 0.75rem;
          border-radius: 20px;
          align-self: flex-start;
          font-weight: 600;
        }
        .add-service-form {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          align-items: end;
          padding-top: 1rem;
          border-top: 1px dashed #cbd5e1;
        }
        .add-btn {
          background: linear-gradient(
            135deg,
            var(--primary-light),
            var(--primary)
          );

          color: white;
          border: none;
          padding: 0.75rem 1.25rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }
        .add-btn:hover {
          transform: translateY(-2px);
        }
        .save-btn {
          margin-top: 2rem;
          width: 100%;
          background: linear-gradient(
            135deg,
            var(--primary),
            var(--primary-light)
          );

          input[type="checkbox"] {
            accent-color: var(--primary);
          }

          color: white;
          border: none;
          padding: 1rem;
          border-radius: 12px;
          font-size: 1.1rem;
          font-weight: 600;
          cursor: pointer;
          transition: 0.3s;
        }
        .save-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 10px 20px rgba(37, 99, 235, 0.3);
        }
        .save-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .spinner {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid currentColor;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin-right: 8px;
        }
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        @media (max-width: 768px) {
          .input-row,
          .add-service-form {
            flex-direction: column;
          }
          .input-group.small {
            min-width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default BillingCommunication;

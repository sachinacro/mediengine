import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
} from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import {
  getActivePatients,
  generateBill,
  getBillingSettings,
  clearBillingMessage,
  updateActivePatient,
  downloadBillPdf,
  getLedger,
} from "../../redux/Slices/billingSlice";
import { toast } from "react-toastify";
import axios from "axios";

const Billing = ({ patients: patientsProp, clinicId: clinicIdProp }) => {
  const dispatch = useDispatch();
  const token = localStorage.getItem("token");
  const {
    activePatients = [],
    activePatientsLoading = false,
    billingSettings = null,
    loading: billLoading,
    pdfLoading = false,
    ledgerLoading = false,
  } = useSelector((state) => state.billing || {});
  console.log("activePatients", activePatients);
const getTodayIST = () => {
  return new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
};

  const [customServices, setCustomServices] = useState(() => {
    const saved = sessionStorage.getItem("customServices");
    return saved ? JSON.parse(saved) : [];
  });

  const [viewType, setViewType] = useState("daily"); // daily | weekly
 const [selectedDate, setSelectedDate] = useState(getTodayIST());


  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Add this state near your other useStates
  const [selectedFeeType, setSelectedFeeType] = useState("consultation"); // "consultation" | "followup" | "none"
  const [clinicInfo, setClinicInfo] = useState(null);
  console.log("clinicInfo", clinicInfo);

  // Save custom services to sessionStorage whenever it changes
  useEffect(() => {
    sessionStorage.setItem("customServices", JSON.stringify(customServices));
  }, [customServices]);

  const authClinicId = useSelector((state) => state.auth?.clinic?.id);
  const clinicId = useMemo(() => {
    return (
      clinicIdProp ||
      authClinicId ||
      billingSettings?.clinicId ||
      localStorage.getItem("clinicId") ||
      null
    );
  }, [clinicIdProp, authClinicId, billingSettings?.clinicId]);

  const billCacheRef = useRef({});

  //Fetch Clinic Id
  // useEffect(() => {
  //   if (!clinicId) return; // wait until clinicId is available

  //   const fetchClinicDetails = async () => {
  //     try {
  //       const response = await axios.get(
  //         `https://api.mediscript.in/api/dashboard/active-patients?clinicId=${clinicId}`,
  //         {
  //           headers: {
  //             Authorization: `Bearer ${token}`,
  //           },
  //         },
  //       );

  //       // API returns an array of patients → each contains a "clinic" object
  //       const clinicData = response.data?.data?.[0]?.clinic;
  //       console.log("clinicData", clinicData);

  //       if (clinicData) {
  //         setClinicInfo(clinicData);
  //       }
  //     } catch (error) {
  //       console.error("Error fetching clinic info", error);
  //     }
  //   };

  //   fetchClinicDetails();
  // }, [clinicId]);
useEffect(() => {
  const checkDateChange = () => {
    const todayIST = getTodayIST();
    setSelectedDate((prev) => (prev !== todayIST ? todayIST : prev));
  };

  const interval = setInterval(checkDateChange, 60000); // every 1 min
  return () => clearInterval(interval);
}, []);

  useEffect(() => {
    if (!activePatients?.length) return;

    const clinic =
      activePatients[0]?.clinic ||
      activePatients[0]?.appointment?.clinic ||
      null;

    if (clinic) setClinicInfo(clinic);
  }, [activePatients]);

  // Fetch Billing Settings only once
  // Fetch Billing Settings only once (but ensure it's for current clinic)
  useEffect(() => {
    if (!clinicId) return;

    // If we already have billingSettings and it clearly belongs to this clinic and has services -> skip
    const hasSettingsForThisClinic =
      billingSettings &&
      (String(billingSettings.clinicId || billingSettings._id) ===
        String(clinicId) ||
        String(billingSettings.clinic?._id || billingSettings.clinicId) ===
          String(clinicId));

    const hasServices =
      Array.isArray(billingSettings?.services) &&
      billingSettings.services.length > 0;

    // Fetch if we don't have settings for this clinic OR we don't have services
    if (hasSettingsForThisClinic && hasServices) return;

    // otherwise dispatch fetch
    dispatch(getBillingSettings(clinicId));
  }, [clinicId, dispatch]);

  // // Window focus refresh
  // useEffect(() => {
  //   const handleFocus = () => {
  //     if (clinicId)
  //       dispatch(
  //         getActivePatients({
  //           clinicId,
  //           type: "daily",
  //           date: new Date().toISOString().slice(0, 10),
  //         }),
  //       );
  //   };
  //   window.addEventListener("focus", handleFocus);
  //   return () => window.removeEventListener("focus", handleFocus);
  // }, [clinicId, dispatch]);

  const patients = useMemo(() => {
    return Array.isArray(activePatients) ? activePatients : [];
  }, [activePatients]);

  console.log("patients", patients);

  // Search Logic
  const [searchTerm, setSearchTerm] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef(null);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setShowSuggestions(true);
  };

  const filteredBills = useMemo(() => {
    if (!searchTerm.trim()) return [];
    const lower = searchTerm.toLowerCase();
    return patients
      .filter((p) => {
        const billNo = (p.billNumber || "").toLowerCase();
        const name = (p.patientName || p.name || "").toLowerCase();
        const uhid = (p.uhid || "").toLowerCase();
        return (
          billNo.includes(lower) || name.includes(lower) || uhid.includes(lower)
        );
      })
      .slice(0, 8);
  }, [searchTerm, patients]);

  const isUhid = (str) => {
    if (!str) return false;
    const trimmed = str.trim().toUpperCase();
    return (
      /^([A-Z]+-)?\d{4,}-\d{4,}$/.test(trimmed) ||
      /^[A-Z]{2,}-?\d+$/.test(trimmed) ||
      trimmed.includes("-2025-") ||
      trimmed.includes("-2024-")
    );
  };

  const normalizeLedgerToBill = (ledgerPayload, queryUhid) => {
    if (!ledgerPayload) return null;
    const getFirst = (arr) =>
      Array.isArray(arr) && arr.length > 0 ? arr[0] : arr;
    const b = Array.isArray(ledgerPayload)
      ? getFirst(ledgerPayload)
      : ledgerPayload;

    return {
      ...b,
      billNumber:
        b.billNumber || b.billNo || b.invoiceNo || b.invoiceId || null,
      _id: b._id || b.billId || b.id || null,
      patient: b.patient || { name: b.patientName || b.name || "Unknown" },
      uhid: b.uhid || queryUhid || b.patient?.uhid || "N/A",
      services: Array.isArray(b.services) ? b.services : b.items || [],
      totalAmount: Number(b.totalAmount || b.total || b.amount || 0),
      discount: Number(b.discount || 0),
      paymentMethod: b.paymentMethod || b.payment_mode || "cash",
      status: b.status || "paid",
      createdAt: b.createdAt || b.date || new Date().toISOString(),
    };
  };

  const handleSearchSubmit = async () => {
    const trimmed = searchTerm.trim();
    if (!trimmed)
      return toast.error("Please enter Bill Number, Patient Name, or UHID");
    if (!clinicId) return toast.error("Clinic not selected!");

    const exactBillMatch = patients.find(
      (p) =>
        p.billNumber && p.billNumber.toLowerCase() === trimmed.toLowerCase(),
    );
    if (exactBillMatch?.billNumber) {
      setSearchTerm(exactBillMatch.billNumber);
      // openViewBill(exactBillMatch.billNumber);
      setShowSuggestions(false);
      return;
    }

    if (isUhid(trimmed)) {
      const result = await dispatch(getLedger({ uhid: trimmed, clinicId }));
      if (getLedger.fulfilled.match(result)) {
        const data = result.payload;
        let bills = [];
        if (Array.isArray(data)) bills = data;
        else if (data?.bills) bills = data.bills;
        else if (data?.data)
          bills = Array.isArray(data.data) ? data.data : [data.data];
        else if (data) bills = [data];

        if (bills.length === 0)
          return toast.error(`No bills found for UHID: ${trimmed}`);

        const firstBill = normalizeLedgerToBill(bills[0], trimmed);
        if (!firstBill?.billNumber)
          return toast.error("Bill found but no BILL NUMBER");

        billCacheRef.current[firstBill.billNumber] = firstBill;
        setSearchTerm(firstBill.billNumber);
        // openViewBill(firstBill.billNumber);
        setShowSuggestions(false);
        return;
      }
    }

    const nameMatch = patients.find((p) =>
      (p.patientName || p.name || "")
        .toLowerCase()
        .includes(trimmed.toLowerCase()),
    );
    if (nameMatch?.billNumber && nameMatch.billNumber !== "-") {
      setSearchTerm(nameMatch.billNumber);
      // openViewBill(nameMatch.billNumber);
      setShowSuggestions(false);
      return;
    }

    toast.error("No bill found. Try exact Bill No, UHID, or Patient Name");
  };

  const handleSelectBill = (billNumber) => {
    setSearchTerm(billNumber);
    setShowSuggestions(false);
    // openViewBill(billNumber);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const allAvailableServices = useMemo(() => {
    const savedServices = Array.isArray(billingSettings?.services)
      ? billingSettings.services
      : [];

    // Filter logic:
    // - If svc has explicit clinicId/clinic -> match to current clinicId
    // - If svc has NO clinic info -> treat as global/default and include it
    const clinicServices = savedServices.filter((svc) => {
      const svcClinicId = svc?.clinicId || svc?.clinic?._id || svc?.clinic;
      if (!svcClinicId) return true; // global/default service -> include
      return String(svcClinicId) === String(clinicId);
    });

    console.debug("allAvailableServices:", {
      clinicId,
      raw: savedServices,
      filtered: clinicServices,
    });

    return clinicServices;
  }, [billingSettings?.services, clinicId]);

  const safeFormatDate = (raw) => {
    if (!raw || raw === "-") return "-";
    const d = new Date(raw);
    return isNaN(d.getTime())
      ? raw
      : d.toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
  };

  const resolveStatus = (p) =>
    p.billNumber && p.billNumber !== "-" ? "Paid" : "Unpaid";

  // Generate Bill Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPatient, setCurrentPatient] = useState(null);
  const [services, setServices] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [isGenerating, setIsGenerating] = useState(false);

  // Consultation / Follow-up fee inputs (UI only)
  const [consultationFee, setConsultationFee] = useState(
    () => Number(billingSettings?.consultationFees?.consultationFee) || 0,
  );
  const [followUpFee, setFollowUpFee] = useState(
    () => Number(billingSettings?.consultationFees?.followUpFee) || 0,
  );

  useEffect(() => {
    if (billingSettings?.consultationFees) {
      const cf = Number(billingSettings.consultationFees.consultationFee) || 0;
      const ff = Number(billingSettings.consultationFees.followUpFee) || 0;
      setConsultationFee(cf);
      setFollowUpFee(ff);
    }
  }, [billingSettings]);

  const openBillingForm = useCallback((p) => {
    setCurrentPatient(p);
    setServices([]);
    setDiscount(0);
    setPaymentMethod("cash");
    setIsModalOpen(true);
  }, []);

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentPatient(null);
    setServices([]);
    setDiscount(0);
    setPaymentMethod("cash");
    dispatch(clearBillingMessage());
  };

  const addService = () =>
    setServices((prev) => [
      ...prev,
      { name: "", quantity: 1, customAmount: 0 },
    ]);

  const updateService = (i, field, val) =>
    setServices((prev) =>
      prev.map((s, idx) =>
        idx === i
          ? {
              ...s,
              [field]:
                field === "quantity" || field === "customAmount"
                  ? Number(val) || 0
                  : val,
            }
          : s,
      ),
    );

  const removeService = (i) =>
    setServices((prev) => prev.filter((_, idx) => idx !== i));

  const handleServiceSelect = (i, value) => {
    // 👉 Custom service mode
    if (value === "__custom__" || value === "") {
      setServices((prev) => {
        // 🔴 check duplicate custom name later while typing
        return prev.map((s, idx) =>
          idx === i
            ? {
                ...s,
                _id: undefined,
                name: "",
                defaultAmount: 0,
                customAmount: 0,
                quantity: 1,
              }
            : s,
        );
      });
      return;
    }

    // 👉 Selected saved service
    const svc = allAvailableServices.find((s) => s._id === value);
    if (!svc) return;

    // 🔴 DUPLICATE CHECK (by name, case-insensitive)
    const alreadyExists = services.some(
      (s, idx) =>
        idx !== i &&
        s.name?.trim().toLowerCase() === svc.name.trim().toLowerCase(),
    );

    if (alreadyExists) {
      toast.error("This service already exists"); // 🔔 popup
      return;
    }

    // ✅ SAFE TO SET SERVICE
    setServices((prev) =>
      prev.map((s, idx) =>
        idx === i
          ? {
              _id: svc._id,
              name: svc.name,
              defaultAmount: svc.defaultAmount || 0,
              customAmount: 0,
              quantity: s.quantity || 1,
            }
          : s,
      ),
    );
  };

  const calculateTotal = () => {
    // Services total
    const servicesTotal = services.reduce((sum, s) => {
      const price = s.customAmount > 0 ? s.customAmount : s.defaultAmount || 0;
      return sum + price * (s.quantity || 1);
    }, 0);

    // Add only the selected fee
    let feeAmount = 0;
    if (selectedFeeType === "consultation") {
      feeAmount = Number(consultationFee) || 0;
    } else if (selectedFeeType === "followup") {
      feeAmount = Number(followUpFee) || 0;
    }
    // "none" → feeAmount stays 0

    const totalBeforeDiscount = servicesTotal + feeAmount;
    return Math.max(0, totalBeforeDiscount - Number(discount || 0));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsGenerating(true);

    // Step 1: First create validServices from the manually added services
    let validServices = services
      .filter((s) => s.name?.trim())
      .map((s) => {
        const price =
          s.customAmount > 0 ? s.customAmount : s.defaultAmount || 0;
        return {
          _id: s._id || `temp_${Date.now()}_${Math.random()}`,
          name: s.name.trim(),
          quantity: s.quantity || 1,
          amount: price,
          customAmount: price,
        };
      });

    // Step 2: NOW safely add the selected consultation/follow-up fee
    if (selectedFeeType === "consultation" && consultationFee > 0) {
      validServices.unshift({
        _id: "consultation_fee_auto",
        name: "Consultation Fee",
        quantity: 1,
        amount: Number(consultationFee),
        customAmount: Number(consultationFee),
      });
    } else if (selectedFeeType === "followup" && followUpFee > 0) {
      validServices.unshift({
        _id: "followup_fee_auto",
        name: "Follow-up Consultation Fee",
        quantity: 1,
        amount: Number(followUpFee),
        customAmount: Number(followUpFee),
      });
    }

    // Step 3: Final check - at least one service must exist
    if (validServices.length === 0) {
      setIsGenerating(false);
      toast.warn("Please select at least one service or consultation fee.");
      return;
    }

    // Rest of your code (perfect as it was)
    const totalBeforeDiscount = validServices.reduce(
      (sum, s) => sum + s.amount * (s.quantity || 1),
      0,
    );
    const finalTotal = Math.max(0, totalBeforeDiscount - Number(discount || 0));

    const fakeBillNumber = `BILL-${new Date().getFullYear()}-${String(
      Date.now(),
    ).slice(-6)}`;
    const fakeBill = {
      _id: `fake_${Date.now()}`,
      billNumber: fakeBillNumber,
      totalAmount: finalTotal,
      discount: Number(discount || 0),
      paymentMethod,
      status: "paid",
      services: validServices,
      createdAt: new Date().toISOString(),
      patient: { name: currentPatient.patientName || "Patient" },
      uhid: currentPatient.uhid || "N/A",
    };

    billCacheRef.current[fakeBillNumber] = fakeBill;

    dispatch(
      updateActivePatient({
        appointmentId: currentPatient.appointmentId,
        bill: {
          billId: fakeBill._id,
          billNumber: fakeBillNumber,
          totalAmount: finalTotal,
          discount: Number(discount || 0),
          paymentMethod,
          status: "paid",
          services: validServices,
        },
      }),
    );

    // toast.success(`Bill generated successfully! #${fakeBillNumber}`);

    try {
      const result = await dispatch(
        generateBill({
          clinicId,
          appointmentId: currentPatient.appointmentId,
          services: validServices,
          discount: Number(discount || 0),
          paymentMethod,
          status: "paid",
          forceGenerate: true,
          allowWithoutSettings: true,
        }),
      );

      if (generateBill.fulfilled.match(result)) {
        const realBill = result.payload?.bill || result.payload;
        billCacheRef.current[realBill.billNumber] = realBill;
        dispatch(
          updateActivePatient({
            appointmentId: currentPatient.appointmentId,
            bill: {
              billId: realBill._id,
              billNumber: realBill.billNumber,
              totalAmount: realBill.totalAmount,
              services: realBill.services || validServices,
            },
          }),
        );
        toast.success(`Bill generated successfully! #${realBill.billNumber}`);
        //         toast.success(
        //   `🧾 Bill generated successfully! #${realBill.billNumber}`,
        //   { toastId: `bill-${realBill.billNumber}` }
        // );
      }
    } catch (err) {
      console.log("Backend fail, but fake bill is working!", err);
    }

    closeModal();
    setIsGenerating(false);
  };

  useEffect(() => {
    if (!clinicId) return;
    const refresh = () => {
      const payload = {
        clinicId,
        type: viewType,
      };

      if (viewType === "daily" || viewType === "weekly") {
        payload.date = selectedDate;
      }

      if (viewType === "range") {
        if (!startDate || !endDate) return; // safety
        payload.startDate = startDate;
        payload.endDate = endDate;
      }

      dispatch(getActivePatients(payload));
    };
    refresh();
    const interval = setInterval(refresh, 20000);
    return () => clearInterval(interval);
  }, [clinicId, viewType, selectedDate, startDate, endDate, dispatch]);

  // View Bill Modal
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingBillNumber, setViewingBillNumber] = useState(null);

  const openViewBill = useCallback((billNumber) => {
    if (!billNumber || billNumber === "-" || billNumber === "N/A") return;
    setViewingBillNumber(billNumber);
    setIsViewModalOpen(true);
  }, []);

  const currentBill = useMemo(() => {
    if (!viewingBillNumber) return null;

    const cached = billCacheRef.current[viewingBillNumber];
    if (cached) return cached;

    const patient = patients.find((p) => p.billNumber === viewingBillNumber);
    if (!patient) return null;

    const servicesArray = (() => {
      if (!patient.services) return [];
      if (typeof patient.services === "string" && patient.services.trim()) {
        return [{ name: patient.services.trim(), quantity: 1 }];
      }
      if (Array.isArray(patient.services)) {
        return patient.services.map((s) =>
          typeof s === "string"
            ? { name: s.trim(), quantity: 1 }
            : { ...s, name: s.name || "Unnamed Service" },
        );
      }
      return [];
    })();

    const bill = {
      _id: patient.billId || null,
      billNumber: patient.billNumber,
      totalAmount: patient.totalAmount || 0,
      discount: patient.discount || 0,
      paymentMethod: patient.paymentMethod || "cash",
      uhid: patient.uhid || "N/A",
      patient: { name: patient.patientName || "Unknown" },
      services: servicesArray,
      createdAt: patient.dateTime || new Date(),
      address: patient.address,
    };

    billCacheRef.current[viewingBillNumber] = bill;
    return bill;
  }, [viewingBillNumber, patients]);

  const handleDownloadPdf = () => {
    if (pdfLoading || !currentBill?._id) {
      toast.error("PDF not available");
      return;
    }
    dispatch(downloadBillPdf({ billId: currentBill._id, clinicId }));
  };
  const allowedPaymentMethods = useMemo(() => {
    const pm = billingSettings?.paymentMethods;
    if (!pm) return [];

    return Object.entries(pm)
      .filter(([_, enabled]) => enabled === true)
      .map(([method]) => method);
  }, [billingSettings]);
  useEffect(() => {
    if (allowedPaymentMethods.length > 0) {
      setPaymentMethod(allowedPaymentMethods[0]);
    }
  }, [allowedPaymentMethods]);

  const paymentLabels = {
    cash: "Cash",
    upi: "UPI",
    card: "Card",
    insurance: "Insurance",
  };

  const isDuplicateService = (name, indexToIgnore = null) => {
    return services.some((s, idx) => {
      if (idx === indexToIgnore) return false; // ignore current row
      return s.name?.trim().toLowerCase() === name.trim().toLowerCase();
    });
  };

  return (
    <>
      <style jsx>{`
        /* Highlight searched row (Appointments style) */
        .tr.highlight {
          background-color: #e8f6ff;
        }

        .tr.highlight:hover {
          background-color: #dff1ff;
        }
        .table-wrapper {
          max-height: 450px;
          overflow-y: auto;
          border-radius: 8px;
          border: 1px solid #e5e7eb;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 16px;
          flex-wrap: wrap;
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
          font-weight: 600;
          cursor: pointer;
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
          font-weight: 600;
        }

        /* Your Full Beautiful CSS - Same as before */
        .container {
          padding: 20px;
          font-family: system-ui, sans-serif;

          min-height: 100vh;
        }
        .card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          padding: 20px;
          margin-bottom: 20px;
        }
        .section-title {
          font-size: 22px;
          font-weight: 700;
          color: #2c3e50;
          margin: 0 0 20px 0;
        }
        .search-container {
          display: flex;
          gap: 8px;
          position: relative;
        }
        .search-input {
          flex: 1;
          padding: 12px 16px;
          font-size: 15px;
          border: 2px solid #ddd;
          border-radius: 8px;
          outline: none;
        }
        .search-input:focus {
          border-color: #239eb9;
        }
        .search-btn {
          padding: 10px 16px;
          background: #239eb9;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }
        .suggestions {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          max-height: 240px;
          overflow-y: auto;
          z-index: 20;
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        }
        .suggestion-item {
          padding: 12px 16px;
          cursor: pointer;
          border-bottom: 1px solid #eee;
        }
        .suggestion-item:hover {
          background: #f0f8ff;
        }
        .table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
        }
        .th {
          background: #f1f3f5;
          padding: 12px 10px;
          text-align: left;
          font-weight: 600;
          color: #34495e;
          border-bottom: 2px solid #dee2e6;
        }
        .td {
          padding: 12px 10px;
          border-bottom: 1px solid #eee;
        }
        .tr:hover {
          background: #f8fdff;
        }
        .btn {
          padding: 8px 14px;
          border: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          margin-right: 6px;
        }
        .btn-green {
          background: #28a745;
          color: white;
        }
        .btn-green:disabled {
          background: #6c757d;
          cursor: not-allowed;
        }
        .btn-blue {
          background: #239eb9;
          color: white;
        }
        .badge {
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
        }
        .badge.paid {
          background: #d4edda;
          color: #155724;
        }
        .badge.unpaid {
          background: #f8d7da;
          color: #721c24;
        }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 9999;
        }
        .modal {
          background: white;
          border-radius: 16px;
          width: 95%;
          max-width: 700px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        .modal-header {
          padding: 20px 24px 16px;
          font-size: 20px;
          font-weight: 700;
          color: #2c3e50;
          border-bottom: 1px solid #eee;
        }
        .modal-body {
          padding: 24px;
        }
        .form-group {
          margin-bottom: 20px;
        }
        .form-label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #444;
        }
        .form-input,
        .form-select {
          width: 100%;
          padding: 12px;
          border: 1px solid #ddd;
          border-radius: 8px;
          font-size: 15px;
        }
        .form-row {
          display: flex;
          gap: 10px;
          align-items: center;
          margin-bottom: 10px;
          flex-wrap: wrap;
        }
        .input-sm {
          width: 90px;
        }
        .btn-remove {
          background: #dc3545;
          color: white;
          border: none;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
        }
        .btn-add {
          background: #007bff;
          color: white;
          padding: 10px 16px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
        }
        .total-box {
          background: #e8f5e9;
          padding: 16px;
          border-radius: 10px;
          font-size: 22px;
          font-weight: bold;
          text-align: right;
          color: #155724;
        }
        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #eee;
        }
        .btn-cancel {
          background: #f8f9fa;
          color: #6c757d;
          padding: 12px 20px;
          border: 1px solid #ddd;
          border-radius: 8px;
          cursor: pointer;
        }
        .btn-submit {
          background: #28a745;
          color: white;
          padding: 12px 24px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }
        .bill-modal {
          max-width: 800px;
          width: 95%;
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          max-height: 90vh;
        }
        .bill-header {
          background: linear-gradient(135deg, #239eb9, #1e7e94);
          color: white;
          padding: 20px 30px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
          flex-shrink: 0;
        }
        .bill-title h2 {
          margin: 0;
          font-size: 26px;
        }
        .bill-no {
          font-size: 18px;
          opacity: 0.9;
        }
        .clinic-info h3 {
          margin: 0 0 6px 0;
          font-size: 20px;
          font-weight: 700;
        }

        .clinic-info p {
          margin: 0; /* 👈 removes extra gap */
          line-height: 1.4; /* 👈 tight but readable */
          font-size: 14px;
          opacity: 0.95;
        }

        .clinic-address-line + .clinic-address-line {
          margin-top: 2px; /* 👈 tiny controlled gap */
        }

        .bill-body {
          padding: 30px;
          overflow: auto;
          flex: 1;
          min-height: 0;
        }
        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
          margin-bottom: 20px;
          font-size: 15px;
        }
        .uhid-badge {
          background: #e3f2fd;
          color: #1976d2;
          padding: 4px 10px;
          border-radius: 6px;
          font-weight: bold;
        }
        .status-badge.paid {
          background: #d4edda;
          color: #155724;
          padding: 6px 12px;
          border-radius: 20px;
          font-weight: bold;
          text-transform: uppercase;
          font-size: 12px;
        }
        .divider {
          border: none;
          border-top: 2px dashed #ddd;
          margin: 20px 0;
        }
        .services-table {
          width: 100%;
          border-collapse: collapse;
          margin: 16px 0;
          font-size: 14px;
        }
        .services-table th {
          background: #f8f9fa;
          padding: 12px;
          text-align: left;
          border-bottom: 2px solid #dee2e6;
        }
        .services-table td {
          padding: 12px;
          border-bottom: 1px solid #eee;
        }
        .text-center {
          text-align: center;
        }
        .text-right {
          text-align: right;
        }
        .total-summary {
          margin-top: 24px;
          background: #f8f9fa;
          padding: 16px;
          border-radius: 10px;
          font-size: 16px;
        }
        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
        }
        .discount {
          color: #d32f2f;
        }
        .total-row {
          font-size: 20px;
          font-weight: bold;
          color: #155724;
          border-top: 2px solid #ddd;
          padding-top: 12px;
          margin-top: 8px;
        }
        .bill-footer {
          margin-top: 30px;
          text-align: center;
          color: #666;
          font-style: italic;
        }
        .bill-modal .form-actions {
          padding: 20px 30px;
          background: #f8f9fa;
          border-top: 1px solid #eee;
          position: sticky;
          bottom: 0;
          z-index: 50;
          box-shadow: 0 -6px 18px rgba(0, 0, 0, 0.04);
        }
        @media (max-width: 600px) {
          .search-container {
            flex-direction: column;
          }
          .search-btn {
            width: 100%;
          }
        }

        /* Fees row - put consultation and follow-up side-by-side nicely */
        .fees-row {
          display: flex;
          gap: 12px;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        /* Ensure fee-group inputs don't overflow and look consistent */
        .fee-group .form-input {
          width: 100%;
          box-sizing: border-box;
        }

        /* Mobile: stack vertically */
        @media (max-width: 600px) {
          .fees-row {
            flex-direction: column;
          }
          .fee-group {
            margin-left: 0 !important;
          }
        }
      `}</style>

      <div className="container">
        {/* Search Bar */}

        {/* Patients Table */}
        <div className="card">
          {/* HEADER */}
          <div className="header">
            <h2 className="section-title">Active Patients & Billing</h2>

            <div className="search-container" ref={searchRef}>
              <input
                type="text"
                className="search-input"
                placeholder="Search by Bill No or UHID"
                value={searchTerm}
                onChange={handleSearchChange}
                onFocus={() => setShowSuggestions(true)}
              />
              <button className="search-btn" onClick={handleSearchSubmit}>
                {ledgerLoading ? "Searching..." : "Search"}
              </button>

              {showSuggestions && filteredBills.length > 0 && (
                <div className="suggestions">
                  {filteredBills.map((p) => (
                    <div
                      key={p.billNumber || p._id}
                      className="suggestion-item"
                      onClick={() => handleSelectBill(p.billNumber)}
                    >
                      <strong>{p.billNumber}</strong> → {p.patientName}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* TABS + DATE */}
          <div className="calendar-toggle">
            <button
              className={`tab-button ${viewType === "daily" ? "active" : ""}`}
              onClick={() => setViewType("daily")}
            >
              Daily View
            </button>

            <button
              className={`tab-button ${viewType === "weekly" ? "active" : ""}`}
              onClick={() => setViewType("weekly")}
            >
              Weekly View
            </button>

            <button
              className={`tab-button ${viewType === "range" ? "active" : ""}`}
              onClick={() => setViewType("range")}
            >
              Date Range
            </button>

            {(viewType === "daily" || viewType === "weekly") && (
              <input
                type="date"
                className="input"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            )}

            {viewType === "range" && (
              <>
                <input
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <span style={{ fontWeight: 600 }}>to</span>
                <input
                  type="date"
                  className="input"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </>
            )}
          </div>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th className="th">S.No</th>
                  <th className="th">Patient Name</th>
                  <th className="th">Bill No</th>
                  <th className="th">Amount Paid</th>
                  <th className="th">Concession</th>
                  <th className="th">Services</th>
                  <th className="th">Date</th>
                  <th className="th">Payment</th>
                  <th className="th">Status</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.length > 0 ? (
                  patients
                    .filter((p) => {
                      if (!searchTerm.trim()) return true;
                      const q = searchTerm.toLowerCase();

                      return (
                        (p.billNumber || "").toLowerCase().includes(q) ||
                        (p.patientName || p.name || "")
                          .toLowerCase()
                          .includes(q) ||
                        (p.uhid || "").toLowerCase().includes(q)
                      );
                    })
                    .map((p, i) => {
                      const servicesText = (() => {
                        if (!p.services) return "-";
                        if (Array.isArray(p.services)) {
                          return p.services
                            .map((s) =>
                              typeof s === "string" ? s : s.name || "Unnamed",
                            )
                            .filter(Boolean)
                            .join(", ");
                        }
                        if (typeof p.services === "string") {
                          return p.services.trim();
                        }
                        return "-";
                      })();
                      return (
                        <tr
                          key={p._id || i}
                          className={`tr ${
                            searchTerm.trim() &&
                            ((p.billNumber || "")
                              .toLowerCase()
                              .includes(searchTerm.toLowerCase()) ||
                              (p.patientName || p.name || "")
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase()) ||
                              (p.uhid || "")
                                .toLowerCase()
                                .includes(searchTerm.toLowerCase()))
                              ? "highlight"
                              : ""
                          }`}
                        >
                          <td className="td">{i + 1}</td> {/* SERIAL NUMBER */}
                          <td className="td">
                            {p.patientName || p.name || "-"}
                          </td>
                          <td className="td">{p.billNumber || "-"}</td>
                          <td className="td">₹{p.totalAmount || 0}</td>
                          <td className="td">₹{p.discount || 0}</td>
                          <td className="td">{servicesText}</td>
                          <td className="td">
                            {safeFormatDate(p.dateTime || p.createdAt)}
                          </td>
                          <td className="td">
                            {paymentLabels[p.paymentMethod] || "-"}
                          </td>
                          <td className="td">
                            <span
                              className={`badge ${resolveStatus(p).toLowerCase()}`}
                            >
                              {resolveStatus(p)}
                            </span>
                          </td>
                          <td className="td">
                            <button
                              className="btn btn-green"
                              onClick={() => openBillingForm(p)}
                              disabled={
                                isGenerating || resolveStatus(p) === "Paid"
                              }
                            >
                              {isGenerating ? "..." : "Generate"}
                            </button>
                            <button
                              className="btn btn-blue"
                              onClick={() => openViewBill(p.billNumber)}
                              disabled={!p.billNumber || p.billNumber === "-"}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })
                ) : (
                  <tr>
                    <td
                      colSpan="10"
                      style={{
                        textAlign: "center",
                        padding: "40px",
                        color: "#666",
                      }}
                    >
                      {activePatientsLoading
                        ? "Loading patients..."
                        : "No active patients"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Generate Bill Modal */}
          {isModalOpen && (
            <div className="modal-overlay" onClick={closeModal}>
              <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                  Generate Bill – {currentPatient?.patientName || "Patient"}
                </div>
                <div className="modal-body">
                  <form onSubmit={handleSubmit}>
                    <div className="form-group">
                      <label className="form-label">Services</label>
                      {services.map((s, i) => (
                        <div key={i} className="form-row">
                          <select
                            className="form-select"
                            value={s._id || ""}
                            onChange={(e) =>
                              handleServiceSelect(i, e.target.value)
                            }
                            style={{ flex: 1 }}
                          >
                            <option value="">
                              -- Select Service or Add Custom --
                            </option>
                            <option value="__custom__">
                              Add Custom Service
                            </option>

                            {allAvailableServices.map((svc) => (
                              <option
                                key={
                                  svc._id ||
                                  `custom-${svc.name}-${Math.random()}`
                                }
                                value={svc._id}
                              >
                                {svc.name} (₹
                                {svc.defaultAmount || svc.customAmount || 0})
                                {svc.isCustom && " (Custom)"}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="Custom name"
                            value={s.name}
                            readOnly={!!s._id}
                            onChange={(e) => {
                              const value = e.target.value;

                              if (isDuplicateService(value, i)) {
                                toast.error("This service already exists"); // 🔔 popup
                                return;
                              }

                              updateService(i, "name", value);
                            }}
                            style={{ width: "180px" }}
                          />
                          <input
                            type="number"
                            className="form-input input-sm"
                            placeholder="Qty"
                            value={s.quantity}
                            onChange={(e) =>
                              updateService(i, "quantity", e.target.value)
                            }
                            min="1"
                          />
                          <input
                            type="number"
                            className="form-input input-sm"
                            placeholder="Price"
                            value={
                              s.customAmount > 0
                                ? s.customAmount
                                : s.defaultAmount || ""
                            }
                            onChange={(e) =>
                              updateService(i, "customAmount", e.target.value)
                            }
                            min="0"
                            step="0.01"
                          />
                          <button
                            type="button"
                            className="btn-remove"
                            onClick={() => removeService(i)}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="btn-add"
                        onClick={addService}
                      >
                        + Add Service
                      </button>
                    </div>

                    <div className="form-group">
                      <label
                        className="form-label"
                        style={{
                          fontSize: "18px",
                          fontWeight: "700",
                          color: "#2c3e50",
                        }}
                      >
                        Fee
                      </label>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "12px",
                          marginTop: "12px",
                        }}
                      >
                        {/* Consultation Fee Option */}
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "12px 16px",
                            background:
                              selectedFeeType === "consultation"
                                ? "#e3f2fd"
                                : "#f8f9fa",
                            border: "2px solid",
                            borderColor:
                              selectedFeeType === "consultation"
                                ? "#239eb9"
                                : "#ddd",
                            borderRadius: "10px",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                          onClick={() => setSelectedFeeType("consultation")}
                        >
                          <input
                            type="radio"
                            name="feeType"
                            checked={selectedFeeType === "consultation"}
                            onChange={() => setSelectedFeeType("consultation")}
                            style={{ marginRight: "12px" }}
                          />
                          <div style={{ flex: 1 }}>
                            <strong>First Visit Consultation charges</strong>
                          </div>
                          <div
                            style={{
                              fontSize: "18px",
                              fontWeight: "bold",
                              color: "#239eb9",
                            }}
                          >
                            ₹{consultationFee}
                          </div>
                        </label>

                        {/* Follow-up Fee Option */}
                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "12px 16px",
                            background:
                              selectedFeeType === "followup"
                                ? "#e8f5e9"
                                : "#f8f9fa",
                            border: "2px solid",
                            borderColor:
                              selectedFeeType === "followup"
                                ? "#28a745"
                                : "#ddd",
                            borderRadius: "10px",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                          onClick={() => setSelectedFeeType("followup")}
                        >
                          <input
                            type="radio"
                            name="feeType"
                            checked={selectedFeeType === "followup"}
                            onChange={() => setSelectedFeeType("followup")}
                            style={{ marginRight: "12px" }}
                          />
                          <div style={{ flex: 1 }}>
                            <strong>
                              Follow-up Visit Consultation charges
                            </strong>
                          </div>
                          <div
                            style={{
                              fontSize: "18px",
                              fontWeight: "bold",
                              color: "#28a745",
                            }}
                          >
                            ₹{followUpFee}
                          </div>
                        </label>

                        <label
                          style={{
                            display: "flex",
                            alignItems: "center",
                            padding: "12px 16px",
                            background:
                              selectedFeeType === "none"
                                ? "#fff3cd"
                                : "#f8f9fa",
                            border: "2px solid",
                            borderColor:
                              selectedFeeType === "none" ? "#ffc107" : "#ddd",
                            borderRadius: "10px",
                            cursor: "pointer",
                            transition: "all 0.2s",
                          }}
                          onClick={() => setSelectedFeeType("none")}
                        >
                          <input
                            type="radio"
                            name="feeType"
                            checked={selectedFeeType === "none"}
                            onChange={() => setSelectedFeeType("none")}
                            style={{ marginRight: "12px" }}
                          />
                          <div style={{ flex: 1 }}>
                            <strong>No Consultation Fee</strong>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Extra Discount (₹)</label>
                      <input
                        type="number"
                        className="form-input"
                        value={discount}
                        onChange={(e) =>
                          setDiscount(Math.max(0, Number(e.target.value) || 0))
                        }
                        min="0"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <strong>Total Amount</strong>
                      </label>
                      <div className="total-box">₹{calculateTotal()}</div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Payment Method</label>
                      <select
                        className="form-select"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      >
                        {allowedPaymentMethods.map((method) => (
                          <option key={method} value={method}>
                            {method.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn-cancel"
                        onClick={closeModal}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn-submit"
                        disabled={billLoading || isGenerating}
                      >
                        {billLoading || isGenerating
                          ? "Generating..."
                          : "Generate Bill"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* View Bill Modal */}

          {isViewModalOpen && (
            <div
              className="modal-overlay"
              onClick={() => setIsViewModalOpen(false)}
            >
              <div
                className="modal bill-modal"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Beautiful Header */}
                <div className="bill-header">
                  <div className="bill-title">
                    <h2>Tax Invoice / Bill</h2>
                    <span className="bill-no">
                      Bill No: {viewingBillNumber}
                    </span>
                  </div>

                  <div className="clinic-info">
                    <h3>{clinicInfo.clinicName || "Clinic Name"}</h3>
                    <p className="clinic-address-line">
                      {clinicInfo?.address || "No address available"}
                    </p>
                    <p className="clinic-address-line">
                      {clinicInfo
                        ? `${clinicInfo.village}, ${clinicInfo.city}, ${clinicInfo.state}`
                        : "Location not available"}
                    </p>
                  </div>
                </div>

                <div className="bill-body">
                  {/* Patient Info */}
                  <div className="info-grid">
                    <div>
                      <strong>Patient Name:</strong>{" "}
                      <span>
                        {currentBill?.patient?.name ||
                          currentBill?.patientName ||
                          "N/A"}
                      </span>
                    </div>
                    <div>
                      <strong>UHID:</strong>{" "}
                      <span className="uhid-badge">
                        {currentBill?.uhid || "N/A"}
                      </span>
                    </div>
                    <div>
                      <strong>Date & Time:</strong>{" "}
                      <span>
                        {new Date(
                          currentBill?.createdAt || new Date(),
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div>
                      <strong>Status:</strong>{" "}
                      <span className="status-badge paid">PAID</span>
                    </div>
                  </div>

                  <hr className="divider" />

                  {/* Services Table */}
                  <h4>Services</h4>
                  <table className="services-table">
                    <thead>
                      <tr>
                        <th>S.No</th>
                        <th>Service Name</th>
                        <th className="text-center">Qty</th>
                        <th className="text-right">Rate</th>
                        <th className="text-right">Amount</th>
                      </tr>
                    </thead>

                    <tbody>
                      {(() => {
                        let servicesList = [];

                        // Step 1: Extract from currentBill.services
                        if (currentBill?.services) {
                          if (
                            typeof currentBill.services === "string" &&
                            currentBill.services.trim()
                          ) {
                            servicesList = [
                              {
                                name: currentBill.services.trim(),
                                quantity: 1,
                              },
                            ];
                          } else if (Array.isArray(currentBill.services)) {
                            servicesList = currentBill.services
                              .map((s) =>
                                typeof s === "string"
                                  ? { name: s.trim(), quantity: 1 }
                                  : { ...s, name: s.name || "Unnamed Service" },
                              )
                              .filter((s) => s.name);
                          }
                        }

                        // Step 2: If empty, fallback to consultation/followup fees

                        // Step 3: Render
                        return servicesList.length > 0 ? (
                          servicesList.map((s, i) => {
                            const rate =
                              s.amount ||
                              s.customAmount ||
                              currentBill?.totalAmount ||
                              0;
                            const qty = s.quantity || 1;
                            const amount = rate * qty;

                            return (
                              <tr key={i}>
                                <td>{i + 1}</td>
                                <td>{s.name}</td>
                                <td className="text-center">{qty}</td>
                                <td className="text-right">
                                  ₹{Number(rate).toFixed(2)}
                                </td>
                                <td className="text-right">
                                  ₹{Number(amount).toFixed(2)}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td
                              colSpan="5"
                              className="text-center"
                              style={{ color: "#999", fontStyle: "italic" }}
                            >
                              No services listed
                            </td>
                          </tr>
                        );
                      })()}
                    </tbody>
                  </table>

                  {/* Total */}
                  <div className="total-summary">
                    <div className="summary-row">
                      <span>Subtotal</span>
                      <span>
                        ₹
                        {(
                          (currentBill?.totalAmount || 0) +
                          (currentBill?.discount || 0)
                        ).toFixed(2)}
                      </span>
                    </div>
                    <div className="summary-row">
                      <span>Discount</span>
                      <span className="discount">
                        -₹{(currentBill?.discount || 0).toFixed(2)}
                      </span>
                    </div>
                    <div className="summary-row total-row">
                      <strong>Total Amount</strong>
                      <strong>
                        ₹{(currentBill?.totalAmount || 0).toFixed(2)}
                      </strong>
                    </div>
                    <div className="summary-row">
                      <span>Paid via</span>
                      <strong>
                        {(currentBill?.paymentMethod || "cash").toUpperCase()}
                      </strong>
                    </div>
                  </div>

                  <div className="bill-footer">
                    <p>Thank you for choosing us!</p>
                    <small>
                      Generated on {new Date().toLocaleString("en-IN")}
                    </small>
                  </div>
                </div>

                {/* === FINAL FIXED BUTTONS === */}
                <div
                  className="form-actions"
                  style={{
                    padding: "20px 30px",
                    background: "#f8f9fa",
                    borderTop: "1px solid #eee",
                  }}
                >
                  <button
                    className="btn-cancel"
                    onClick={() => setIsViewModalOpen(false)}
                  >
                    Close
                  </button>

                  <button
                    className="btn-submit"
                    onClick={handleDownloadPdf}
                    disabled={pdfLoading || !currentBill?._id}
                    style={{
                      minWidth: "220px",
                      background: currentBill?._id ? "#28a745" : "#dc3545",
                      fontWeight: "bold",
                    }}
                  >
                    {pdfLoading
                      ? "Opening PDF..."
                      : currentBill?._id
                        ? "Print / Download PDF"
                        : "PDF Not Available"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

Billing.propTypes = {
  patients: PropTypes.array,
  clinicId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default Billing;

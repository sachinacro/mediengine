import React, { useEffect, useState } from "react";
import {
  // fetchAdvancedAnalyticsData,
  fetchAnalyticsData,
  setTimeFrame,
  fetchClinicAnalytics,
  fetchPrescriptionAnalytics,
  fetchFinanceAnalytics,
  fetchCertificateAnalytics,
  fetchFeedbackAnalytics,
  fetchGrowthAnalytics,
} from "../redux/Slices/analyticsSlice";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  AreaChart, // Option 4 के लिए
  Area, // Option 4 के लिए
  RadialBarChart, // Option 6 के लिए
  RadialBar,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  FaUserInjured,
  FaUserPlus,
  FaUserCheck,
  FaStar,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
  FaBars,
  FaNotesMedical,
} from "react-icons/fa";
import DoctorSidebar from "./DoctorSidebar";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { frame } from "framer-motion";

const ClinicalAnalytics = () => {
  const dispatch = useDispatch();
  const {
    timeFrame,
    metrics,
    advancedMetrics,
    clinicAnalytics,
    prescriptionAnalytics,
    financeAnalytics,
    certificateAnalytics,
    feedbackAnalytics,
    growthAnalytics,
    // loading,
  } = useSelector((state) => state.analytics);
  const navigate = useNavigate();

  const clinicId = localStorage.getItem("selectedClinicId");
  useEffect(() => {
    if (!clinicId) return;

    dispatch(fetchAnalyticsData({ clinicId, timeFrame }));
    dispatch(fetchClinicAnalytics({ clinicId, mode: timeFrame, limit: 7 }));
  }, [clinicId, timeFrame]);

  useEffect(() => {
    if (!clinicId) return;

    const timer = setTimeout(() => {
      dispatch(
        fetchPrescriptionAnalytics({ clinicId, mode: timeFrame, limit: 7 }),
      );
      dispatch(fetchFinanceAnalytics({ clinicId, mode: timeFrame, limit: 7 }));
      dispatch(
        fetchCertificateAnalytics({ clinicId, mode: timeFrame, limit: 7 }),
      );
      dispatch(fetchFeedbackAnalytics({ clinicId, mode: timeFrame, limit: 7 }));
      dispatch(fetchGrowthAnalytics({ clinicId, mode: timeFrame, limit: 7 }));
    }, 600);

    return () => clearTimeout(timer);
  }, [clinicId, timeFrame]);

  // 👇 API response mapping from clinicAnalytics with proper fallbacks
  const trendsData = clinicAnalytics?.trends || [];
  const peakHoursData = clinicAnalytics?.peakHours || [];
  const newVsFollowUp = clinicAnalytics?.newVsFollowUp || {};
  // const diseaseTrendData = clinicAnalytics?.diseaseTrend || [];
  // const seasonalIllnessData = clinicAnalytics?.seasonal || [];
  const genderRatioDataFromAPI = clinicAnalytics?.genderRatio || [];
  const followComplianceData = clinicAnalytics?.followCompliance || [];
  const investigationsData = clinicAnalytics?.investigations || [];
  const ageWiseData = clinicAnalytics?.ageWise || [];
  const diseaseAnalytics = clinicAnalytics?.diseaseAnalytics || {};
const investigations = clinicAnalytics?.investigations || {};
  const investigations2 = clinicAnalytics?.investigations2 || {};
const avgDrugsMetric =
  prescriptionAnalytics?.data?.avgDrugsPerPrescription?.[0] || null;

  console.log("Disease Analytics Data:", diseaseAnalytics);

  const currentMetrics = metrics[timeFrame] || {};
  const currentMetricsData = currentMetrics.data || {};
  const {
    totalPatients = 0,
    appointments = 0,
    newPatients = 0,
    followUpPatients = 0,
    rating = 0,
    revenue = 0,
  } = currentMetricsData || {};

  const appointmentsCount = Math.floor(Number(appointments || 0));

  const newCurrentMetrics = advancedMetrics[timeFrame] || {};
  console.log("Advanced Metrics for", timeFrame, ":", newCurrentMetrics);
    const getActiveTrendData = (trendData, mode) => {
  if (!Array.isArray(trendData)) return [];

  // 🔥 latest bucket always first hota hai (backend ne order same rakha hai)
  const latest = trendData[0];

  // agar usme data hi nahi hai
  if (!latest || !Array.isArray(latest.data)) return [];

  return latest.data;
};

  //  STEP 1: Patient Volume Trends - Always use monthly data from API
  const patientVolumeData = {
    Monthly: trendsData.map((item) => ({
      date: item.label,
      patients: item.count,
    })),
  };
  const currentVolume = patientVolumeData["Monthly"] || [];

  //  STEP 2: Peak Consultation Hours - Use clinicAnalytics peakHours data directly
  const peakConsultationHoursData = peakHoursData.map((item) => ({
    time: item._id, // "_id" → chart key "time"
    patients: item.count,
  }));

  console.log("Mapped consultation hours:", peakConsultationHoursData);

  //  STEP 3: New vs Follow-Up - Using percentage data from API
  const newVsFollowUpData = [
    {
      type: "New Patients",
      percentage: newVsFollowUp?.percentage?.new || 0,
      count: newVsFollowUp?.total?.new || 0,
      value: newVsFollowUp?.percentage?.new || 0, // For chart display
      fullLabel: "New Patients",
      color: "#186476",
    },
    {
      type: "Follow-up Patients",
      percentage: newVsFollowUp?.percentage?.followUp || 0,
      count: newVsFollowUp?.total?.followUp || 0,
      value: newVsFollowUp?.percentage?.followUp || 0,
      fullLabel: "Follow-up Patients",
      color: "#25bfdb",
    },
  ];

  // Calculate total patients for display
  const totalNewFollowUp =
    (newVsFollowUp?.total?.new || 0) + (newVsFollowUp?.total?.followUp || 0);

  console.log("New vs Follow-up Data:", {
    rawData: newVsFollowUp,
    chartData: newVsFollowUpData,
    total: totalNewFollowUp,
  });



  // Disease trends from API - Updated for CD and NCD data
  const diseaseTrendsData = {
    cdData: diseaseAnalytics?.cdTrend?.data || [],
    ncdData: diseaseAnalytics?.ncdTrend?.data || [],
  };
 const cdChartData = getActiveTrendData(
  diseaseAnalytics?.cdTrend?.data
);

const ncdChartData = getActiveTrendData(
  diseaseAnalytics?.ncdTrend?.data
);





  const avgDrugsChartData = avgDrugsMetric
  ? [
      {
        label: "Avg Drugs / Prescription",
        value: Number(avgDrugsMetric.avgDrugsPerPrescription.toFixed(2)),
      },
    ]
  : [];
const maxValue = Math.max(...avgDrugsChartData.map(d => d.value));


const yTicks = Array.from(
  { length: maxValue + 1 },
  (_, i) => i
);




  // Combine all diseases for the radial chart (optional)
  const allDiseasesData = [
    ...(diseaseAnalytics?.cdTrend?.data?.map((item) => ({
      name: item.disease || "Unknown",
      patients: item.patientCount || 0,
      type: "CD",
    })) || []),
    ...(diseaseAnalytics?.ncdTrend?.data?.map((item) => ({
      name: item.disease || "Unknown",
      patients: item.count || 0,
      type: "NCD",
    })) || []),
  ];

  console.log("Disease Analytics Data:", {
    cdData: diseaseTrendsData.cdData,
    ncdData: diseaseTrendsData.ncdData,
    allDiseases: allDiseasesData,
  });

  // Assuming ageWiseData is the backend response
const ageWiseDiseaseData = ageWiseData
  .flatMap((month) => month.data || []) // get all age groups from all months
  .map((item) => ({
    ageGroup: item._id,
    patients: item.count,
  }));


  // Gender Ratio Data - Updated to show counts properly
  const totalGender = genderRatioDataFromAPI.reduce(
    (sum, item) => sum + (item.count || 0),
    0,
  );

  const genderRatioData = genderRatioDataFromAPI.map((item) => {
    const count = item.count || 0;
    const percentage = totalGender ? (count / totalGender) * 100 : 0;

    return {
      gender:
        item._id?.charAt(0).toUpperCase() + item._id?.slice(1) || "Unknown",
      count: count,
      percentage: Number(percentage.toFixed(2)), // Round to 2 decimal places
      displayText: `${item._id?.charAt(0).toUpperCase() + item._id?.slice(1) || "Unknown"} (${count})`,
    };
  });

  console.log("Gender Ratio Data:", {
    raw: genderRatioDataFromAPI,
    processed: genderRatioData,
    total: totalGender,
  });

  // Follow-up compliance data
  const followUpComplianceData = followComplianceData.map((item) => ({
    interval: item._id,
    compliance: item.percentage || item.count,
  }));

  // Investigation Utilization Data - Updated for your API structure
  // const investigationUtilizationData = investigationsData.map((item) => ({
  //   lab: item.lab || "Unknown Lab",
  //   count: item.count || 0,
  //   month: item.month || 0,
  //   displayName: `${item.lab || "Unknown"} (${item.count || 0})`,
  //   fullLabel: `${item.lab || "Unknown Lab"} - ${item.count} tests in month ${item.month}`,
  // }));

  // Sort by count (descending) for better visualization
  // const sortedInvestigations = [...investigationUtilizationData].sort(
  //   (a, b) => b.count - a.count,
  // );

  // console.log("Investigation Data:", {
  //   raw: investigationsData,
  //   processed: sortedInvestigations,
  //   totalTests: sortedInvestigations.reduce((sum, item) => sum + item.count, 0),
  // });

  // const imagingInvestigationsData =
  //   clinicAnalytics?.investigations2?.map((item) => ({
  //     imaging: item.imaging || "Unknown Test",
  //     count: item.count || 0,
  //     lab: item.lab || "Unknown Lab",
  //     month: item.month,
  //   })) || [];

  // console.log("djgbfdbdjb---------------------", prescriptionAnalytics);









  const labChartData = (investigations?.xAxis || []).map((month, index) => {
    const entry = { month };
    (investigations?.series || []).forEach((series) => {
      const monthData = series.data?.find((d) => d.month === month);
      entry[series.label] = monthData?.count || 0;
    });
    return entry;
  });

  // Filter out months with zero total investigations
  const filteredLabData = labChartData.filter((item) =>
    Object.values(item).some((v) => typeof v === "number" && v > 0)
  );

  // ────────────────────────────────────────────────
  //  Prepare data for Imaging Investigations Chart
  // ────────────────────────────────────────────────
  const imagingChartData = (investigations2?.xAxis || []).map((month, index) => {
    const entry = { month };
    (investigations2?.series || []).forEach((series) => {
      const monthData = series.data?.find((d) => d.month === month);
      entry[series.label] = monthData?.count || 0;
    });
    return entry;
  });

  const filteredImagingData = imagingChartData.filter((item) =>
    Object.values(item).some((v) => typeof v === "number" && v > 0)
  );

  // Colors for different lab categories
  const LAB_COLORS = {
    Hematology: "#4f46e5",
    Biochemistry: "#10b981",
    "Endocrine / Hormonal": "#f59e0b",
    "Infection / Serology": "#ef4444",
    "Renal Function": "#8b5cf6",
    "Liver Function": "#ec4899",
    "Cardiac / Enzymes": "#14b8a6",
    "Vitamins & Minerals": "#f97316",
    "Tumor Markers": "#6366f1",
    "Urine / Stool": "#06b6d4",
    "Pre-operative Profile": "#d946ef",
    "Special Tests": "#64748b",
  };

  // Colors for imaging
  const IMAGING_COLORS = {
    "X-Ray": "#3b82f6",
    "Ultrasound (USG)": "#10b981",
    Doppler: "#f59e0b",
    "CT Scan": "#ef4444",
    MRI: "#8b5cf6",
    Echocardiography: "#14b8a6",
    Mammography: "#ec4899",
  };

  const mostPrescribedDrugsData =
    prescriptionAnalytics?.data?.mostPrescribedDrugs
      ?.map((item) => ({
        drug: item.drug,
        count: item.count,
      }))
      ?.filter(
        (item) =>
          item.drug && // not null
          item.drug !== "-" && // not dash
          item.drug.trim() !== "", // not empty string
      ) || [];

  const avgMedicinesData =
    prescriptionAnalytics?.data?.avgDrugsPerPrescription?.map((item) => ({
      medicine: item.medicineName || item.brandName || "Unknown Medicine",
      count: item.count || 0,
    })) || [];

  const modeWisePrescriptionData =
    prescriptionAnalytics?.data?.modeWisePrescription?.map((item) => ({
      day: item.day,
      avgPrescriptions: item.avgPrescriptions,
    })) || [];

  const avgDrugsPerPrescriptionData =
    prescriptionAnalytics?.data?.avgDrugsPerPrescription?.map(
      (item, index) => ({
        doctor: item.doctorName || `Doctor ${index + 1}`, // fallback
        avgDrugs: Number(item.avgDrugs || 0),
      }),
    ) || [];

  const safetyAlertsData =
    prescriptionAnalytics?.data?.safetyAlerts?.map((item) => ({
      alert: item.alertType,
      count: item.count,
    })) || [];

  const mostPrescribedFromAPI =
    prescriptionAnalytics?.mostPrescribedDrugs?.data || [];
  const doctorPrescriptionCountFromAPI =
    prescriptionAnalytics?.doctorPrescriptionCount?.data || [];
  const avgDrugsPerPrescriptionFromAPI =
    prescriptionAnalytics?.avgDrugsPerPrescription?.data || [];
  const genericVsBrandFromAPI =
    prescriptionAnalytics?.genericVsBrand?.data || [];
  const costPerPrescriptionFromAPI =
    prescriptionAnalytics?.costPerPrescription?.data || [];
  const drugSafetyAlertsFromAPI =
    prescriptionAnalytics?.drugSafetyAlerts?.data || [];

  const revenueTrendsFromAPI = financeAnalytics?.revenueTrends?.data || [];

  const doctorRevenueFromAPI = financeAnalytics?.doctorRevenue?.data || [];
  const outstandingPaymentsFromAPI =
    financeAnalytics?.outstandingPayments?.data || [];
  const expenseReportsFromAPI = financeAnalytics?.expenseReports?.data || [];
  const profitLossFromAPI = financeAnalytics?.profitLoss?.data || [];

  // const mostPrescribedDrugsData = mostPrescribedFromAPI.map((item) => ({
  //   drug: item._id || item.drugName || "Unknown",
  //   count: item.count || 0,
  // }));

  const doctorWisePrescriptionData = doctorPrescriptionCountFromAPI.map(
    (item) => ({
      doctor: item._id || item.doctorName || "Unknown",
      prescriptions: item.count || 0,
    }),
  );

  const totalGeneric = genericVsBrandFromAPI.reduce(
    (sum, item) => sum + (item.count || 0),
    0,
  );
  const genericVsBrandData = genericVsBrandFromAPI.map((item) => ({
    type: item._id || "Unknown",
    percentage: totalGeneric ? (item.count / totalGeneric) * 100 : 0,
  }));

  const revenueByServiceData =
    clinicAnalytics?.revenueByService?.data?.map((item) => ({
      service: item.type || item._id || "Unknown", // chart में service key चाहिए
      revenue: item.revenue || 0,
    })) || [];

  // const avgDrugsPerPrescriptionData = avgDrugsPerPrescriptionFromAPI.map(
  //   (item) => ({
  //     department: item._id || item.doctorName || "Unknown",
  //     avgDrugs: item.count || 0,
  //   }),
  // );

  // const costPerPrescriptionData = costPerPrescriptionFromAPI.map((item) => ({
  //   doctor: item._id || item.doctorName || "Unknown",
  //   cost: item.count || 0,
  // }));

  const drugSafetyAlertsData = drugSafetyAlertsFromAPI.map((item) => ({
    alert: item._id || "Unknown",
    count: item.count || 0,
  }));

  const revenueTrendsData = {
    Monthly: revenueTrendsFromAPI.map((item) => ({
      date: item.label || "Unknown",
      revenue: item.revenue || 0,
    })),
  };

  const doctorWiseRevenueData = doctorRevenueFromAPI.map((item) => ({
    doctor: item._id || "Unknown",
    revenue: item.revenue || 0,
  }));

  const outstandingPaymentsData = outstandingPaymentsFromAPI.map((item) => ({
    entity: item._id || item.label || "Unknown",
    amount: item.pendingAmount || item.amount || 0,
  }));

  const expenseReportsData = expenseReportsFromAPI.map((item) => ({
    type: item._id || item.type || "Unknown",
    amount: item.amount || 0,
  }));

  const profitLossData = profitLossFromAPI.map((item) => ({
    period: item.label || "Unknown",
    profit: item.netProfit || 0,
  }));

  //  Certificate Analytics Data Mapping
  const certificateTrendsFromAPI =
    certificateAnalytics?.certificateTrends?.[0]?.data || [];
  const turnaroundTrendsFromAPI =
    certificateAnalytics?.turnaroundTrends?.[0]?.data || [];

  // Certificate Types Chart
  const certificateTypesData = certificateTrendsFromAPI
    .map((item) => ({
      type: item.type || "Unknown",
      count: item.count || 0,
    }))
    .sort((a, b) => b.count - a.count); // 🔥 descending order

  // Turnaround Time Chart
  const turnaroundTimeData = turnaroundTrendsFromAPI.map((item) => ({
    type: item.type || "Unknown",
    time: item.avgMinutes || 0,
  }));

  //  FEEDBACK ANALYTICS DATA MAPPING - UPDATED
  // const feedbackFromAPI = feedbackAnalytics?.feedbackAnalytics || feedbackAnalytics || [];
  // ✅ Correct feedback data
  const feedbackTrendData = feedbackAnalytics?.data || [];

  console.log("jdbfhbdvb", feedbackTrendData);

  // ✅ Sort by date
  const sortedFeedbackData = [...feedbackTrendData].sort(
    (a, b) => new Date(a.label) - new Date(b.label),
  );

  //  Complaints Category Data - Create mock or adjust based on your actual data
  const complaintsCategoryData = [
    { category: "Waiting Time", count: 12 },
    { category: "Staff Behavior", count: 8 },
    { category: "Facility Cleanliness", count: 5 },
    { category: "Billing Issues", count: 3 },
    { category: "Other", count: 2 },
  ];

  //  Net Promoter Score (NPS) - Create mock or adjust based on your actual data
  const npsData = [
    { category: "Promoters", percentage: 65 },
    { category: "Passives", percentage: 25 },
    { category: "Detractors", percentage: 10 },
  ];

  //  GROWTH ANALYTICS DATA MAPPING
  const yearOnYearPatientGrowthData =
    growthAnalytics?.yearOnYearPatientGrowth?.data?.map((item) => ({
      year: item.year || "Unknown",
      growth: item.growthPercent || 0,
    })) || [];

  const revenueGrowthData =
    growthAnalytics?.revenueGrowth?.data?.map((item) => ({
      period: item.period || "Unknown",
      growth: item.growthPercent || 0,
    })) || [];

  const conversionData =
    growthAnalytics?.newFollowupConversion?.data?.map((item) => ({
      year: item.year || "Unknown",
      conversion: item.conversionPercent || 0,
    })) || [];

  const currentRevenue =
    revenueTrendsData[timeFrame] || revenueTrendsData["Monthly"] || [];

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const sortedVolume = [...currentVolume].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  const sortedRevenue = [...currentRevenue].sort(
    (a, b) => new Date(a.date) - new Date(b.date),
  );

  const sortedProfitLoss = [...profitLossData].sort(
    (a, b) => new Date(a.period) - new Date(b.period),
  );

  const safeProfitLoss = sortedProfitLoss.map((item) => ({
    ...item,
    profit: Math.max(0, item.profit || 0),
  }));

  const COLORS = ["#186476", "#25bfdb", "#ff9800", "#6c757d"];

  return (
    <>
      <style jsx>{`
        .layout {
          display: flex;
          min-height: 100vh;
          overflow: hidden;
        }

        .page {
          padding: 40px 24px;
          font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
          background: linear-gradient(to right, #f8fbfd, #eef6fa);
          color: #2c3e50;
          min-height: 100vh;
          transition: margin-left 0.3s ease;
          margin-left: ${isSidebarOpen ? "250px" : "0"};
          width: 100%;
        }

        .toggle-button {
          position: fixed;
          top: 20px;
          right: 20px;
          background: #186476;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 10px;
          cursor: pointer;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
        }

        .toggle-button:hover {
          background: #3fa3b9;
        }

        h1 {
          font-size: 2.5rem;
          font-weight: 700;
          text-align: center;
          margin-bottom: 40px;
          color: #03678f;
          letter-spacing: 0.03em;
          text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.08);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
        }

        .card-container {
          display: flex;
          flex-wrap: wrap;
          gap: 22px;
          margin-bottom: 30px;
          justify-content: center;
        }

        .card {
          background: white;
          padding: 18px 25px;
          border-radius: 12px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          transition: all 0.35s ease;
          flex: 1 1 220px;
          text-align: center;
          min-width: 140px;
        }

        .card:hover {
          transform: translateY(-8px);
          box-shadow: 0 14px 26px rgba(0, 0, 0, 0.15);
        }

        .card-icon {
          font-size: 28px;
          color: #186476;
          margin-bottom: 10px;
        }

        .card-title {
          font-size: 13px;
          color: #666;
          margin-bottom: 8px;
        }

        .card-value {
          font-size: 22px;
          font-weight: 700;
          color: #003049;
        }

        .button-group {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
          justify-content: center;
        }

        .button {
          padding: 10px 15px;
          border-radius: 6px;
          border: none;
          background-color: #186476;
          color: white;
          cursor: pointer;
          font-size: 1rem;
        }

        .button:hover {
          background-color: #3fa3b9;
        }

        .button-active {
          background-color: #05668d;
        }

        .section {
          background: white;
          padding: 25px;
          border-radius: 12px;
          margin-bottom: 25px;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
          transition: all 0.35s ease;
        }

        .section:hover {
          transform: translateY(-8px);
          box-shadow: 0 14px 26px rgba(0, 0, 0, 0.15);
        }

        .section-header {
          font-size: 20px;
          font-weight: 600;
          margin-bottom: 15px;
          color: #05668d;
        }

        .chart-title {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 15px;
          color: #05668d;
        }

        .chart-container {
          width: 100%;
          height: 300px;
          margin-bottom: 20px;
        }

        .export-btn {
          padding: 10px 20px;
          border-radius: 6px;
          border: none;
          background-color: #6c757d;
          color: white;
          cursor: pointer;
          margin: 10px 5px 0 5px;
          font-size: 1rem;
        }

        .export-btn:hover {
          background-color: #5a6268;
        }

        .email-btn {
          padding: 10px 20px;
          border-radius: 6px;
          border: none;
          background-color: #ff9800;
          color: white;
          cursor: pointer;
          margin: 10px 5px 0 5px;
          font-size: 1rem;
        }

        .email-btn:hover {
          background-color: #e68900;
        }

        @media (max-width: 768px) {
          .page {
            margin-left: 0;
            padding: 24px 16px;
          }

          h1 {
            font-size: 2.2rem;
            margin-bottom: 30px;
          }

          .toggle-button {
            left: 10px;
            top: 10px;
          }

          .card-container {
            flex-direction: column;
            align-items: center;
          }

          .card {
            width: 100%;
            max-width: 300px;
          }

          .button-group {
            flex-direction: column;
            align-items: center;
          }

          .button {
            width: 100%;
            max-width: 200px;
          }
        }
      `}</style>

      <div className="layout">
        {isSidebarOpen && <DoctorSidebar />}
        <div
          className="page"
          role="main"
          aria-label="Clinical Analytics Dashboard"
        >
          <button
            className="toggle-button"
            onClick={toggleSidebar}
            aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            <FaBars size={10} />
          </button>
          {/* <div className="back-btn-wrapper" style={{marginTop:"10px"}}>
            <button className="back-btn" onClick={()=>navigate(-1)}>Back</button>
            </div> */}
          <h1>
            <FaNotesMedical size={40} /> Clinical Analytics Dashboard
          </h1>

          <div className="card-container">
            <div className="card">
              <FaUserInjured className="card-icon" />
              <div className="card-title">Total Patients ({timeFrame})</div>
              <div className="card-value">{totalPatients}</div>
            </div>

            <div className="card">
              <FaFileInvoiceDollar className="card-icon" />
              <div className="card-title">Appointments ({timeFrame})</div>
              <div className="card-value">{appointmentsCount}</div>
            </div>
            <div className="card">
              <FaUserPlus className="card-icon" />
              <div className="card-title">New Patients</div>
              <div className="card-value">{newPatients}</div>
            </div>
            <div className="card">
              <FaUserCheck className="card-icon" />
              <div className="card-title">Follow-up Patients</div>
              <div className="card-value">{followUpPatients}</div>
            </div>

            <div className="card">
              <FaStar className="card-icon" />
              <div className="card-title">Average Rating</div>
              <div className="card-value">
                {Number(rating || 0).toFixed(1)} / 5
              </div>
            </div>

            <div className="card">
              <FaMoneyBillWave className="card-icon" />
              <div className="card-title">Revenue ({timeFrame})</div>
              <div className="card-value">
                ₹
                {Number(revenue || 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </div>
            </div>
          </div>

          <div className="button-group">
            {["Daily", "Monthly"].map((frame) => (
              <button
                key={frame}
                className={`button ${
                  timeFrame === frame.toLowerCase() ? "button-active" : ""
                }`}
                onClick={() => dispatch(setTimeFrame(frame.toLowerCase()))}
              >
                {frame}
              </button>
            ))}
          </div>

          <div className="section">
            <div className="section-header">Clinical Analytics</div>
            <div className="chart-title">Patient Volume Trends</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <LineChart data={sortedVolume}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                  <XAxis
                    dataKey="date"
                    fontSize={14}
                    stroke="#2c3e50"
                    interval={0}
                    minTickGap={20}
                    tickMargin={10}
                    padding={{ left: 0, right: 40 }}
                    tickFormatter={(value) => {
                      const d = new Date(value);
                      return `${d.getDate()} ${d.toLocaleString("en-IN", {
                        month: "short",
                      })} ${d.getFullYear()}`;
                    }}
                  />

                  <YAxis fontSize={14} stroke="#2c3e50" />
                  <Tooltip
                    formatter={(value) => `${value} patients`}
                    labelFormatter={(label) => {
                      const d = new Date(label);
                      return isNaN(d)
                        ? label
                        : d.toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          });
                    }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />

                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="patients"
                    stroke="#05668d"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-title">Peak Consultation Hours</div>

            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart
                  data={peakHoursData} // 👈 yahin yeh array pass karo
                  margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                  <XAxis
                    dataKey="hour"
                    fontSize={12}
                    stroke="#2c3e50"
                    label={{
                      value: "",
                      position: "insideBottom",
                      offset: -5,
                      style: { fontSize: 12, fill: "#2c3e50" },
                    }}
                  />

                  <YAxis
                    allowDecimals={false}
                    domain={[0, "dataMax + 1"]}
                    ticks={[0, 1, 2, 3, 4, 5, 6, 7]}
                    fontSize={12}
                    stroke="#2c3e50"
                    label={{
                      value: "Patient Count",
                      angle: -90,
                      position: "insideLeft",
                      style: { fontSize: 12, fill: "#2c3e50" },
                    }}
                  />

                  <Tooltip
                    formatter={(value) => `${value} patients`}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="count"
                    name="Patients"
                    fill="#186476"
                    barSize={40}
                    radius={[4, 4, 0, 0]}
                    label={{
                      position: "top",
                      fill: "#1f2937",
                      fontSize: 11,
                      fontWeight: "bold",
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-title">New vs Follow-up Ratio</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={newVsFollowUpData}
                    dataKey="percentage"
                    nameKey="type"
                    outerRadius={80}
                    label
                  >
                    {newVsFollowUpData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="section-header">Disease Analytics</div>

          
            {cdChartData.length > 0 && (
  <>
    <div className="chart-title">Communicable Diseases Trend</div>
    <div className="chart-container">
      <ResponsiveContainer>
        <BarChart
          data={cdChartData}   // 🔥 YAHAN CHANGE
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >

                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <defs>
                        <linearGradient
                          id="cdGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#6389a0"
                            stopOpacity={0.9}
                          />
                          <stop
                            offset="95%"
                            stopColor="#6389a0"
                            stopOpacity={0.8}
                          />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="disease"
                        fontSize={12}
                        stroke="#4b5563"
                        label={{
                          value: "",
                          position: "insideBottom",
                          offset: -5,
                          style: { fontSize: 12, fill: "#4b5563" },
                        }}
                      />
                      <YAxis
                        fontSize={12}
                        stroke="#4b5563"
                        allowDecimals={false}
                        tickFormatter={(value) => Math.round(value)}
                        domain={[0, "dataMax + 1"]}
                        label={{
                          value: "Patient Count",
                          angle: -90,
                          position: "insideLeft",
                          offset: -5,
                          style: { fontSize: 12, fill: "#4b5563" },
                        }}
                      />
                      ``
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          fontSize: "12px",
                          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                        }}
                        formatter={(value) => [`${value} patients`, "Count"]}
                        labelFormatter={(label) => `Disease: ${label}`}
                      />
                      <Legend />
                      <Bar
                        dataKey="patientCount"
                        fill="url(#cdGradient)"
                        name="Patient Count"
                        radius={[4, 4, 0, 0]}
                        barSize={40}
                        label={{
                          position: "top",
                          fill: "#1f2937",
                          fontSize: 11,
                          fontWeight: "bold",
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            {/* Non-Communicable Diseases (NCD) Trend - Bar Chart */}
           {ncdChartData.length > 0 && (
  <>
    <div className="chart-title">
      Non-Communicable Diseases Trend
    </div>
    <div className="chart-container">
      <ResponsiveContainer>
        <BarChart
          data={ncdChartData}   // 🔥 YAHAN CHANGE
          margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
        >

                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <defs>
                        <linearGradient
                          id="ncdGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#10b981"
                            stopOpacity={0.9}
                          />
                          <stop
                            offset="95%"
                            stopColor="#059669"
                            stopOpacity={0.8}
                          />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="disease"
                        fontSize={12}
                        stroke="#4b5563"
                        label={{
                          value: "",
                          position: "insideBottom",
                          offset: -5,
                          style: { fontSize: 12, fill: "#4b5563" },
                        }}
                      />
                      <YAxis
                        fontSize={12}
                        stroke="#4b5563"
                        label={{
                          value: "Active Patients",
                          angle: -90,
                          position: "insideLeft",
                          offset: -5,
                          style: { fontSize: 12, fill: "#4b5563" },
                        }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          fontSize: "12px",
                          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                        }}
                        formatter={(value) => [
                          `${value} active patients`,
                          "Count",
                        ]}
                        labelFormatter={(label) => `Disease: ${label}`}
                      />
                      <Legend />
                      <Bar
                        dataKey="count"
                        fill="url(#ncdGradient)"
                        name="Active Patients"
                        radius={[4, 4, 0, 0]}
                        barSize={40}
                        label={{
                          position: "top",
                          fill: "#1f2937",
                          fontSize: 11,
                          fontWeight: "bold",
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}

            <div className="chart-title">Age-wise Disease Distribution (All Patients)</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart
                  data={ageWiseDiseaseData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <defs>
                    <linearGradient
                      id="ageGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.9} />
                      <stop
                        offset="95%"
                        stopColor="#0369a1"
                        stopOpacity={0.8}
                      />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="ageGroup"
                    fontSize={12}
                    stroke="#4b5563"
                    label={{
                      value: "Age Groups",
                      position: "insideBottom",
                      offset: -5,
                      style: { fontSize: 12, fill: "#4b5563" },
                    }}
                  />
                  <YAxis
                    fontSize={12}
                    stroke="#4b5563"
                    label={{
                      value: "Number of Patients",
                      angle: -90,
                      position: "insideLeft",
                      offset: -5,
                      style: { fontSize: 12, fill: "#4b5563" },
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                    }}
                    formatter={(value) => [`${value} patients`, "Count"]}
                    labelFormatter={(label) => `Age Group: ${label}`}
                  />
                  <Legend />
                  <Bar
                    dataKey="patients"
                    fill="url(#ageGradient)"
                    name="Patients"
                    radius={[4, 4, 0, 0]}
                    barSize={40}
                    // Value labels on bars
                    label={{
                      position: "top",
                      fill: "#1f2937",
                      fontSize: 11,
                      fontWeight: "bold",
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-title">Gender Ratio</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={genderRatioData}
                    dataKey="count" // 🔥 IMPORTANT: count use karo
                    nameKey="gender"
                    outerRadius={90}
                    label={({ gender, count, percentage }) =>
                      `${gender}: ${count} (${percentage}%)`
                    }
                    labelLine
                  >
                    {genderRatioData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.gender === "Male" ? "#186476" : "#73b6c1"}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value, name, props) => {
                      const data = props.payload;
                      return [
                        `${data.count} patients (${data.percentage}%)`,
                        data.gender,
                      ];
                    }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />

                  <Legend
                    formatter={(value, entry) => {
                      const data = entry.payload;
                      return `${data.gender} - ${data.count} patients`;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* <div className="chart-title">Follow-up Compliance</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart data={followUpComplianceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                  <XAxis dataKey="interval" fontSize={14} stroke="#2c3e50" />
                  <YAxis fontSize={14} stroke="#2c3e50" />
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="compliance" fill="#186476" />
                </BarChart>
              </ResponsiveContainer>
            </div> */}
            {/* Investigation Distribution Chart को fix करें */}
           
<div className="chart-title">Laboratory Investigations (Monthly)</div>

<div className="chart-container">
  <ResponsiveContainer height={300}>
    <BarChart
      data={filteredLabData}
      margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
      barCategoryGap={8}
      barGap={2}
    >
      <CartesianGrid
        strokeDasharray="3 3"
        stroke="#e5e7eb"
        vertical={false}
      />

      <XAxis
        dataKey="month"
        fontSize={12}
        stroke="#374151"
        tickLine={false}
        axisLine={{ stroke: "#d1d5db" }}
      />

     <YAxis
  domain={[0, 'dataMax']}
  allowDecimals={false}
  fontSize={12}
  stroke="#374151"
  tickLine={false}
  axisLine={{ stroke: "#d1d5db" }}
  width={48}
  label={{
    value: "Laboratory Investigations",
    angle: -90,
    position: "insideLeft",
    style: { fill: "#374151", fontSize: 10 }
  }}
/>

<Tooltip
  allowEscapeViewBox={{ x: false, y: false }}   // 👈 bahar jaane se rokta hai
  offset={20}
  cursor={{ fill: "transparent" }}

  labelFormatter={(label) => `Month: ${label}`}
  formatter={(value, name) =>
    value > 0 ? [value, name] : null
  }

  wrapperStyle={{
    maxWidth: "260px",
    zIndex: 10
  }}

  contentStyle={{
    width: "260px",
    backgroundColor: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
    boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
    fontSize: "12px",
    whiteSpace: "normal",
    overflow: "hidden"
  }}

  itemStyle={{
    display: "flex",
    justifyContent: "space-between",
    gap: "6px"
  }}
/>


      <Legend
        wrapperStyle={{
          fontSize: "11px",
          paddingTop: 6,
          lineHeight: "16px"
        }}
        iconType="circle"
      />

      {investigations?.series?.map((s) => (
        <Bar
          key={s.label}
          dataKey={s.label}
          fill={LAB_COLORS[s.label] || "#186476"}
          radius={[3,3,0,0]}
          barSize={18}
        />
      ))}

    </BarChart>
  </ResponsiveContainer>
</div>





<div className="chart-title">Imaging Investigations (Monthly)</div>

<div className="chart-container">
  <ResponsiveContainer>
    <BarChart data={filteredImagingData}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

      <XAxis
        dataKey="month"
        stroke="#374151"
        fontSize={12}
      />

 <YAxis
  domain={[0, 'dataMax']}
  allowDecimals={false}
  stroke="#374151"
  fontSize={12}
  label={{
    value: "Imaging Investigations",
    angle: -90,
    position: "insideLeft",
    style: { fill: "#374151", fontSize: 12 }
  }}
/>


      <Tooltip
        labelFormatter={(label) => `Month: ${label}`}
        formatter={(value, name) => {
          if (!value || value === 0) return null;
          return [`${value}`, name];
        }}
        contentStyle={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "10px",
          boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
          fontSize: "13px",
        }}
      />

      <Legend />

      {investigations2?.series?.map((s) => (
        <Bar
          key={s.label}
          dataKey={s.label}
          fill={IMAGING_COLORS[s.label] || "#0ea5e9"}
          stackId="img"
          radius={[4,4,0,0]}
          barSize={36}
        />
      ))}

    </BarChart>
  </ResponsiveContainer>
</div>     
          </div>

          <div className="section">
            <div className="section-header">Prescription Analytics</div>
            <div className="chart-title">Most Prescribed Drugs</div>

            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart
                  data={mostPrescribedDrugsData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                  {/* Drug Names */}
                  <XAxis
                    dataKey="drug"
                    fontSize={12}
                    textAnchor="middle"
                    interval={0}
                    tickFormatter={(value) => {
                      if (!value) return "";

                      const capital =
                        value.charAt(0).toUpperCase() + value.slice(1);

                      return capital.length > 18
                        ? `${capital.substring(0, 18)}...`
                        : capital;
                    }}
                  />

                  {/* Count */}
                  <YAxis
                    allowDecimals={false}
                    domain={[0, "dataMax + 1"]}
                    tickFormatter={(value) => Math.round(value)}
                    label={{
                      value: "Count",
                      angle: -90,
                      position: "insideLeft",
                    }}
                  />

                  <Tooltip
                    formatter={(value) => `${value} times`}
                    labelFormatter={(label) =>
                      label
                        ? label.charAt(0).toUpperCase() + label.slice(1)
                        : label
                    }
                  />

                  <Legend />

                  <Bar
                    dataKey="count"
                    name="Prescriptions"
                    fill="#186476"
                    radius={[4, 4, 0, 0]}
                    barSize={40}
                    label={{
                      position: "top",
                      fill: "#1f2937",
                      fontSize: 11,
                      fontWeight: "bold",
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {modeWisePrescriptionData.length > 0 && (
              <>
                <div className="chart-title">
                  Day-wise Average Prescriptions
                </div>

                <div className="chart-container">
                  <ResponsiveContainer>
                    <BarChart
                      data={modeWisePrescriptionData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                      {/* X Axis → Day */}
                      <XAxis
                        dataKey="day"
                        fontSize={12}
                        stroke="#4b5563"
                        tickFormatter={(value) => `${value}day`}
                        label={{
                          value: "",
                          position: "insideBottom",
                          offset: -5,
                          style: { fontSize: 12, fill: "#4b5563" },
                        }}
                      />

                      {/* Y Axis → Avg Prescriptions */}
                      <YAxis
                        allowDecimals={false}
                        domain={[0, "dataMax + 1"]}
                        tickFormatter={(value) => Math.round(value)}
                        label={{
                          value: "Avg Prescriptions",
                          angle: -90,
                          position: "insideLeft",
                          style: { fontSize: 12, fill: "#4b5563" },
                        }}
                      />
                      <Tooltip
                        formatter={(value) => `${value} prescriptions`}
                        labelFormatter={(label) => `${label}day`}
                      />

                      <Legend />

                      <Bar
                        dataKey="avgPrescriptions"
                        name="Average Prescriptions"
                        fill="#3b778a"
                        barSize={40}
                        radius={[4, 4, 0, 0]}
                        label={{
                          position: "top",
                          fill: "#1f2937",
                          fontSize: 11,
                          fontWeight: "bold",
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
         <div className="chart-title">Average Drugs per Prescription</div>

<div className="chart-container">
  <ResponsiveContainer>
    <BarChart data={avgDrugsChartData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="label" />
       <YAxis
        ticks={yTicks}
        allowDecimals={false}
        label={{
          value:"Avgerage drugs",
          
                      angle: -90,
                      position: "insideLeft",
                      style: { fontSize: 12, fill: "#4b5563" },
        }}
      />
      <Tooltip
        formatter={(value) => `${value} drugs`}
      />
      <Bar
        dataKey="value"
        fill="#186476"
        barSize={80}
        label={{
          position: "top",
          fontWeight: "bold",
        }}
      />
    </BarChart>
  </ResponsiveContainer>
</div>


            <div className="chart-title">Drug Safety Alerts</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart
                  data={safetyAlertsData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                  <XAxis
                    dataKey="alert"
                    fontSize={12}
                    stroke="#4b5563"
                    tickFormatter={(value) =>
                      value.charAt(0).toUpperCase() + value.slice(1)
                    }
                    label={{
                      value: "",
                      position: "insideBottom",
                      offset: -5,
                      style: { fontSize: 12, fill: "#4b5563" },
                    }}
                  />

                  <YAxis
                    allowDecimals={false}
                    domain={[0, "dataMax + 1"]}
                    label={{
                      value: "Alert Count",
                      angle: -90,
                      position: "insideLeft",
                      style: { fontSize: 12, fill: "#4b5563" },
                    }}
                  />

                  <Tooltip
                    formatter={(value) => [`${value} alerts`, "Count"]}
                    labelFormatter={(label) =>
                      label
                        ? label.charAt(0).toUpperCase() + label.slice(1)
                        : ""
                    }
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="count"
                    name="Safety Alerts"
                    fill="#328ebc"
                    radius={[4, 4, 0, 0]}
                    barSize={40}
                    label={{
                      position: "top",
                      fill: "#1f2937",
                      fontSize: 11,
                      fontWeight: "bold",
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="section">
            <div className="section-header">Financial Analytics</div>
            <div className="chart-title">Revenue Trends</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <LineChart data={sortedRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                  <XAxis
                    dataKey="date"
                    fontSize={14}
                    stroke="#2c3e50"
                    padding={{ left: 0, right: 50 }} // ✅ last tick cut nahi hoga
                    minTickGap={20} // ✅ overlap control
                    tickMargin={10} // ✅ bottom spacing
                    tickFormatter={(value) =>
                      new Date(value).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    }
                  />

                  <YAxis fontSize={14} stroke="#2c3e50" />
                  <Tooltip
                    formatter={(value) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                    labelFormatter={(label) => {
                      const d = new Date(label);
                      return isNaN(d)
                        ? label
                        : d.toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          });
                    }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />

                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#05668d"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* <div className="chart-title">Revenue by Service Type</div>
<div className="chart-container">
  <ResponsiveContainer width="100%" height={300}>
    <BarChart data={revenueByServiceData}>
      <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
      
      <XAxis 
        dataKey="service" 
        fontSize={12} 
        stroke="#2c3e50"
  
        tickFormatter={(value) => value.length > 15 ? `${value.substring(0, 12)}...` : value}
      />
      
      <YAxis 
        fontSize={12} 
        stroke="#2c3e50"
        tickFormatter={(value) => `₹${value.toLocaleString()}`}
      />
      
      <Tooltip
        formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Revenue']}
        contentStyle={{
          backgroundColor: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          fontSize: "12px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
        }}
      />
      
      <Legend />
      
      <Bar 
        dataKey="revenue" 
        fill="#186476"
        name="Revenue (₹)"
        radius={[4, 4, 0, 0]}
        // Value labels on bars
        label={{ 
          position: 'top', 
          fill: '#1f2937', 
          fontSize: 10,
          formatter: (value) => `₹${value.toLocaleString()}`
        }}
      />
    </BarChart>
  </ResponsiveContainer>
</div> */}

            {/* <div className="chart-title">Doctor Revenue</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart data={doctorWiseRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                  <XAxis dataKey="doctor" fontSize={14} stroke="#2c3e50" />
                  <YAxis fontSize={14} stroke="#2c3e50" />
                  <Tooltip
                    formatter={(value) => `₹${value.toLocaleString()}`}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="#186476" />
                </BarChart>
              </ResponsiveContainer>
            </div> */}

            <div className="chart-title">Expense Reports</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart
                  data={expenseReportsData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                  <XAxis
                    dataKey="type"
                    fontSize={13}
                    stroke="#2c3e50"
                    tick={{ fill: "#2c3e50" }}
                  />
                  <YAxis
                    fontSize={13}
                    stroke="#2c3e50"
                    domain={[0, (dataMax) => Math.ceil(dataMax / 500) * 500]}
                    tickCount={6} // auto spread ticks
                    allowDecimals={false}
                    tickFormatter={(value) => `₹${value}`}
                  />

                  <Tooltip
                    formatter={(value) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="amount"
                    name="Expense Amount"
                    fill="#186476"
                    barSize={45}
                    radius={[4, 4, 0, 0]}
                    label={{
                      position: "top",
                      fill: "#1f2937",
                      fontSize: 11,
                      fontWeight: "bold",
                      formatter: (value) => `₹${value}`,
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* <div className="chart-title">Profit Overview </div>
            <div className="chart-container">
              <ResponsiveContainer>
                <LineChart data={safeProfitLoss}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
                  <XAxis
                    dataKey="period"
                    fontSize={14}
                    stroke="#2c3e50"
                    padding={{ left: 0, right: 50 }} // 👈 important
                    minTickGap={20} // 👈 overlap prevent
                    tickMargin={10} // 👈 bottom space
                    tickFormatter={(value) => {
                      const date = new Date(value);
                      return date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      });
                    }}
                  />

                  <YAxis
                    fontSize={14}
                    stroke="#2c3e50"
                    domain={[0, "auto"]}
                    allowDecimals={false}
                    tickCount={6}
                  />
                  <Tooltip
                    formatter={(value) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                    labelFormatter={(label) => {
                      const d = new Date(label);
                      return isNaN(d)
                        ? label
                        : d.toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          });
                    }}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                    }}
                  />

                  <Legend />

                  <Line
                    type="monotone"
                    dataKey="profit"
                    stroke="#05668d"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div> */}
          </div>

          <div className="section">
            <div className="section-header">Certificate Reports</div>
            <div className="chart-title">Certificate Trend</div>
            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart
                  data={certificateTypesData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                  <XAxis
                    dataKey="type"
                    fontSize={13}
                    stroke="#2c3e50"
                    interval={0}
                    tickFormatter={(value) => {
                      if (!value) return "";

                      // Capitalize first letter
                      const capital =
                        value.charAt(0).toUpperCase() + value.slice(1);

                      // Truncate if long
                      const halfLength = Math.ceil(capital.length / 2);

                      return capital.length > 10
                        ? `${capital.substring(0, halfLength)}...`
                        : capital;
                    }}
                  />

                  <YAxis
                    fontSize={13}
                    stroke="#2c3e50"
                    allowDecimals={false}
                    domain={[0, "dataMax + 1"]}
                  />

                  <Tooltip
                    formatter={(value) => [`${value}`, "Count"]}
                    labelFormatter={(label) =>
                      label
                        ? `${label.charAt(0).toUpperCase() + label.slice(1)} Certificate`
                        : ""
                    }
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #ccc",
                      borderRadius: "6px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="count"
                    name="Certificates"
                    fill="#186476"
                    barSize={40}
                    radius={[4, 4, 0, 0]}
                    label={{
                      position: "top",
                      fill: "#1f2937",
                      fontSize: 11,
                      fontWeight: "bold",
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="section">
            <div className="section-header">Patient Feedback Analytics</div>
            <div className="chart-title">Daily Feedback Count</div>

            <div className="chart-container">
              <ResponsiveContainer>
                <BarChart
                  data={sortedFeedbackData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

                  <XAxis
                    dataKey="label"
                    fontSize={12}
                    stroke="#2c3e50"
                    tickFormatter={(value) => {
                      const d = new Date(value);
                      return `${d.getDate()} ${d.toLocaleString("en-IN", {
                        month: "short",
                      })} ${d.getFullYear()}`;
                    }}
                    label={{
                      value: "",
                      position: "insideBottom",
                      offset: -5,
                    }}
                  />

                  <YAxis
                    allowDecimals={false}
                    domain={[0, "dataMax + 1"]}
                    ticks={[0, 1, 2, 3, 4]}
                    label={{
                      value: "Feedback Count",
                      angle: -90,
                      position: "insideLeft",
                    }}
                  />

                  <Tooltip
                    formatter={(v) => `${v} feedback`}
                    labelFormatter={(label) => {
                      const d = new Date(label);
                      return d.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      });
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="count"
                    name="Feedbacks"
                    fill="#186476"
                    barSize={40}
                    radius={[4, 4, 0, 0]}
                    label={{ position: "top", fontSize: 11 }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ClinicalAnalytics;

// src/App.jsx
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
// import { ToastContainer } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
// Auth Pages
import SignIn from "./components/SignIn";
import SignUp from "./components/SignUp";

// Doctor Pages
import Dashboard from "./pages/Dashboard";
import ClinicPage from "./pages/ClinicPage";
import DoctorSuite from "./pages/DoctorSuite";
import CertificatePage from "./pages/CertificatePage";
import PatientAnalytics from "./pages/PatientAnalytics";
import PrescriptionPage from "./pages/PrescriptionPage";
import AccountPage from "./pages/AccountPage";
import PatientsPage from "./pages/PatientsPage";
import DrugsLibrary from "./pages/DrugsLibrary";
import LibraryPage from "./pages/LibraryPage";
import ClinicManagementPage from "./pages/Clinicmanagement";
import ReceptionDashBoard from "./pages/ReceptionPage";
import NewBill from "./pages/reception/NewBill";
import PrescriptionManagement from "./pages/DoctorSuite";

// Subscription & Payment
import SubscriptionPage from "./pages/SubscriptionPage";
import PaymentPage from "./pages/PaymentPage";
import MessagesPage from "./pages/MessagesPage";

import DoctorPrescription from "./pages/DoctorPrescription";

import {
  logout,
  setToken,
  setUser,
  fetchUserProfile,
} from "./redux/Slices/authSlice";

import { setAuthHeader } from "./utils/axiosInstance";
import { RequireAuth, RequireSubscription } from "./components/ProtectedRoute";

import DoctorBackupPage from "./pages/Tabs/DoctorBackupPage";
import DoctorProfilePagebtn from "./pages/Tabs/DoctorProfilePagebtn";
import NotificationsPage from "./pages/NotificationsPage";
import DoctorFeedbackForm from "./pages/Tabs/DoctorFeedbackFrom";
import FeedbackQRDisplay from "./pages/Tabs/FeedbackQRDisplay";
import DoctorChat from "./pages/DoctorChat";
import ProtectedSubscriptionRoute from "./utils/ProtectedSubscriptionRoute";
import ScrollToTop from "./components/ScrollToTop";
import LandingPage from "./pages/LandingPage";

function App() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user); // redux user
  const razor_pay_id = localStorage.getItem("rzp_device_id");

  // -------- RESTORE AUTH WHEN APP LOADS -----------
  // useEffect(() => {
  //   const token =
  //     localStorage.getItem("token") ||
  //     localStorage.getItem("accessToken") ||
  //     null;

  //   const userStr = localStorage.getItem("user");

  //   if (token) {
  //     dispatch(setToken(token));
  //     setAuthHeader(token);

  //     dispatch(fetchUserProfile()).catch(() => {
  //       // if failed
  //     });
  //   }

  //   if (userStr) {
  //     try {
  //       const parsed = JSON.parse(userStr);
  //       dispatch(setUser(parsed));
  //     } catch (e) {
  //       console.warn("Invalid user in localStorage");
  //       localStorage.removeItem("user");
  //       localStorage.removeItem("token");
  //       dispatch(logout());
  //     }
  //   }
  // }, [dispatch]);

  // -------- RESTORE AUTH WHEN APP LOADS -----------
  useEffect(() => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      null;

    const userStr = localStorage.getItem("user");
    let parsedUser = null;

    // 1️⃣ Restore user from localStorage if available
    if (userStr) {
      try {
        parsedUser = JSON.parse(userStr);
        dispatch(setUser(parsedUser));
      } catch (e) {
        console.warn("Invalid user in localStorage", e);
        // Only remove the bad user, don't touch token here
        localStorage.removeItem("user");
      }
    }

    // 2️⃣ Restore token + axios header
    if (token) {
      dispatch(setToken(token));
      setAuthHeader(token);

      // 3️⃣ Only doctors need profile refetch on app load
      if (parsedUser?.role === "doctor") {
        dispatch(fetchUserProfile()).catch((err) => {
          console.warn("fetchUserProfile failed:", err);
          // Optional: you may decide to logout on hard failure for doctors
          // dispatch(logout());
        });
      }
    }
  }, [dispatch]);

  // --------- SOCKET.IO LOGIN SYNC ---------------

  return (
    <Router>
      <ScrollToTop />
      <div style={{ margin: "0 auto", overflow: "hidden" }}>
        <Routes>
          {/* Public */}
          {/* <Route path="/" element={<SignIn />} /> */}
          {/* import LandingPage from "./pages/LandingPage";

// In your Routes section, add: */}
<Route path="/" element={<LandingPage />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />

          <Route
            path="/subscription"
            element={
              <ProtectedSubscriptionRoute>
                <SubscriptionPage />
              </ProtectedSubscriptionRoute>
            }
          />
          <Route path="/payment/:planId" element={<PaymentPage />} />
          <Route path="/feedback/:clinicId" element={<DoctorFeedbackForm />} />

          <Route
            path="/doctor-chat"
            element={<DoctorChat doctorId={user?._id} />}
          />

          {/* Routes that require only login */}
          <Route element={<RequireAuth />}>
            <Route path="/doctor-dashboard" element={<Dashboard />} />
            <Route path="/notifications" element={<NotificationsPage />} />

            {/* <-- Add this line: */}
            <Route path="/chat" element={<DoctorPrescription />} />

            <Route
              path="/receptionist-dashboard"
              element={<ReceptionDashBoard />}
            />
            <Route path="/patients/:clinicId?" element={<PatientsPage />} />
            <Route
              path="/patients/:clinicId/:patientId?"
              element={<PatientsPage />}
            />
            <Route path="/certificates" element={<CertificatePage />} />
            <Route path="/account-billing" element={<AccountPage />} />
            <Route
              path="/prescription-library"
              element={<PrescriptionPage />}
            />
            <Route path="/analytics" element={<PatientAnalytics />} />
            <Route path="/drugs-library" element={<DrugsLibrary />} />
            <Route path="/drugs-library/:id" element={<DrugsLibrary />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/backup" element={<DoctorBackupPage />} />
            <Route path="/doctor-profile" element={<DoctorProfilePagebtn />} />
            {/* <Route
              path="/feedback/:clinicId"
              element={<DoctorFeedbackForm />}
            /> */}
            <Route path="/doctor-feedback" element={<FeedbackQRDisplay />} />
          </Route>

          {/* Routes that require an active subscription */}
          <Route element={<RequireSubscription />}>
            <Route path="/my-clinic" element={<ClinicPage />} />
            <Route path="/doctor-suite" element={<DoctorSuite />} />
            <Route
              path="/doctor-suite/:clinicId"
              element={<PrescriptionManagement />}
            />
            <Route
              path="/clinic-management"
              element={<ClinicManagementPage />}
            />
            <Route path="/new-bill" element={<NewBill />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<SignIn />} />
        </Routes>
        {/* Toast Notifications - Always present */}
        {/* <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      /> */}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          newestOnTop
          closeOnClick
          pauseOnHover
        />
      </div>
    </Router>
  );
}

export default App;

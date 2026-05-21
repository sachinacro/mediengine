// src/components/ProtectedRoute.jsx
import React from "react";
import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

/**
 * Matches your authSlice shape:
 *  - accessToken: state.auth.accessToken
 *  - subscriptionStatus: state.auth.subscriptionStatus ("active" / "inactive" / "trial" ...)
 */

export const RequireAuth = ({ redirectTo = "/signin", children }) => {
  const accessToken = useSelector((s) => s.auth.accessToken);
  const location = useLocation();

  if (!accessToken) {
    // preserve where user was trying to go
    return <Navigate to={redirectTo} replace state={{ from: location.pathname }} />;
  }
  return children ?? <Outlet />;
};

export const RequireSubscription = ({
  redirectTo = "/subscription",
  children,
  allowTrials = true, // if you want to allow trial users
}) => {
  const accessToken = useSelector((s) => s.auth.accessToken);
  const subscriptionStatus = useSelector((s) => s.auth.subscriptionStatus);
  const location = useLocation();

  if (!accessToken) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }

  // Accept 'active' as allowed. Optionally allow 'trial' or other statuses.
  const allowed =
    subscriptionStatus === "active" || (allowTrials && subscriptionStatus === "trial");

  if (!allowed) {
    return <Navigate to={redirectTo} replace state={{ from: location.pathname, reason: "no-sub" }} />;
  }

  return children ?? <Outlet />;
};

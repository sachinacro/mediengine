import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchSubscriptionPlans,
  subscribeToPlan,
  clearSubscriptionError,
} from "../redux/Slices/subscriptionSlice";
import {
  setToken,
  fetchUserProfile,
  activateSubscription,
} from "../redux/Slices/authSlice";

import { logout } from "../redux/Slices/authSlice";
import { toast } from "react-toastify";

const SubscriptionPage = () => {
  const { planId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { accessToken, user } = useSelector((state) => state.auth);
  const { plans, status, error } = useSelector((state) => state.subscription);

  const [buyLoading, setBuyLoading] = useState(false);

  useEffect(() => {
    const token = accessToken || localStorage.getItem("token");
    const role = user?.role || localStorage.getItem("role");

    if (!token || !role) {
      navigate("/signin");
      return;
    }

    dispatch(fetchSubscriptionPlans({ token, role }));

    return () => {
      dispatch(clearSubscriptionError());
    };
  }, [dispatch, accessToken, user, navigate]);

  const handleBuyPlan = async (selectedPlanId) => {
    const finalPlanId = selectedPlanId || planId;
    if (!finalPlanId) {
      toast.error("Please select a plan");
      return;
    }

    setBuyLoading(true);

    try {
      const token = accessToken || localStorage.getItem("token");

      if (!accessToken && token) {
        dispatch(setToken(token));
      }

      const result = await dispatch(
        subscribeToPlan({ planId: finalPlanId, token })
      ).unwrap();

      openRazorpay(result.subscriptionId);
    } catch (err) {
      toast.error(err.message || "Subscription failed");
    } finally {
      setBuyLoading(false);
    }
  };

  const openRazorpay = (subscriptionId) => {
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      subscription_id: subscriptionId,
      name: "MediScript",
      description: "Subscription Payment",
      handler: async (response) => {
        try {
          await dispatch(
            activateSubscription({
              subscriptionId: response.razorpay_subscription_id,
              paymentId: response.razorpay_payment_id,
            })
          ).unwrap();

          await dispatch(fetchUserProfile()).unwrap();
          toast.success("Subscription activated!");
          navigate("/clinic-management");
        } catch (err) {
          toast.error("Activation failed");
        }
      },
      theme: { color: "#064e3b" },
    };

    new window.Razorpay(options).open();
  };

  const handleLogout = async () => {
    try {
      await dispatch(logout()).unwrap();
      toast.success("Logged out successfully");
      navigate("/signin");
    } catch (err) {
      toast.error(err || "Logout failed");
      navigate("/signin"); // force logout UX
    }
  };

  return (
    <div className="subscription-page">
      <style>{`
        .subscription-page {
          min-height: 100vh;
          background: #f3f4f6;
          padding: 3rem 1rem;
          font-family: Inter, sans-serif;
        }

        .container {
          max-width: 1200px;
          margin: auto;
        }

        .title {
          text-align: center;
          font-size: 2.4rem;
          font-weight: 700;
          color: #064e3b;
          margin-bottom: 3rem;
        }

        .plans-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          justify-content: center;
        }

        .plan-card {
          background: white;
          padding: 2rem;
          border-radius: 1.25rem;
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          position: relative;
        }

        .badge {
          position: absolute;
          top: 16px;
          right: 16px;
          background: #16a34a;
          color: white;
          padding: 4px 10px;
          font-size: 0.75rem;
          border-radius: 999px;
          font-weight: 600;
        }

        .plan-title {
          font-size: 1.6rem;
          font-weight: 700;
          color: #064e3b;
          margin-bottom: 0.5rem;
        }

        .plan-tagline {
          font-size: 0.95rem;
          color: #4b5563;
          margin-bottom: 1.5rem;
        }

        .includes {
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .features ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .features li {
          font-size: 0.95rem;
          margin-bottom: 6px;
          color: #374151;
        }

        .price {
          font-size: 1.9rem;
          font-weight: 700;
          color: #064e3b;
          margin: 1.8rem 0 1rem;
        }

        .price span {
          font-size: 0.9rem;
          color: #6b7280;
          font-weight: 400;
        }

        .choose-button {
          width: 100%;
          padding: 0.8rem;
          background: #064e3b;
          color: white;
          border: none;
          border-radius: 0.6rem;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
        }

        .choose-button:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .loading, .error, .no-plans {
          text-align: center;
          font-size: 1.1rem;
          color: #374151;
        }

        .logout-btn {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #dc2626;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(220, 38, 38, 0.35);
  transition: all 0.2s ease;
  z-index: 1000;
}

.logout-btn:hover {
  background: #b91c1c;
  transform: translateY(-1px);
}

      `}</style>

      <button className="logout-btn" onClick={handleLogout}>
        Logout
      </button>

      <div className="container">
        <h1 className="title">Choose Your Plan</h1>

        {status === "loading" && <p className="loading">Loading plans...</p>}

        {status === "failed" && (
          <p className="error">{error || "Failed to load plans"}</p>
        )}

        {status === "succeeded" && plans.length === 0 && (
          <p className="no-plans">No plans available</p>
        )}

        {status === "succeeded" && plans.length > 0 && (
          <div className="plans-grid">
            {plans.map((plan) => (
              <div key={plan._id} className="plan-card">
                {plan.badge && <div className="badge">{plan.badge}</div>}

                <h2 className="plan-title">{plan.title || plan.name}</h2>

                {plan.tagline && <p className="plan-tagline">{plan.tagline}</p>}

                <div className="features">
                  <p className="includes">Includes:</p>
                  {plan.features?.length > 0 ? (
                    <ul>
                      {plan.features.map((f, i) => (
                        <li key={i}>✔ {f}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>✔ All core features</p>
                  )}
                </div>

                <p className="price">
                  ₹{plan.price}
                  <span> / {plan.interval}</span>
                </p>

                <button
                  className="choose-button"
                  disabled={buyLoading}
                  onClick={() => handleBuyPlan(plan._id)}
                >
                  {buyLoading
                    ? "Processing..."
                    : plan.buttonText || "Start Learning"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionPage;

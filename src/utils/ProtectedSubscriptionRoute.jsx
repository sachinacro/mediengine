import { Navigate } from "react-router-dom";

const ProtectedSubscriptionRoute = ({ children }) => {
  const razor_pay_id = localStorage.getItem("rzp_device_id");
  if (razor_pay_id) {
    // already subscribed → redirect
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedSubscriptionRoute;

// import { Navigate } from "react-router-dom";
// import { useSelector } from "react-redux";

// const ProtectedSubscriptionRoute = ({ children }) => {
//   const razor_pay_id = localStorage.getItem("rzp_device_id");
//   const { token, user } = useSelector((state) => state.auth);

//   1️⃣ Not logged in → go to login
//   if (!token || !user) {
//     return <Navigate to="/signin" replace />;
//   }

//   2️⃣ If already subscribed → go to doctor dashboard
//   if (razor_pay_id) {
//     return <Navigate to="/doctor-dashboard" replace />;
//   }

//   3️⃣ No subscription → allow subscription page
//   return children;
// };

// export default ProtectedSubscriptionRoute;

import ForgotPassword from "@/pages/Auth/ForgotPassword";
import Login from "@/pages/Auth/Login";
import ResetPassword from "@/pages/Auth/ResetPassword";
import SignUp from "@/pages/Auth/Signup";
import VerifyUser from "@/pages/Auth/VerifyUser";
import AdminVerify from "@/pages/Auth/AdminVerify";
import Verify2FAUser from "@/pages/Auth/TwoFA";

const AuthRoutes = [
  { path: "/login", element: <Login /> },
  { path: "/signup", element: <SignUp /> },
  { path: "/forgot-password", element: <ForgotPassword /> },
  { path: "/reset-password", element: <ResetPassword /> },
  { path: "/verify-user", element: <VerifyUser /> },
  { path: "/verify-admin", element: <AdminVerify /> },
  { path: "/2fa", element: <Verify2FAUser /> },
];

export default AuthRoutes;

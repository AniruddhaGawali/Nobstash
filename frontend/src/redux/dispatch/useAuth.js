import { useSelector, useDispatch } from "react-redux";
import {
  loginFailure,
  loginStart,
  loginSuccess,
  logout,
} from "../features/userSlice";
import { initializeSocket, disconnectSocket } from "../features/socketSlice";
import { useCookies } from "react-cookie";
import { toast } from "sonner";
import axiosInstance from "@/api/axios";

const useAuth = () => {
  const isProduction = process.env.REACT_APP_NODE_ENV === "production";
  //console.log(isProduction, process.env.REACT_APP_NODE_ENV);
  const auth = useSelector((state) => state.auth);
  const socket = useSelector((state) => state.socket.socket);
  const [cookies, setCookie, removeCookie] = useCookies(["auth_token"]);

  const dispatch = useDispatch();

  const setAuth = (user, token) => {
    dispatch(loginSuccess({ user, token }));
  };

  const isAuthenticated = auth.user !== null;
  const isAdmin = auth.user?.isAdmin || false;

  const signup = async (userName, email, phone, password) => {
    dispatch(loginStart());
    try {
      await axiosInstance.post("/auth/signup", {
        username: userName,
        email,
        password,
        phone,
      });
      dispatch(loginSuccess({ user: null, token: null }));
      toast.success(
        "Account created successfully,\n Please verify your email.",
      );
      return true;
    } catch (err) {
      dispatch(loginFailure());
      toast.error(err.response.data);
      return err.response.data;
    }
  };

  const verifyUser = async (email, otp) => {
    try {
      const res = await axiosInstance.post("/auth/verify-user", {
        email,
        otp,
      });

      if (res.status === 200) {
        toast.success("Email verified successfully");
        setCookie("auth_token", res.data.token, {
          path: "/",
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
          secure: isProduction,
        });
        dispatch(loginSuccess({ user: res.data.user, token: res.data.token }));
        dispatch(initializeSocket());
        return true;
      } else {
        toast.error(res.data);
        return res.data;
      }
    } catch (err) {
      toast.error(err.response.data);
      return err.response.data;
    }
  };

  const login = async (email, password) => {
    dispatch(loginStart());
    try {
      const res = await axiosInstance.post("/auth/login", { email, password });

      setCookie("auth_token", res.data.token, {
        path: "/",
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        secure: isProduction,
      });

      if (res.data.user.isAdmin) {
        toast.success("Login successful, verify with OTP");
        return "admin";
      } else if (res.data.user.twoFA) {
        toast.success("Login Successful,  verify with OTP");
        return "2fa";
      } else {
        dispatch(loginSuccess({ user: res.data.user, token: res.data.token }));
        dispatch(initializeSocket());
        toast.success("Login Successful");
        return isProduction;
      }
    } catch (err) {
      toast.error(err.response.data);
      dispatch(loginFailure());
      return err.response.data;
    }
  };

  const verifyAdminOTP = async (email, otp) => {
    try {
      const res = await axiosInstance.post("/auth/verify-admin", {
        email,
        otp,
      });

      if (res.status === 200) {
        setCookie("auth_token", res.data.token, {
          path: "/",
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
          secure: isProduction,
        });
        dispatch(loginSuccess({ user: res.data.user, token: res.data.token }));
        toast.success("Login Successful");
        return true;
      } else {
        toast.error(res.data);
        return res.data;
      }
    } catch (err) {
      toast.error(err.response.data);
      return err.response.data;
    }
  };

  const verify2FAUserOTP = async (email, otp) => {
    try {
      const res = await axiosInstance.post("/auth/2fa", {
        email,
        otp,
      });

      if (res.status === 200) {
        setCookie("auth_token", res.data.token, {
          path: "/",
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
          secure: isProduction,
        });
        dispatch(loginSuccess({ user: res.data.user, token: res.data.token }));
        toast.success("Login Successful");
        return true;
      } else {
        toast.error(res.data);
        return res.data;
      }
    } catch (err) {
      toast.error(err.response.data);
      return err.response.data;
    }
  };

  const refershToken = async () => {
    dispatch(loginStart());
    try {
      if (!cookies.auth_token) {
        dispatch(loginFailure());
        return;
      }

      const res = await axiosInstance.post(
        "/auth/token",
        {},
        {
          headers: {
            Authorization: `Bearer ${cookies.auth_token}`,
          },
        },
      );

      setCookie("auth_token", res.data.token, {
        path: "/",
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        secure: isProduction,
      });

      dispatch(loginSuccess({ user: res.data.user, token: res.data.token }));
      dispatch(initializeSocket());
    } catch (err) {
      console.log(err);
      dispatch(loginFailure());
    }
  };

  const forgotPassword = async (email) => {
    try {
      const res = await axiosInstance.post("/auth/forgot-password", {
        email,
      });
      toast.success(res.data);
      return true;
    } catch (err) {
      toast.error(err.response.data);
      return err.response.data;
    }
  };

  const resetPassword = async (email, newPassword, otp) => {
    try {
      const res = await axiosInstance.post("/auth/reset-password", {
        email,
        newPassword,
        otp,
      });

      if (res.status === 200) {
        toast.success(res.data);
        return true;
      } else {
        toast.error(res.data);
        return res.data;
      }
    } catch (err) {
      toast.error(err.response.data);
      return err.response.data;
    }
  };

  const logoutUser = () => {
    removeCookie("auth_token", { path: "/" });
    dispatch(logout());
    dispatch(disconnectSocket()); // Disconnect socket on logout
    toast.success("Logged out successfully");
  };

  return {
    auth,
    socket,
    login,
    signup,
    logoutUser,
    refershToken,
    setAuth,
    forgotPassword,
    resetPassword,
    verifyUser,
    verify2FAUserOTP,
    isAuthenticated,
    verifyAdminOTP,
    isAdmin,
  };
};

export default useAuth;

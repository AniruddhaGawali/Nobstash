import axiosInstance from "./axios";

export const verifyUserByAdmin = async (id) => {
  try {
    const res = await axiosInstance.patch("auth/verify-user-by-admin", {
      id,
    });

    if (res.status === 200) {
      return res.data;
    }
  } catch (e) {
    console.log(e);
    return e.response.data.error;
  }
};

export const toggle2FA = async (checked) => {
  try {
    const res = await axiosInstance.patch("auth/2fa", {
      is2FAEnabled: checked,
    });
    if (res.status === 200) {
      return res.data;
    }
  } catch (e) {
    console.log(e);
    return e.response.data.error;
  }
};

export const is2FAOn = async () => {
  try {
    const res = await axiosInstance.get("auth/2fa");
    if (res.status === 200) {
      return res.data.is2FAEnabled;
    }
  } catch (e) {
    console.log(e);
    return e.response.data.error;
  }
};

export const resetOTP = async (email) => {
  try {
    const res = await axiosInstance.post("auth/resend-otp", {
      email,
    });
    console.log(res);
    if (res.status === 200) {
      return res.data;
    }
  } catch (e) {
    console.log(e);
    return e.response.data;
  }
};

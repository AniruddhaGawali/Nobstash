import axiosInstance from "./axios";

export const creditUserBalance = async (id, balance) => {
  try {
    const res = await axiosInstance.patch("payment/add-balance", {
      id,
      amount: balance,
    });

    if (res.status == 200) {
      return res.data;
    }
  } catch (e) {
    console.log(e);
    return e.response.data.error;
  }
};

export const debitUserBalance = async (id, balance) => {
  try {
    const res = await axiosInstance.patch("payment/reduce-balance", {
      id,
      amount: balance,
    });

    if (res.status == 200) {
      return res.data;
    }
  } catch (e) {
    console.log(e);
    return e.response.data.error;
  }
};

export const getUserBalance = async (id) => {
  try {
    const res = await axiosInstance.get("payment/user-balance/" + id);

    if (res.status === 200) {
      return res.data.balance;
    }
  } catch (e) {
    console.log(e);
    return e.response.data.error;
  }
};

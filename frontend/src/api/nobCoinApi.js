import axiosInstance from "./axios";

export const getNobChatCoin = async () => {
  try {
    const response = await axiosInstance.get("/nobcoins/chat");
    return response.data;
  } catch (error) {
    throw error;
  }
};
export const getNobLiveChatCoin = async () => {
  try {
    const response = await axiosInstance.get("/nobcoins/live-chat");
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateNobChatCoin = async (coins) => {
  try {
    const response = await axiosInstance.put("/nobcoins/chat", { coins });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateNobLiveChatCoin = async (coins) => {
  try {
    const response = await axiosInstance.put("/nobcoins/live-chat", { coins });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getNobCoinBalance = async (id) => {
  try {
    const response = await axiosInstance.get("wallet/get-balance/" + id);
    console.log(response);
    return response.data.balance;
  } catch (error) {
    throw error;
  }
};

export const updatetNobCoinBalance = async (id, amount) => {
  try {
    const response = await axiosInstance.put("wallet/update-balance", {
      userId: id,
      amount,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const debitNobCoinBalance = async (amount) => {};

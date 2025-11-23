import api from "@/api/axios";

export const fetchTransactions = async (token) => {
  try {
    const response = await api.post(
      "wallet/transactions",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data.transactions;
  } catch (error) {
    console.error("Error fetching transactions:", error);
  }
};

export const fetchBalance = async (token) => {
  try {
    const response = await api.post(
      "wallet/balance",
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response.data.balance;
  } catch (error) {
    console.error("Error fetching balance:", error);
  }
};

export const createOrder = async (amount, currency, token) => {
  try {
    const response = await api.post(
      "wallet/orders",
      { amount, currency },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    return response;
  } catch (error) {
    console.error("Error fetching balance:", error);
  }
};

export const verifyPayment = async (
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
  token
) => {
  try {
    await api.post(
      "wallet/verify",
      {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
  } catch (error) {
    console.error("Error fetching balance:", error);
  }
};
import api from "@/api/axios";

export const fetchTransactions = async () => {
  try {
    const response = await api.post(
      "payment/transactions",
      {}
    );
    return response.data.transactions;
  } catch (error) {
    console.error("Error fetching transactions:", error);
  }
};

export const fetchBalance = async () => {
  try {
    const response = await api.post(
      "payment/balance",
      {}
    );
    return response.data.balance;
  } catch (error) {
    console.error("Error fetching balance:", error);
  }
};

export const createOrder = async (amount, currency) => {
  try {
    const response = await api.post(
      "payment/orders",
      { amount, currency }
    );
    return response;
  } catch (error) {
    console.error("Error fetching balance:", error);
  }
};

export const createVirtualAccount = async () => {
  try {
    const response = await api.post(
      "payment/createVirtualAccount",
      {}
    );
    return response;
  } catch (error) {
    console.error("Error fetching balance:", error);
  }
};

export const verifyPayment = async (
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature
) => {
  try {
    await api.post(
      "payment/verify",
      {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      }
    );
  } catch (error) {
    console.error("Error fetching balance:", error);
  }
};

export const refund = async (_id) => {
  try {
    const response = await api.post(
      "payment/refund",
      { _id }
    );
    if (response.data.status === "success") {
    } else {
      console.error("Failed to initiate refund:", response.data.message);
    }
  } catch (error) {
    console.error("Error initiating refund:", error);
  }
};

// export const handleWithdraw = async () => {
//   try {
//     await api.post('/withdraw', {});
//     fetchBalance();
//     fetchTransactions();
//   } catch (error) {
//     console.error('Error withdrawing funds:', error);
//   }
// };

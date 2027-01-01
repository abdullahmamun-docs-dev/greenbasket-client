import axios from "axios";

const API_URL = import.meta.env.DEV
  ? "http://localhost:5000"
  : "";

export const createStripeCheckoutSession = async (
  paymentData
) => {
  const response = await axios.post(
    `${API_URL}/api/payments/create-checkout-session`,
    paymentData,
    {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const verifyStripePayment = async (
  sessionId
) => {
  const response = await axios.get(
    `${API_URL}/api/payments/verify-session/${sessionId}`,
    {
      withCredentials: true,
    }
  );

  return response.data;
};
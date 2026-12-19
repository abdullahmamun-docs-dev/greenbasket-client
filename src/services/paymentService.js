import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const createStripeCheckoutSession = async (
  paymentData,
  token
) => {
  if (!token) {
    throw new Error(
      "Authentication token is missing"
    );
  }

  const response = await axios.post(
    `${API_URL}/payments/create-checkout-session`,
    paymentData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

export const verifyStripePayment = async (
  sessionId,
  token
) => {
  if (!token) {
    throw new Error(
      "Authentication token is missing"
    );
  }

  const response = await axios.get(
    `${API_URL}/payments/verify-session/${sessionId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
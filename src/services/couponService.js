import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const validateCoupon = async (
  code,
  orderAmount,
  token
) => {
  if (!token) {
    throw new Error("Authentication token is missing");
  }

  const response = await axios.post(
    `${API_URL}/coupons/validate`,
    {
      code,
      orderAmount,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
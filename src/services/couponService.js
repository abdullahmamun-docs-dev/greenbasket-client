import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const validateCoupon = async (
  code,
  orderAmount
) => {
  const response = await axios.post(
    `${API_URL}/api/coupons/validate`,
    {
      code,
      orderAmount,
    },
    {
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
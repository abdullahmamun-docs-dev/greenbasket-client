import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const updateProfile = async (
  profileData,
  token
) => {
  if (!token) {
    throw new Error(
      "Authentication token is missing"
    );
  }

  const response = await axios.patch(
    `${API_URL}/auth/profile`,
    profileData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};
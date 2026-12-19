import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const sendAIMessage = async (message) => {
  if (!message?.trim()) {
    throw new Error("Please enter a message.");
  }

  const response = await axios.post(
    `${API_URL}/ai/chat`,
    {
      message,
    }
  );

  return response.data;
};
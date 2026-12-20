import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

export const sendAIMessage = async (message, history = []) => {
  if (!message?.trim()) {
    throw new Error("Please enter a message.");
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter(
          (item) =>
            item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.content === "string" &&
            item.content.trim()
        )
        .slice(-12)
        .map((item) => ({
          role: item.role,
          content: item.content.trim().slice(0, 2000),
        }))
    : [];

  const response = await axios.post(`${API_URL}/ai/chat`, {
    message: message.trim(),
    history: safeHistory,
  });

  return response.data;
};
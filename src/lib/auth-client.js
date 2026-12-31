import { createAuthClient } from "better-auth/react";

const authBaseURL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: `${authBaseURL}/api/better-auth`,

  fetchOptions: {
    credentials: "include",
  },
});
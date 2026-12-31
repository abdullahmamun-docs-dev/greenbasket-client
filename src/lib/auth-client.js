import { createAuthClient } from "better-auth/react";

const authBaseURL =
  import.meta.env.DEV
    ? "http://localhost:5000"
    : window.location.origin;

export const authClient = createAuthClient({
  baseURL: `${authBaseURL}/api/better-auth`,
  fetchOptions: {
    credentials: "include",
  },
});
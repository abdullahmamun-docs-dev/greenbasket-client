import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

import "./index.css";
import App from "./App.jsx";
import ErrorBoundary from "./components/ErrorBoundary";

import { WishlistProvider } from "./context/WishlistContext";
const queryClient =
  new QueryClient();

createRoot(
  document.getElementById("root")
).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <WishlistProvider>
          <App />
        </WishlistProvider>
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>
);
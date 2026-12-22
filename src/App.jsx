
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import "./App.css";
import MainLayout from "./layouts/MainLayout";
import AppRoutes from "./routes/AppRoutes";
import { CartProvider } from "./context/CartProvider";
import AuthProvider from "./context/AuthProvider";
import { useAuth } from "./hooks/useAuth";
import AIAssistant from "./components/AIAssistant";

function AppContent() {
  const { user } = useAuth();

  return (
    <CartProvider key={user?.id || "guest"}>
      <MainLayout>
        <AppRoutes />
      </MainLayout>

      <AIAssistant />

      <Toaster
        position="top-right"
        richColors
      />
    </CartProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

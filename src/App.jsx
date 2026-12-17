import { BrowserRouter } from "react-router-dom";
import { Toaster } from "sonner";
import "./App.css";
import MainLayout from "./layouts/MainLayout";
import AppRoutes from "./routes/AppRoutes";
import { CartProvider } from "./context/CartProvider";

function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <MainLayout>
          <AppRoutes />
        </MainLayout>

        <Toaster position="top-right" richColors />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/yc/Navbar";
import Footer from "@/components/yc/Footer";
import CatalogDialog from "@/components/yc/CatalogDialog";
import BuyModal from "@/components/yc/BuyModal";
import WalletDrawer from "@/components/yc/WalletDrawer";
import ReviewDialog from "@/components/yc/ReviewDialog";
import SignInDialog from "@/components/yc/SignInDialog";
import Home from "@/pages/Home";
import BrandsPage from "@/pages/BrandsPage";
import BrandPage from "@/pages/BrandPage";

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="min-h-screen bg-[#FAF6F1]">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/brands/:slug" element={<BrandPage />} />
          </Routes>
          <Footer />
          <CatalogDialog />
          <BuyModal />
          <WalletDrawer />
          <ReviewDialog />
          <SignInDialog />
          <Toaster position="top-center" richColors />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;

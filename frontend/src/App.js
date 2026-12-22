import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AppProvider } from "@/context/AppContext";
import { CatalogProvider } from "@/context/CatalogContext";
import AdminPage from "@/pages/AdminPage";
import InfoPage, { INFO_PAGES } from "@/pages/InfoPage";
import Navbar from "@/components/yc/Navbar";
import Footer from "@/components/yc/Footer";
import CatalogDialog from "@/components/yc/CatalogDialog";
import BuyModal from "@/components/yc/BuyModal";
import Loader from "@/components/yc/Loader";
import WhatsAppButton from "@/components/yc/WhatsAppButton";
import ReviewDialog from "@/components/yc/ReviewDialog";
import SignInDialog from "@/components/yc/SignInDialog";
import Home from "@/pages/Home";
import BrandsPage from "@/pages/BrandsPage";
import StorePage from "@/pages/StorePage";
import WalletPage from "@/pages/WalletPage";
import ProfilePage from "@/pages/ProfilePage";

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
      <CatalogProvider>
        <div className="min-h-screen bg-[#FAF6F1]">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/brands/:slug" element={<StorePage />} />
            <Route path="/wallet" element={<WalletPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/admin" element={<AdminPage />} />
            {Object.entries(INFO_PAGES).map(([path, title]) => <Route key={path} path={`/${path}`} element={<InfoPage title={title} />} />)}
          </Routes>
          <Footer />
          <CatalogDialog />
          <BuyModal />
          <ReviewDialog />
          <SignInDialog />
          <Toaster position="top-center" richColors />
          <WhatsAppButton />
          <Loader />
        </div>
      </CatalogProvider>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;

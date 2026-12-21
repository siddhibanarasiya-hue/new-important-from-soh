import "@/App.css";
import { Toaster } from "@/components/ui/sonner";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/yc/Navbar";
import Hero from "@/components/yc/Hero";
import RegionHighlight from "@/components/yc/RegionHighlight";
import GiftCards from "@/components/yc/GiftCards";
import Explore from "@/components/yc/Explore";
import Spotlight from "@/components/yc/Spotlight";
import OfferCarousel from "@/components/yc/OfferCarousel";
import StackableBrands from "@/components/yc/StackableBrands";
import Calculator from "@/components/yc/SavingsCalculator";
import WalletBanner from "@/components/yc/WalletBanner";
import HowItWorks from "@/components/yc/HowItWorks";
import WhyWeBuilt from "@/components/yc/WhyWeBuilt";
import Reviews from "@/components/yc/Reviews";
import Footer from "@/components/yc/Footer";
import CatalogDialog from "@/components/yc/CatalogDialog";
import BuyModal from "@/components/yc/BuyModal";
import WalletDrawer from "@/components/yc/WalletDrawer";
import ReviewDialog from "@/components/yc/ReviewDialog";
import SignInDialog from "@/components/yc/SignInDialog";

function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-[#FAF6F1]">
        <Navbar />
        <main>
          <Hero />
          <Spotlight />
          <Explore />
          <GiftCards />
          <OfferCarousel />
          <StackableBrands />
          <Calculator />
          <WalletBanner />
          <HowItWorks />
          <WhyWeBuilt />
          <Reviews />
        </main>
        <Footer />
        <RegionHighlight />
        <CatalogDialog />
        <BuyModal />
        <WalletDrawer />
        <ReviewDialog />
        <SignInDialog />
        <Toaster position="top-center" richColors />
      </div>
    </AppProvider>
  );
}

export default App;

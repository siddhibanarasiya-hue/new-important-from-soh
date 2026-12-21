import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "@/components/yc/Hero";
import RegionHighlight from "@/components/yc/RegionHighlight";
import SpotlightCarousel from "@/components/yc/SpotlightCarousel";
import BrandsShowcase from "@/components/yc/BrandsShowcase";
import HowYuktiCartWorks from "@/components/yc/HowYuktiCartWorks";
import Explore from "@/components/yc/Explore";
import GiftCards from "@/components/yc/GiftCards";
import OfferCarousel from "@/components/yc/OfferCarousel";
import StackableBrands from "@/components/yc/StackableBrands";
import Calculator from "@/components/yc/SavingsCalculator";
import WalletBanner from "@/components/yc/WalletBanner";
import WhyWeBuilt from "@/components/yc/WhyWeBuilt";
import Reviews from "@/components/yc/Reviews";

export default function Home() {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 300);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <main>
      <Hero />
      <SpotlightCarousel />
      <BrandsShowcase />
      <HowYuktiCartWorks />
      <Explore />
      <GiftCards />
      <OfferCarousel />
      <StackableBrands />
      <Calculator />
      <WalletBanner />
      <WhyWeBuilt />
      <Reviews />
      <RegionHighlight />
    </main>
  );
}

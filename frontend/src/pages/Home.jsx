import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "@/components/yc/Hero";
import SpotlightCarousel from "@/components/yc/SpotlightCarousel";
import Categories from "@/components/yc/Categories";
import BrandsShowcase from "@/components/yc/BrandsShowcase";
import HowYuktiCartWorks from "@/components/yc/HowYuktiCartWorks";
import Explore from "@/components/yc/Explore";
import OfferCarousel from "@/components/yc/OfferCarousel";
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
      <Categories />
      <BrandsShowcase />
      <HowYuktiCartWorks />
      <Explore />
      <OfferCarousel />
      <Calculator />
      <WalletBanner />
      <WhyWeBuilt />
      <Reviews />
    </main>
  );
}

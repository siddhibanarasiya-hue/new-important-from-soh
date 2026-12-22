import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Hero from "@/components/yc/Hero";
import SpotlightCarousel from "@/components/yc/SpotlightCarousel";
import Categories from "@/components/yc/Categories";
import BrandsShowcase from "@/components/yc/BrandsShowcase";
import HowYuktiCartWorks from "@/components/yc/HowYuktiCartWorks";
import WalletBanner from "@/components/yc/WalletBanner";
import WhyWeBuilt from "@/components/yc/WhyWeBuilt";
import Reviews from "@/components/yc/Reviews";
import { useCatalog } from "@/context/CatalogContext";

export default function Home() {
  const { hash } = useLocation();
  const { shown } = useCatalog();
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 300);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <main>
      <Hero />
      {shown("spotlight") && <SpotlightCarousel />}
      {shown("categories") && <Categories />}
      {shown("brands") && <BrandsShowcase />}
      {shown("how-it-works") && <HowYuktiCartWorks />}
      {shown("wallet") && <WalletBanner />}
      {shown("why-we-built") && <WhyWeBuilt />}
      {shown("reviews") && <Reviews />}
    </main>
  );
}

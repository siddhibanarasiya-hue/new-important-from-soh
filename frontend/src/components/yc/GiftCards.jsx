import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { BRANDS, CATEGORIES } from "@/data/brands";
import { useApp, regionClass } from "@/context/AppContext";
import GiftCardTile from "./GiftCardTile";
import Ticker from "./Ticker";
import FeaturedCarousel from "./FeaturedCarousel";

export const CategoryChips = ({ value, onChange, prefix }) => (
  <div className="flex flex-wrap gap-2">
    {["All", ...CATEGORIES].map((c) => (
      <button key={c} data-testid={`${prefix}-category-${c.toLowerCase()}`} onClick={() => onChange(c)}
        className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
          value === c ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] bg-white text-[#475569] hover:border-[#172536]"}`}>
        {c}
      </button>
    ))}
  </div>
);

export default function GiftCards() {
  const [cat, setCat] = useState("All");
  const { setCatalog, region } = useApp();
  const list = BRANDS.filter((b) => cat === "All" || b.category === cat).slice(0, 8);

  return (
    <section id="brands" className="scroll-mt-24 py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10"><Ticker /></div>
        <div id="region-giftcards" className={`${regionClass(region, "giftcards")} p-1`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E936A]">Brands</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Discounted Gift Cards</h2>
              <p className="mt-2 text-base text-[#475569]">Pay less than face value at India's favourite stores.</p>
            </div>
            <button data-testid="view-all-gift-cards-btn" onClick={() => setCatalog({ open: true, query: "" })}
              className="group inline-flex items-center gap-1.5 rounded-full border border-[#172536] px-5 py-2.5 text-sm font-semibold text-[#172536] transition-colors hover:bg-[#172536] hover:text-white">
              View all <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
          <div className="mt-8"><CategoryChips value={cat} onChange={setCat} prefix="grid" /></div>
          <div data-testid="gift-cards-grid" className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((b) => <GiftCardTile key={b.slug} brand={b} />)}
          </div>
        </div>
        <div className="mt-16"><FeaturedCarousel /></div>
      </div>
    </section>
  );
}

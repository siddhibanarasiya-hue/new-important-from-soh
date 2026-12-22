import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SHOWCASE, calc, inr } from "@/data/brands";
import { useCatalog } from "@/context/CatalogContext";
import { useApp, regionClass } from "@/context/AppContext";
import { GiftCardArt } from "./GiftCardArt";
import { StackPill } from "./Logo";

export const BrandCard = ({ b, prefix = "brand" }) => (
  <Link to={`/brands/${b.slug}`} data-testid={`${prefix}-card-${b.slug}`}
    className="group flex flex-col rounded-3xl border border-[#E2DDD6] bg-white p-3 sm:p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(23,37,54,0.25)]">
    <GiftCardArt brand={b} className="h-16 rounded-2xl sm:h-24" />
    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 sm:mt-3 sm:gap-2">
      <p className="font-display text-sm font-bold sm:text-lg text-[#172536]">{b.name}</p>
      <StackPill stackable={b.stackable} />
    </div>
    <p className="mt-1 text-xs text-[#475569] sm:text-sm">{b.gc}% off gift card{b.stackable && <span className="font-semibold text-[#2E936A]"> + {b.cb}% cashback</span>}</p>
    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
      <span className="text-[#64748B]">Save up to {inr(calc(5000, b.gc, b.cb, b.stackable).saved)} on ₹5,000</span>
      <ArrowRight className="h-4 w-4 text-[#172536] transition-transform group-hover:translate-x-1" />
    </div>
  </Link>
);

export default function BrandsShowcase() {
  const { region } = useApp();
  const { brandBySlug } = useCatalog();
  return (
    <section id="brands" data-testid="brands-showcase-section" className="scroll-mt-24 bg-white/60 py-14 sm:py-20">
      <div id="region-brands" className={`${regionClass(region, "brands")} mx-auto max-w-7xl px-5 sm:px-8`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="overline">Brands</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Brands you already shop</h2>
            <p className="mt-3 max-w-2xl text-base text-[#475569]">Open any brand to see its gift card values, cashback and your real price.</p>
          </div>
          <Link to="/brands" data-testid="brands-view-all-btn"
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#172536] px-5 py-3 text-sm font-semibold text-white hover:bg-[#22364d]">
            View all <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-4">
          {SHOWCASE.map(brandBySlug).filter(Boolean).map((b) => <BrandCard key={b.slug} b={b} prefix="showcase" />)}
        </div>
      </div>
    </section>
  );
}

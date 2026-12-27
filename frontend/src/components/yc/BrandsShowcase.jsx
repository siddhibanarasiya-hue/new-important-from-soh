import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SHOWCASE } from "@/data/brands";
import { useCatalog } from "@/context/CatalogContext";
import { useApp, regionClass } from "@/context/AppContext";
import { GiftCardArt } from "./GiftCardArt";

export const BrandCard = ({ b, prefix = "brand" }) => (
  <Link to={`/brands/${b.slug}`} data-testid={`${prefix}-card-${b.slug}`}
    className="group flex flex-col rounded-3xl border border-[#E2DDD6] bg-white p-3 sm:p-4 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(23,37,54,0.25)]">
    <GiftCardArt brand={b} className="rounded-2xl" />
    <p className="mt-2.5 truncate font-display text-sm font-bold text-[#172536] sm:mt-3 sm:text-lg">{b.name}</p>
    <p className="mt-0.5 text-xs text-[#475569] sm:text-sm">Gift card <b className="text-[#172536]">{b.gc}% off</b></p>
    <p className="text-xs text-[#475569] sm:text-sm">Cashback <b className="text-[#2E936A]">{b.cb}%</b>{!b.stackable && <span className="text-[#64748B]"> · one at a time</span>}</p>
    <div className="mt-auto flex items-center justify-end gap-2 pt-2.5">
      <ArrowRight className="h-4 w-4 shrink-0 text-[#172536] transition-transform group-hover:translate-x-1" />
    </div>
  </Link>
);

export default function BrandsShowcase() {
  const { region } = useApp();
  const { brands, brandBySlug, section } = useCatalog();
  const s = section("brands", { overline: "Brands", title: "Your Go-To Brands", subtitle: "Open any brand to see its gift card values, cashback and your real price.", button_label: "View all" });
  const featured = brands.filter((b) => b.featured);
  const list = (featured.length ? featured : SHOWCASE.map(brandBySlug).filter(Boolean)).slice(0, 10);
  return (
    <section id="brands" data-testid="brands-showcase-section" className="scroll-mt-24 bg-white/60 py-14 sm:py-20">
      <div id="region-brands" className={`${regionClass(region, "brands")} mx-auto max-w-7xl px-5 sm:px-8`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="overline">{s.overline}</p>
            <h2 data-testid="brands-section-title" className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">{s.title}</h2>
            <p className="mt-3 max-w-2xl text-base text-[#475569]">{s.subtitle}</p>
          </div>
          <Link to="/brands" data-testid="brands-view-all-btn"
            className="group inline-flex items-center gap-1.5 rounded-full bg-[#172536] px-5 py-3 text-sm font-semibold text-white hover:bg-[#22364d]">
            {s.button_label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div data-testid="brands-showcase-grid" className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-5">
          {list.map((b) => <BrandCard key={b.slug} b={b} prefix="showcase" />)}
        </div>
      </div>
    </section>
  );
}

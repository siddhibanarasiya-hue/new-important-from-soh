import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { BrandSuggestions, exactBrand } from "@/components/yc/BrandSuggestions";
import { Search, CreditCard, Clock3 } from "lucide-react";
import { CATEGORIES, MOST_LOVED } from "@/data/brands";
import { useCatalog } from "@/context/CatalogContext";
import { CategoryChips } from "@/components/yc/CategoryChips";
import { DirectoryCard, MiniBrand, DiscoveryBlock, LIFESTYLE, savingScore } from "@/components/yc/BrandDirectory";
import BackButton from "@/components/yc/BackButton";
import BrandCollage from "@/components/yc/BrandCollage";

const SORTS = [["popular", "Popular"], ["savings", "Highest Savings"], ["az", "A–Z"]];
const inCat = (b, cat) => cat === "All" || (cat === "Most Loved" ? MOST_LOVED.includes(b.slug) : cat.startsWith("life:") ? LIFESTYLE.find((l) => `life:${l.key}` === cat)?.cats.includes(b.category) : b.category === cat);
const popRank = (b) => b.saves * 1000 + (b.featured ? 100 : 0) + (MOST_LOVED.includes(b.slug) ? 50 - MOST_LOVED.indexOf(b.slug) : 0);
const SORTERS = {
  popular: (a, b) => popRank(b) - popRank(a) || a.name.localeCompare(b.name),
  savings: (a, b) => savingScore(b) - savingScore(a) || a.name.localeCompare(b.name),
  az: (a, b) => a.name.localeCompare(b.name),
};

export default function BrandsPage() {
  const { brands: BRANDS } = useCatalog();
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const navigate = useNavigate();
  const go = (b) => navigate(`/brands/${b.slug}`);
  const onKey = (e) => { if (e.key !== "Enter") return; const b = exactBrand(BRANDS, q); if (b) go(b); };
  const [params] = useSearchParams();
  const initial = params.get("category");
  const [cat, setCat] = useState(initial === "Most Loved" || CATEGORIES.includes(initial) ? initial : "All");
  const showCards = params.get("cards") === "1" && cat === "Finance";
  const [sort, setSort] = useState("popular");
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const term = q.trim().toLowerCase();
  const list = BRANDS.filter((b) => inCat(b, cat) && (!term || `${b.name} ${b.category}`.toLowerCase().includes(term))).sort(SORTERS[sort]);
  const counts = useMemo(() => Object.fromEntries(["All", "Most Loved", ...CATEGORIES].map((c) => [c, BRANDS.filter((b) => inCat(b, c)).length])), [BRANDS]);
  const best = useMemo(() => new Set(BRANDS.filter((b) => b.stackable).sort(SORTERS.savings).slice(0, 3).map((b) => b.slug)), [BRANDS]);
  const recent = BRANDS.filter((b) => b.added_at).sort((a, b) => b.added_at.localeCompare(a.added_at)).slice(0, 4);
  const activeLabel = cat.startsWith("life:") ? LIFESTYLE.find((l) => `life:${l.key}` === cat)?.name : cat;
  const still = useReducedMotion();
  const rise = (d) => (still ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d, ease: [0.22, 1, 0.36, 1] } });

  return (
    <motion.main data-testid="brands-page" className="min-h-screen pb-24" {...(still ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.5 } })}>
      <section data-testid="brands-hero" className="overflow-hidden bg-[#14213D] pb-14 pt-28 sm:pb-16 sm:pt-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <BackButton />
          <div className="mt-8 grid items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <div className="relative z-30 min-w-0">
            <motion.p {...rise(0.05)} className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8C96A]">Stack and save</motion.p>
            <motion.h1 {...rise(0.12)} data-testid="brands-hero-title" className="mt-3 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">Discover Brands. <span className="text-[#F7B282]">Unlock Better Savings.</span></motion.h1>
            <motion.p {...rise(0.2)} className="font-sub mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">See each brand's gift card discount and cashback side by side, and where the two can be combined for a bigger saving before checkout.</motion.p>
          <motion.div {...rise(0.28)} className="keep-light relative mt-8 flex max-w-2xl items-center gap-2 rounded-xl border border-white/10 bg-white px-4 py-3.5 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.5)] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-18px_rgba(0,0,0,0.6)] focus-within:shadow-[0_0_0_3px_rgba(247,178,130,0.55)]">
            <BrandSuggestions brands={BRANDS} q={q} open={focus} prefix="brands-page-search" onPick={go} />
            <Search className="h-4 w-4 text-[#64748B]" />
            <input data-testid="brands-page-search" aria-label="Search brands or categories" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} autoComplete="off" placeholder="Search brands or categories"
              className="flex-1 bg-transparent text-sm text-[#172536] outline-none" />
          </motion.div>
          </div>
          <div className="min-w-0 px-2 sm:px-6 lg:px-0"><BrandCollage /></div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {recent.length > 0 && <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {recent.length > 0 && (
            <DiscoveryBlock testId="brands-recent" I={Clock3} title="Recently Added Brands" sub="New on YuktiCart.">
              {recent.map((b) => <MiniBrand key={b.slug} b={b} prefix="recent" metric={b.category} />)}
            </DiscoveryBlock>
          )}
        </div>}

        <section id="brand-directory" data-testid="brand-directory" className={`scroll-mt-24 ${recent.length ? "pt-14" : "pt-12"}`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#172536] sm:text-3xl">All brands</h2>
              <p data-testid="brands-result-count" className="font-sub mt-1 text-sm text-[#475569]">{list.length} brand{list.length === 1 ? "" : "s"}{activeLabel !== "All" ? ` in ${activeLabel}` : ""}</p>
            </div>
            <div role="group" aria-label="Sort brands" className="flex rounded-xl border border-[#E2DDD6] bg-white p-1">
              {SORTS.map(([k, l]) => (
                <button key={k} data-testid={`brands-sort-${k}`} onClick={() => setSort(k)} aria-pressed={sort === k}
                  className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${sort === k ? "bg-[#14213D] text-white" : "text-[#475569] hover:text-[#172536]"}`}>{l}</button>
              ))}
            </div>
          </div>
          <div className="mt-5"><CategoryChips value={cat} onChange={setCat} prefix="brands-page" extra={["Most Loved"]} counts={counts} /></div>
      {showCards && (
        <div data-testid="brands-page-card-offers" className="mt-8 grid gap-3 sm:grid-cols-2">
          {[["SBI Cashback Card", "₹1,200 cashback"], ["Zet FD-based Credit Card", "Flat ₹2,500 cashback on FD funding above ₹50,000"]].map(([n, o]) => (
            <div key={n} className="flex items-center gap-3 rounded-3xl border border-[#E2DDD6] bg-white p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#EEF6F1] text-[#2E936A]"><CreditCard className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><p className="font-semibold text-[#172536]">{n}</p><p className="text-xs text-[#475569] sm:text-sm">{o}</p></div>
              <span className="shrink-0 rounded-full bg-[#F7B282]/40 px-2.5 py-1 text-[10px] font-semibold text-[#172536] sm:text-xs">Going live soon</span>
            </div>
          ))}
        </div>
      )}
      {list.length ? (
        <div className="mt-8 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((b) => <DirectoryCard key={b.slug} b={b} best={best.has(b.slug)} prefix="brands-page" />)}
        </div>
      ) : (
        <p data-testid="brands-page-empty" className="mt-10 rounded-2xl bg-white p-10 text-center text-[#475569]">No brand matches “{q}” yet.</p>
      )}
        </section>
        <p className="font-sub mt-10 text-xs text-[#64748B]">Combined savings are estimates on a ₹1,000 gift card using each brand's listed rates. Stacking applies only where the brand allows it. <Link to="/policies/cashback-terms" className="font-semibold text-[#172536] underline-offset-2 hover:underline">Cashback terms</Link></p>
      </div>
    </motion.main>
  );
}

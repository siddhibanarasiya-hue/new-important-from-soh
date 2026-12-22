import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, CreditCard } from "lucide-react";
import { CATEGORIES, MOST_LOVED } from "@/data/brands";
import { useCatalog } from "@/context/CatalogContext";
import { CategoryChips } from "@/components/yc/CategoryChips";
import { BrandCard } from "@/components/yc/BrandsShowcase";
import BackButton from "@/components/yc/BackButton";

export default function BrandsPage() {
  const { brands: BRANDS } = useCatalog();
  const [q, setQ] = useState("");
  const [params] = useSearchParams();
  const initial = params.get("category");
  const [cat, setCat] = useState(initial === "Most Loved" || CATEGORIES.includes(initial) ? initial : "All");
  const showCards = params.get("cards") === "1" && cat === "Finance";
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const term = q.trim().toLowerCase();
  const list = BRANDS.filter((b) => (cat === "All" || (cat === "Most Loved" ? MOST_LOVED.includes(b.slug) : b.category === cat)) && (!term || `${b.name} ${b.category}`.toLowerCase().includes(term)))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main data-testid="brands-page" className="mx-auto min-h-screen max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      <BackButton />
      <p className="overline mt-6">All brands</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#172536] sm:text-5xl">Every brand on YuktiCart</h1>
      <p className="mt-3 max-w-2xl text-lg text-[#475569]">{BRANDS.length} brands across 8 categories. Open one to see its gift card values and your real price.</p>
      <div className="mt-8 flex max-w-xl items-center gap-2 rounded-full border border-[#E2DDD6] bg-white px-4 py-3">
        <Search className="h-4 w-4 text-[#64748B]" />
        <input data-testid="brands-page-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brands or categories"
          className="flex-1 bg-transparent text-sm text-[#172536] outline-none" />
      </div>
      <div className="mt-6"><CategoryChips value={cat} onChange={setCat} prefix="brands-page" extra={["Most Loved"]} /></div>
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
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((b) => <BrandCard key={b.slug} b={b} prefix="brands-page" />)}
        </div>
      ) : (
        <p data-testid="brands-page-empty" className="mt-10 rounded-3xl bg-white p-10 text-center text-[#475569]">No brand matches “{q}” yet.</p>
      )}
    </main>
  );
}

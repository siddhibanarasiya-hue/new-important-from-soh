import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { BRANDS } from "@/data/brands";
import { CategoryChips } from "@/components/yc/CategoryChips";
import { BrandCard } from "@/components/yc/BrandsShowcase";
import BackButton from "@/components/yc/BackButton";

export default function BrandsPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const term = q.trim().toLowerCase();
  const list = BRANDS.filter((b) => (cat === "All" || b.category === cat) && (!term || `${b.name} ${b.category}`.toLowerCase().includes(term)))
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
      <div className="mt-6"><CategoryChips value={cat} onChange={setCat} prefix="brands-page" /></div>
      {list.length ? (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-3">
          {list.map((b) => <BrandCard key={b.slug} b={b} prefix="brands-page" />)}
        </div>
      ) : (
        <p data-testid="brands-page-empty" className="mt-10 rounded-3xl bg-white p-10 text-center text-[#475569]">No brand matches “{q}” yet.</p>
      )}
    </main>
  );
}

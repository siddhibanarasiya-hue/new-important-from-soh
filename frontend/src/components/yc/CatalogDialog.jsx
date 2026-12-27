import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrandSuggestions, exactBrand } from "./BrandSuggestions";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCatalog } from "@/context/CatalogContext";
import { useApp } from "@/context/AppContext";
import { CategoryChips } from "./CategoryChips";
import GiftCardTile from "./GiftCardTile";

export default function CatalogDialog() {
  const { brands: BRANDS } = useCatalog();
  const { catalog, setCatalog } = useApp();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [focus, setFocus] = useState(false);
  const navigate = useNavigate();
  const go = (b) => { setCatalog({ open: false, query: "" }); navigate(`/brands/${b.slug}`); };
  const onKey = (e) => { if (e.key !== "Enter") return; const b = exactBrand(BRANDS, q); if (b) go(b); };

  useEffect(() => { if (catalog.open) { setQ(catalog.query || ""); setCat(catalog.category || "All"); } }, [catalog]);

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = BRANDS.filter((b) => (cat === "All" || b.category === cat) &&
    (!terms.length || terms.some((t) => `${b.name} ${b.category} gift card`.toLowerCase().includes(t))));

  return (
    <Dialog open={catalog.open} onOpenChange={(o) => setCatalog({ open: o, query: "" })}>
      <DialogContent data-testid="catalog-dialog" className="max-h-[90vh] max-w-6xl overflow-y-auto rounded-3xl bg-[#FAF6F1] p-6 sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-bold text-[#172536]">All gift cards</DialogTitle>
          <DialogDescription className="text-[#64748B]">{BRANDS.length} brands across 8 categories. Buying is in pre-live preview.</DialogDescription>
        </DialogHeader>
        <div className="relative flex items-center gap-2 rounded-full border border-[#E2DDD6] bg-white px-4 py-2.5">
          <BrandSuggestions brands={BRANDS} q={q} open={focus} prefix="catalog-search" onPick={go} />
          <Search className="h-4 w-4 text-[#64748B]" />
          <input data-testid="catalog-search-input" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} autoComplete="off" placeholder="Search brands or categories"
            className="flex-1 bg-transparent text-sm text-[#172536] outline-none" />
        </div>
        <CategoryChips value={cat} onChange={setCat} prefix="catalog" />
        {list.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {list.map((b) => <GiftCardTile key={b.slug} brand={b} prefix="catalog" />)}
          </div>
        ) : (
          <p data-testid="catalog-empty" className="rounded-2xl bg-white p-8 text-center text-[#475569]">
            No brand matches “{q}” yet. Try Flipkart, Myntra or a category like Fashion.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

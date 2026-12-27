import { LayoutGrid, Heart, Sparkles, Shirt, Landmark, Cpu, ShoppingBasket, Tag, HeartPulse, Package } from "lucide-react";
import { CATEGORIES } from "@/data/brands";

const ICONS = { All: LayoutGrid, "Most Loved": Heart, Beauty: Sparkles, Clothing: Tag, Finance: Landmark, Electronics: Cpu, Groceries: ShoppingBasket, Fashion: Shirt, Healthcare: HeartPulse, Other: Package };

export const CategoryChips = ({ value, onChange, prefix, extra = [], counts }) => (
  <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
    {["All", ...extra, ...CATEGORIES].map((c) => {
      const I = ICONS[c];
      const on = value === c;
      return (
        <button key={c} data-testid={`${prefix}-category-${c.toLowerCase().replace(/\s+/g, "-")}`} onClick={() => onChange(c)} aria-pressed={on}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D] ${
            on ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] bg-white text-[#475569] hover:border-[#172536] hover:text-[#172536]"}`}>
          {counts && I && <I className={`h-3.5 w-3.5 ${on ? "text-[#E8C96A]" : "text-[#94A3B8]"}`} />}
          {c}
          {counts && <span className={`rounded px-1.5 text-[11px] font-semibold ${on ? "bg-white/15 text-white" : "bg-[#FAF6F1] text-[#64748B]"}`}>{counts[c] ?? 0}</span>}
        </button>
      );
    })}
  </div>
);

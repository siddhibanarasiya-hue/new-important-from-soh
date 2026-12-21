import { CATEGORIES } from "@/data/brands";

export const CategoryChips = ({ value, onChange, prefix, extra = [] }) => (
  <div className="flex flex-wrap gap-2">
    {["All", ...extra, ...CATEGORIES].map((c) => (
      <button key={c} data-testid={`${prefix}-category-${c.toLowerCase().replace(/\s+/g, "-")}`} onClick={() => onChange(c)}
        className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
          value === c ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] bg-white text-[#475569] hover:border-[#172536]"}`}>
        {c}
      </button>
    ))}
  </div>
);

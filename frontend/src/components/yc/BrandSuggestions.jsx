import { ArrowUpRight } from "lucide-react";

const norm = (s) => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

export const matchBrands = (brands, q) => {
  const t = norm(q);
  if (!t) return [];
  const starts = brands.filter((b) => norm(b.name).startsWith(t));
  const rest = brands.filter((b) => !starts.includes(b) && (norm(b.name).includes(t) || norm(b.category).includes(t)));
  return [...starts, ...rest].slice(0, 6);
};

export const exactBrand = (brands, q) => {
  const t = norm(q);
  if (!t) return null;
  const exact = brands.find((b) => norm(b.name) === t || b.slug === t);
  if (exact) return exact;
  const starts = brands.filter((b) => norm(b.name).startsWith(t));
  return starts.length === 1 && t.length >= 3 ? starts[0] : null;
};

export const BrandSuggestions = ({ brands, q, open, onPick, prefix = "search" }) => {
  const list = matchBrands(brands, q);
  if (!open || !list.length) return null;
  return (
    <ul data-testid={`${prefix}-suggestions`} role="listbox"
      className="keep-light absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl border border-[#E2DDD6] bg-white p-1.5 text-left shadow-[0_20px_44px_-18px_rgba(23,37,54,0.4)]">
      {list.map((b) => (
        <li key={b.slug}>
          <button type="button" data-testid={`${prefix}-suggestion-${b.slug}`} onMouseDown={(e) => { e.preventDefault(); onPick(b); }}
            className="group flex w-full items-center gap-3 rounded-xl text-left px-2.5 py-2 transition-colors hover:bg-[#FAF6F1]">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[11px] font-bold text-white" style={{ background: b.color }}>{b.initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[#172536]">{b.name}</span>
              <span className="block truncate text-xs text-[#64748B]">{b.category} · {b.gc}% off{b.stackable ? ` + ${b.cb}% cashback` : ""}</span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#64748B] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </li>
      ))}
    </ul>
  );
};

import { X } from "lucide-react";
import { useApp } from "@/context/AppContext";

export const REGIONS = [
  { key: "receipt", label: "Hero Receipt", text: "A sample receipt shows face value, the gift card discount, stacked cashback and your effective price. Use < and > to compare stores." },
  { key: "giftcards", label: "Gift Cards", text: "Pick a category, then buy a discounted gift card. The tickers pair each stackable brand's gift card with its cashback store." },
  { key: "stackable", label: "Stackable Brands", text: "These brands allow a gift card discount and cashback on the same order, so both savings add up." },
  { key: "calculator", label: "Calculator", text: "Enter your cart value and rates. The navy panel shows your upfront discount, cashback and total saved instantly." },
  { key: "reviews", label: "Reviews", text: "Real shopper stories. Sign in with your +91 mobile number to leave one; it appears after approval." },
];

export default function RegionHighlight() {
  const { regionMode, toggleRegionMode, region, focusRegion } = useApp();
  if (!regionMode) return null;
  const active = REGIONS.find((r) => r.key === region);
  return (
    <div data-testid="region-highlight-container" className="yc-fade fixed bottom-5 left-1/2 z-40 w-[94%] max-w-3xl -translate-x-1/2 rounded-3xl border border-[#E2DDD6] bg-white p-4 shadow-[0_20px_50px_-15px_rgba(23,37,54,0.3)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[#172536]">Highlight a region</p>
        <button data-testid="region-highlight-close" onClick={toggleRegionMode} aria-label="Close region highlight" className="rounded-full p-1.5 text-[#64748B] hover:bg-slate-100"><X className="h-4 w-4" /></button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button key={r.key} data-testid={`region-highlight-tab-${r.key}`} onClick={() => focusRegion(r.key)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              region === r.key ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] text-[#475569] hover:border-[#F7B282]"}`}>
            {r.label}
          </button>
        ))}
      </div>
      <p data-testid="region-highlight-explanation" className="mt-3 text-sm leading-relaxed text-[#475569]">
        {active ? active.text : "Choose a section above to see it outlined on the page with a short note on how it works."}
      </p>
    </div>
  );
}

import { useState } from "react";
import { Check, X, Trophy } from "lucide-react";
import { calc, inr } from "@/data/brands";

const PRESETS = [1000, 2500, 5000, 10000, 25000];

export const bestPath = (amount, gc, cb, stackable) => {
  const gcOnly = Math.round((amount * gc) / 100);
  const cbOnly = Math.round((amount * cb) / 100);
  const stacked = calc(amount, gc, cb, true);
  const options = [
    { key: "giftcard", label: "Gift card only", detail: `${gc}% off upfront`, saved: gcOnly, allowed: true },
    { key: "cashback", label: "Cashback only", detail: `up to ${cb}% back later`, saved: cbOnly, allowed: true },
    { key: "stacked", label: "Gift card + cashback", detail: `${gc}% off, then ${cb}% on what you pay`, saved: stacked.saved, allowed: stackable },
  ];
  const best = options.filter((o) => o.allowed).sort((a, b) => b.saved - a.saved)[0];
  return { options, best };
};

export default function StoreCalculator({ brand, cb, rates, cat, setCat }) {
  const categoryLabel = rates ? rates[cat][0] : "";
  const [amount, setAmount] = useState(5000);
  const { options, best } = bestPath(amount, brand.gc, cb, brand.stackable);

  return (
    <section id="store-calculator" data-testid="store-calculator" className="grid overflow-hidden rounded-[2rem] border border-[#E2DDD6] lg:grid-cols-[1fr_1.1fr]">
      <div className="bg-white p-5 sm:p-7">
        <p className="overline">Savings calculator</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-[#172536] sm:text-3xl">How much will you save at {brand.name}?</h2>
        <label htmlFor="store-amount" className="mt-6 block text-sm font-semibold text-[#172536]">Order amount</label>
        <div className="mt-2 flex items-center rounded-2xl border border-[#E2DDD6] px-4 focus-within:border-[#172536]">
          <span className="font-display text-xl font-bold text-[#172536]">₹</span>
          <input id="store-amount" data-testid="store-calc-amount-input" type="number" min="0" placeholder="Enter amount" value={amount || ""}
            onChange={(e) => setAmount(Math.max(0, Math.min(1000000, Number(e.target.value))))}
            className="w-full bg-transparent px-2 py-3 font-display text-xl font-bold text-[#172536] outline-none" />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p} data-testid={`store-calc-preset-${p}`} onClick={() => setAmount(p)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${amount === p ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] text-[#475569] hover:border-[#172536]"}`}>{inr(p)}</button>
          ))}
        </div>
        {rates && (
          <div className="mt-5">
            <p className="text-sm font-semibold text-[#172536]">Product category</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {rates.map(([label, r], i) => (
                <button key={label} data-testid={`store-calc-category-${i}`} onClick={() => setCat(i)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${i === cat ? "border-[#2E936A] bg-[#E8F5EF] text-[#2E936A]" : "border-[#E2DDD6] text-[#475569] hover:border-[#2E936A]"}`}>{label} · {r}%</button>
              ))}
            </div>
          </div>
        )}
        <div className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-[#64748B]">Gift card discount</span><span className="font-semibold text-[#172536]">{brand.gc}%</span></div>
          <div className="flex justify-between"><span className="text-[#64748B]">Cashback{categoryLabel ? ` · ${categoryLabel}` : ""}</span><span className="font-semibold text-[#2E936A]">up to {cb}%</span></div>
          <div data-testid="store-calc-stacking" className="flex items-center justify-between">
            <span className="text-[#64748B]">Stacking</span>
            {brand.stackable
              ? <span className="inline-flex items-center gap-1 font-semibold text-[#2E936A]"><Check className="h-4 w-4" />Allowed</span>
              : <span className="inline-flex items-center gap-1 font-semibold text-[#64748B]"><X className="h-4 w-4" />Not allowed, one offer at a time</span>}
          </div>
        </div>
      </div>
      <div data-testid="store-calc-results" className="bg-[#172536] p-5 text-white sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Your options on {inr(amount)}</p>
        <div className="mt-4 space-y-2.5">
          {options.map((o) => {
            const isBest = o.key === best.key;
            return (
              <div key={o.key} data-testid={`store-calc-option-${o.key}`}
                className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 ${isBest ? "bg-white text-[#172536]" : "bg-white/5"} ${o.allowed ? "" : "opacity-50"}`}>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">{isBest && <Trophy className="h-4 w-4 text-[#F7B282]" />}{o.label}</p>
                  <p className={`text-xs ${isBest ? "text-[#64748B]" : "text-slate-400"}`}>{o.allowed ? o.detail : "Not allowed at this store"}</p>
                </div>
                <div className="text-right">
                  <p className={`font-display text-lg font-bold ${isBest ? "text-[#2E936A]" : "text-white"}`}>{o.allowed ? inr(o.saved) : "—"}</p>
                  {o.allowed && <p className={`text-[11px] ${isBest ? "text-[#64748B]" : "text-slate-400"}`}>pay {inr(amount - o.saved)}</p>}
                </div>
              </div>
            );
          })}
        </div>
        <div data-testid="store-calc-best" className="mt-5 rounded-2xl border border-[#F7B282]/40 p-4">
          <p className="text-xs text-slate-300">Best purchase way</p>
          <p className="mt-1 font-display text-lg font-bold text-[#F7B282]">{best.label}: save {inr(best.saved)}</p>
          <p className="mt-1 text-xs text-slate-300">
            {best.key === "stacked" ? `Buy the ${brand.name} gift card first, then tap “Get cashback now” and pay with the card.`
              : best.key === "giftcard" ? `Buy the ${brand.name} gift card and pay with it.` : `Tap “Get cashback now” and shop as usual.`}
          </p>
        </div>
      </div>
    </section>
  );
}

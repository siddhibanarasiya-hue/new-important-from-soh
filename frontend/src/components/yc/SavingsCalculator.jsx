import { useState } from "react";
import { Check, Gift, Coins, MessageSquarePlus } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { BRANDS, calc, inr } from "@/data/brands";
import { useApp, regionClass } from "@/context/AppContext";
import { GiftCardArt } from "./GiftCardArt";

const STORES = BRANDS.slice(0, 10);
const PRESETS = [1000, 2500, 5000, 10000, 25000];

const Method = ({ on, onClick, icon: I, title, sub, testId }) => (
  <button data-testid={testId} onClick={onClick}
    className={`flex items-start gap-3 rounded-2xl border p-3 text-left transition-colors ${on ? "border-[#172536] bg-[#FAF6F1]" : "border-[#E2DDD6] hover:border-[#172536]"}`}>
    <span className={`mt-0.5 grid h-4 w-4 place-items-center rounded ${on ? "bg-[#172536] text-white" : "border border-[#CBD5E1]"}`}>{on && <Check className="h-3 w-3" />}</span>
    <div><p className="flex items-center gap-1.5 text-sm font-semibold text-[#172536]"><I className="h-4 w-4 text-[#2E936A]" />{title}</p><p className="text-xs text-[#64748B]">{sub}</p></div>
  </button>
);

export default function SavingsCalculator() {
  const [brand, setBrand] = useState(STORES[0]);
  const [amount, setAmount] = useState(5000);
  const [useGc, setUseGc] = useState(true);
  const [useCb, setUseCb] = useState(true);
  const { openReview, openBuy, region } = useApp();

  const pickBrand = (b) => { setBrand(b); if (!b.stackable && useGc && useCb) setUseCb(false); };
  const toggle = (which) => {
    if (which === "gc") { setUseGc(!useGc); if (!brand.stackable && !useGc) setUseCb(false); }
    else { setUseCb(!useCb); if (!brand.stackable && !useCb) setUseGc(false); }
  };
  const r = calc(amount, useGc ? brand.gc : 0, useCb ? brand.cb : 0);
  const pct = amount ? (r.saved / amount) * 100 : 0;

  return (
    <section id="calculator" className="scroll-mt-24 py-14 sm:py-20">
      <div id="region-calculator" className={`${regionClass(region, "calculator")} mx-auto max-w-7xl px-5 sm:px-8`}>
        <p className="overline">Savings calculator</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">See the real price before you shop</h2>
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
          <div className="space-y-5 rounded-[2rem] border border-[#E2DDD6] bg-white p-6">
            <div>
              <p className="text-sm font-semibold text-[#172536]">1. Pick a store</p>
              <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
                {STORES.map((b) => (
                  <button key={b.slug} data-testid={`calculator-brand-${b.slug}`} onClick={() => pickBrand(b)} aria-label={b.name}
                    className={`rounded-2xl p-1 transition-shadow ${brand.slug === b.slug ? "ring-2 ring-[#F7B282]" : "ring-1 ring-[#E2DDD6] hover:ring-[#172536]"}`}>
                    <GiftCardArt brand={b} className="h-9 sm:h-11" compact />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="calc-amount" className="text-sm font-semibold text-[#172536]">2. Order value</label>
                <div className="flex w-36 items-center rounded-full border border-[#E2DDD6] px-3 focus-within:border-[#172536]">
                  <span className="text-[#64748B]">₹</span>
                  <input id="calc-amount" data-testid="calculator-amount-input" type="number" min="0" value={amount}
                    onChange={(e) => setAmount(Math.max(0, Math.min(1000000, Number(e.target.value))))}
                    className="w-full bg-transparent px-2 py-1.5 text-right font-semibold text-[#172536] outline-none" />
                </div>
              </div>
              <Slider data-testid="calculator-amount-slider" className="mt-4" value={[Math.min(amount, 50000)]} min={500} max={50000} step={500} onValueChange={([v]) => setAmount(v)} />
              <div className="mt-3 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button key={p} data-testid={`calculator-preset-${p}`} onClick={() => setAmount(p)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${amount === p ? "border-[#F7B282] bg-[#FFF4EA] text-[#172536]" : "border-[#E2DDD6] text-[#475569] hover:border-[#172536]"}`}>{inr(p)}</button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#172536]">3. How you'll save {!brand.stackable && <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-[#64748B]">One offer at a time</span>}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Method testId="calculator-method-giftcard" on={useGc} onClick={() => toggle("gc")} icon={Gift} title="Pay with gift card" sub={`${brand.gc}% off face value`} />
                <Method testId="calculator-method-cashback" on={useCb} onClick={() => toggle("cb")} icon={Coins} title="Earn cashback" sub={`${brand.cb}% on the order`} />
              </div>
            </div>
          </div>
          <div data-testid="calculator-results-panel" className="flex flex-col rounded-[2rem] bg-[#172536] p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Your breakdown · {brand.name}</p>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-300">Original price</span><span className="font-semibold">{inr(amount)}</span></div>
              <div className="flex justify-between"><span className="text-slate-300">Gift card discount</span><span data-testid="calculator-discount-result" className="font-semibold">- {inr(r.discount)}</span></div>
              <div className="flex justify-between"><span className="text-slate-300">+ Cashback</span><span data-testid="calculator-cashback-result" className="font-bold text-[#2E936A]">+ {inr(r.cashback)}</span></div>
              <div className="flex items-baseline justify-between border-t border-white/10 pt-3"><span className="text-slate-300">Total savings</span><span data-testid="calculator-total-saved-result" className="font-display text-4xl font-extrabold text-[#F7B282]">{inr(r.saved)}</span></div>
            </div>
            <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/10">
              <span className="bg-[#F7B282]" style={{ width: `${amount ? (r.discount / amount) * 100 * 3 : 0}%` }} />
              <span className="bg-[#2E936A]" style={{ width: `${amount ? (r.cashback / amount) * 100 * 3 : 0}%` }} />
            </div>
            <p className="mt-1.5 text-right text-xs text-slate-400">{pct.toFixed(1)}% saved</p>
            <div className="mt-4 rounded-2xl bg-white/5 p-4">
              <p className="text-sm text-slate-300">Final effective price</p>
              <p data-testid="calculator-effective-cost-result" className="font-display text-3xl font-bold">{inr(r.effective)}</p>
            </div>
            <button data-testid="calculator-buy-gift-card-btn" onClick={() => openBuy(brand, brand.denoms.reduce((a, d) => (Math.abs(d - amount) < Math.abs(a - amount) ? d : a)))}
              className="mt-5 self-start rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#172536] hover:bg-[#FAF6F1]">Buy Gift Card</button>
          </div>
        </div>
        <button data-testid="calculator-leave-review-trigger" onClick={openReview}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#172536] underline-offset-4 hover:underline">
          <MessageSquarePlus className="h-4 w-4 text-[#2E936A]" /> Saved with YuktiCart? Leave a review
        </button>
      </div>
    </section>
  );
}

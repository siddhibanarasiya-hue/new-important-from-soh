import { useState } from "react";
import { MessageSquarePlus } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { BRANDS, calc, inr } from "@/data/brands";
import { useApp, regionClass } from "@/context/AppContext";

const PRESETS = [1000, 2500, 5000, 10000, 25000];
const QUICK = ["swiggy", "myntra", "croma", "bigbasket", "nykaa"].map((s) => BRANDS.find((b) => b.slug === s));

const Rate = ({ label, value, onChange, max, testId, color }) => (
  <div>
    <div className="flex justify-between text-sm"><span className="font-medium text-[#172536]">{label}</span><span className="font-bold" style={{ color }}>{value}%</span></div>
    <Slider data-testid={testId} className="mt-3" value={[value]} min={0} max={max} step={0.5} onValueChange={([v]) => onChange(v)} />
  </div>
);

export default function Calculator() {
  const [amount, setAmount] = useState(5000);
  const [gc, setGc] = useState(8);
  const [cb, setCb] = useState(5);
  const { openReview, region } = useApp();
  const r = calc(amount, gc, cb);

  return (
    <section id="calculator" className="scroll-mt-24 py-20">
      <div id="region-calculator" className={`${regionClass(region, "calculator")} mx-auto max-w-6xl px-5 sm:px-8`}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E936A]">Calculator</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">See your real price</h2>
        <div className="mt-8 grid overflow-hidden rounded-[2rem] border border-[#E2DDD6] lg:grid-cols-2">
          <div className="space-y-6 bg-white p-6 sm:p-8">
            <div>
              <label htmlFor="calc-amount" className="text-sm font-medium text-[#172536]">Cart amount</label>
              <div className="mt-2 flex items-center rounded-2xl border border-[#E2DDD6] px-4 focus-within:border-[#172536]">
                <span className="font-display text-xl font-bold text-[#172536]">₹</span>
                <input id="calc-amount" data-testid="calculator-amount-input" type="number" min="0" value={amount}
                  onChange={(e) => setAmount(Math.max(0, Math.min(1000000, Number(e.target.value))))}
                  className="w-full bg-transparent px-2 py-3 font-display text-xl font-bold text-[#172536] outline-none" />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <button key={p} data-testid={`calculator-preset-${p}`} onClick={() => setAmount(p)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${amount === p ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] text-[#475569] hover:border-[#172536]"}`}>{inr(p)}</button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-[#172536]">Use a brand's rates</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {QUICK.map((b) => (
                  <button key={b.slug} data-testid={`calculator-brand-${b.slug}`} onClick={() => { setGc(b.gc); setCb(b.cb); }}
                    className="rounded-full bg-[#FAF6F1] px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#E8F5EF] hover:text-[#2E936A]">{b.name}</button>
                ))}
              </div>
            </div>
            <Rate label="Gift card discount" value={gc} onChange={setGc} max={20} testId="calculator-gc-discount-slider" color="#172536" />
            <Rate label="Cashback on top" value={cb} onChange={setCb} max={12} testId="calculator-cashback-slider" color="#2E936A" />
          </div>
          <div data-testid="calculator-results-panel" className="flex flex-col justify-between bg-[#172536] p-6 text-white sm:p-8">
            <div>
              <p className="text-sm text-slate-300">Total savings</p>
              <p data-testid="calculator-total-saved-result" className="mt-1 font-display text-5xl font-extrabold text-[#F7B282] sm:text-6xl">{inr(r.saved)}</p>
              <div className="mt-7 space-y-3 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-3"><span className="text-slate-300">Gift card discount</span><span data-testid="calculator-discount-result" className="font-semibold">-{inr(r.discount)}</span></div>
                <div className="flex justify-between border-b border-white/10 pb-3"><span className="text-slate-300">You pay for the card</span><span className="font-semibold">{inr(r.pay)}</span></div>
                <div className="flex justify-between border-b border-white/10 pb-3"><span className="text-slate-300">+ Cashback</span><span data-testid="calculator-cashback-result" className="font-bold text-[#2E936A]">+{inr(r.cashback)}</span></div>
                <div className="flex justify-between pt-1"><span className="text-slate-300">Effective price</span><span data-testid="calculator-effective-cost-result" className="font-display text-xl font-bold">{inr(r.effective)}</span></div>
              </div>
            </div>
            <p className="mt-6 text-xs text-slate-400">Cashback is estimated on the amount you pay for the card and confirmed by the store later.</p>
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

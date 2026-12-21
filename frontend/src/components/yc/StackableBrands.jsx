import { BRANDS } from "@/data/brands";
import { useApp, regionClass } from "@/context/AppContext";
import { BrandMark, StackPill } from "./Logo";
import { Check, X, Info } from "lucide-react";

const RULES = [
  { I: Check, c: "#2E936A", t: "When it can be combined", d: "The store pays cashback even when the order is paid with its own gift card. We mark these “Stackable”." },
  { I: X, c: "#A0552B", t: "When it can't", d: "Some stores exclude gift-card-paid orders from cashback. We mark these “One offer at a time” and show the bigger saving." },
  { I: Info, c: "#64748B", t: "What's always required", d: "Start from YuktiCart, finish in the same session, no outside coupons, and keep the order until cashback confirms." },
];

export default function StackableBrands() {
  const { openBuy, region } = useApp();
  const list = BRANDS.filter((b) => b.stackable).slice(0, 9);
  return (
    <section id="stack-save" className="scroll-mt-24 bg-white/60 py-20">
      <div id="region-stackable" data-testid="stackable-brands-section" className={`${regionClass(region, "stackable")} mx-auto max-w-7xl px-5 py-2 sm:px-8`}>
        <p className="overline">Stack & Save</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Stackable Brands</h2>
        <p className="mt-2 max-w-2xl text-base text-[#475569]">Step 1: buy the store's gift card below face value. Step 2: shop from YuktiCart and pay with it. If the store allows it, cashback is still paid on the order.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {RULES.map(({ I, t, d, c }) => (
            <div key={t} data-testid={`stack-rule-${t.split(" ")[1]}`} className="rounded-3xl border border-[#E2DDD6] bg-white p-5">
              <p className="flex items-center gap-2 font-semibold text-[#172536]"><I className="h-4 w-4" style={{ color: c }} />{t}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {list.map((b) => (
            <div key={b.slug} data-testid={`stackable-card-${b.slug}`} className="rounded-3xl border border-[#E2DDD6] bg-white p-6 transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgba(23,37,54,0.25)]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <BrandMark brand={b} />
                  <div>
                    <p className="font-display text-lg font-bold text-[#172536]">{b.name}</p>
                    <p className="text-sm text-[#64748B]">{b.category}</p>
                  </div>
                </div>
                <StackPill stackable testId={`stackable-pill-${b.slug}`} />
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#FAF6F1] p-4">
                  <p className="text-xs text-[#64748B]">Gift card discount</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-[#172536]">{b.gc}%</p>
                </div>
                <div className="rounded-2xl bg-[#E8F5EF] p-4">
                  <p className="text-xs text-[#64748B]">Cashback on top</p>
                  <p data-testid={`stackable-cashback-${b.slug}`} className="mt-1 font-display text-2xl font-extrabold text-[#2E936A]">+ {b.cb}%</p>
                </div>
              </div>
              <button data-testid={`stackable-buy-${b.slug}`} onClick={() => openBuy(b)}
                className="mt-5 w-full rounded-full bg-[#172536] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#22364d]">Buy Gift Card</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

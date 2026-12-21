import { BRANDS } from "@/data/brands";
import { useApp, regionClass } from "@/context/AppContext";
import { BrandMark, StackPill } from "./Logo";
import { Check, X, Info } from "lucide-react";

const RULES = [
  { I: Check, c: "#2E936A", t: "When it can be combined", d: "The store pays cashback even when the order is paid with its own gift card. We mark these “Stackable”." },
  { I: X, c: "#F7B282", t: "When it can't", d: "Some stores exclude gift-card-paid orders from cashback. We mark these “One offer at a time” and show the bigger saving." },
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
        <div className="-mx-5 mt-8 flex snap-x gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
          {RULES.map(({ I, t, d, c }) => (
            <div key={t} data-testid={`stack-rule-${t.split(" ")[1]}`} className="w-[62%] shrink-0 snap-start rounded-3xl border border-[#E2DDD6] bg-white p-4 sm:p-5 md:w-auto">
              <p className="flex items-center gap-2 text-sm font-semibold sm:text-base text-[#172536]"><I className="h-4 w-4" style={{ color: c }} />{t}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#475569] sm:text-sm">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-6 lg:grid-cols-3 [&>*:nth-child(n+7)]:hidden lg:[&>*:nth-child(n+7)]:block">
          {list.map((b) => (
            <div key={b.slug} data-testid={`stackable-card-${b.slug}`} className="rounded-2xl border border-[#E2DDD6] bg-white p-3 transition-shadow sm:rounded-3xl sm:p-6 duration-300 hover:shadow-[0_18px_40px_-18px_rgba(23,37,54,0.25)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <span className="hidden sm:block"><BrandMark brand={b} /></span><span className="sm:hidden"><BrandMark brand={b} size="sm" /></span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[#172536] sm:text-lg">{b.name}</p>
                    <p className="text-[11px] text-[#64748B] sm:text-sm">{b.category}</p>
                  </div>
                </div>
                <StackPill stackable testId={`stackable-pill-${b.slug}`} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-6 sm:gap-3">
                <div className="rounded-xl bg-[#FAF6F1] p-2 sm:rounded-2xl sm:p-4">
                  <p className="text-[10px] text-[#64748B] sm:text-xs">Gift card</p>
                  <p className="mt-1 font-display text-lg sm:text-2xl font-extrabold text-[#172536]">{b.gc}%</p>
                </div>
                <div className="rounded-xl bg-[#E8F5EF] p-2 sm:rounded-2xl sm:p-4">
                  <p className="text-[10px] text-[#64748B] sm:text-xs">Cashback</p>
                  <p data-testid={`stackable-cashback-${b.slug}`} className="mt-1 font-display text-lg font-extrabold text-[#2E936A] sm:text-2xl">+ {b.cb}%</p>
                </div>
              </div>
              <button data-testid={`stackable-buy-${b.slug}`} onClick={() => openBuy(b)}
                className="mt-3 w-full rounded-full bg-[#172536] py-2 text-xs font-semibold sm:mt-5 sm:py-3 sm:text-sm text-white transition-colors hover:bg-[#22364d]">Buy Gift Card</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import { BRANDS } from "@/data/brands";
import { useApp, regionClass } from "@/context/AppContext";
import { BrandMark, StackPill } from "./Logo";

export default function StackableBrands() {
  const { openBuy, region } = useApp();
  const list = BRANDS.filter((b) => b.stackable).slice(0, 9);
  return (
    <section id="stack-save" className="scroll-mt-24 bg-white/60 py-20">
      <div id="region-stackable" data-testid="stackable-brands-section" className={`${regionClass(region, "stackable")} mx-auto max-w-7xl px-5 py-2 sm:px-8`}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E936A]">Stack & Save</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Stackable Brands</h2>
        <p className="mt-2 max-w-2xl text-base text-[#475569]">These stores allow a gift card discount and cashback on the same order. Two savings, one checkout.</p>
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

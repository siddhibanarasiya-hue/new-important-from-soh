import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Sparkles, Check, X } from "lucide-react";
import { BRANDS, SPOTLIGHT_NOTES, brandBySlug, calc, inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";
import { GiftCardArt } from "@/components/yc/GiftCardArt";
import { StackPill } from "@/components/yc/Logo";
import { BrandCard } from "@/components/yc/BrandsShowcase";

const Stat = ({ label, value, cls = "text-[#172536]" }) => (
  <div className="rounded-2xl bg-[#FAF6F1] p-2.5 sm:p-4">
    <p className="text-[10px] text-[#64748B] sm:text-xs">{label}</p>
    <p className={`mt-1 font-display text-lg sm:text-2xl font-extrabold ${cls}`}>{value}</p>
  </div>
);

export default function BrandPage() {
  const { slug } = useParams();
  const { openBuy } = useApp();
  const b = brandBySlug(slug);
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);

  if (!b)
    return (
      <main data-testid="brand-not-found" className="mx-auto min-h-[70vh] max-w-3xl px-5 pt-40 text-center">
        <h1 className="font-display text-4xl font-bold text-[#172536]">Brand not found</h1>
        <Link to="/brands" className="mt-6 inline-block font-semibold text-[#2E936A]">See all brands →</Link>
      </main>
    );

  const similar = BRANDS.filter((x) => x.category === b.category && x.slug !== b.slug).slice(0, 3);
  return (
    <main data-testid="brand-page" className="mx-auto max-w-7xl px-5 pb-24 pt-32 sm:px-8">
      <Link to="/brands" data-testid="brand-page-back" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475569] hover:text-[#172536]"><ArrowLeft className="h-4 w-4" />All brands</Link>
      <div className="mt-6 grid grid-cols-[0.9fr_1.1fr] gap-4 sm:gap-10">
        <GiftCardArt brand={b} className="h-40 rounded-3xl sm:h-80 sm:rounded-[2rem]" />
        <div>
          <div className="flex flex-wrap items-center gap-3"><span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#64748B]">{b.category}</span><StackPill stackable={b.stackable} /></div>
          <h1 data-testid="brand-page-name" className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#172536] sm:mt-4 sm:text-5xl">{b.name}</h1>
          <p className="mt-2 text-xs text-[#475569] sm:mt-3 sm:text-lg">Buy a {b.name} gift card below face value{b.stackable ? " and earn cashback on the same order." : ". Cashback is a separate offer here, so pick the bigger saving."}</p>
          {SPOTLIGHT_NOTES[b.slug] && (
            <p data-testid="brand-page-spotlight" className="mt-4 flex items-center gap-2 rounded-2xl bg-[#F7B282]/30 px-4 py-3 text-sm font-medium text-[#172536]"><Sparkles className="h-4 w-4" />{SPOTLIGHT_NOTES[b.slug]}</p>
          )}
          <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
            <Stat label="Discount" value={`${b.gc}%`} />
            <Stat label="Cashback" value={`+${b.cb}%`} cls="text-[#2E936A]" />
            <Stat label="Stacking" value={b.stackable ? <Check className="h-7 w-7 text-[#2E936A]" /> : <X className="h-7 w-7 text-[#64748B]" />} />
          </div>
          <button data-testid="brand-page-buy-btn" onClick={() => openBuy(b)}
            className="mt-6 rounded-full bg-[#172536] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#22364d]">Buy Gift Card</button>
        </div>
      </div>
      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold text-[#172536] sm:text-3xl">Gift card values</h2>
        <div data-testid="brand-page-values" className="mt-6 overflow-hidden rounded-3xl border border-[#E2DDD6] bg-white">
          <div className="grid grid-cols-5 gap-2 border-b border-[#E2DDD6] px-3 py-3 text-[9px] sm:px-5 sm:text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            <span>Value</span><span>You pay</span><span>Cashback</span><span>Total saved</span><span />
          </div>
          {b.denoms.map((d) => {
            const r = calc(d, b.gc, b.cb, b.stackable);
            return (
              <div key={d} data-testid={`brand-page-denom-${d}`} className="grid grid-cols-5 items-center gap-2 border-b border-[#F1ECE5] px-3 py-3 text-xs sm:px-5 sm:text-sm last:border-0">
                <span className="font-semibold text-[#172536]">{inr(d)}</span>
                <span className="text-[#172536]">{inr(r.pay)}</span>
                <span className="font-semibold text-[#2E936A]">{b.stackable ? `+ ${inr(r.cashback)}` : "—"}</span>
                <span><span className="rounded bg-[#F7B282]/50 px-1.5 font-semibold text-[#172536]">{inr(r.saved)}</span></span>
                <button data-testid={`brand-page-buy-${d}`} onClick={() => openBuy(b, d)} className="justify-self-end rounded-full border border-[#172536] px-3 py-1.5 text-xs font-semibold text-[#172536] hover:bg-[#172536] hover:text-white">Buy</button>
              </div>
            );
          })}
        </div>
      </section>
      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-[#172536] sm:text-3xl">More in {b.category}</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 [&>*:nth-child(3)]:hidden lg:[&>*:nth-child(3)]:flex">{similar.map((x) => <BrandCard key={x.slug} b={x} prefix="similar" />)}</div>
        </section>
      )}
    </main>
  );
}

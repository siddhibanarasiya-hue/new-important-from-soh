import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Gift, Coins, Clock, CalendarCheck, Info, Check, X } from "lucide-react";
import { SPOTLIGHT_NOTES, CATEGORY_RATES, CONFIRMATION_DAYS, trackingTime, inr } from "@/data/brands";
import { useCatalog } from "@/context/CatalogContext";
import { useApp } from "@/context/AppContext";
import { GiftCardArt } from "@/components/yc/GiftCardArt";
import { StackPill } from "@/components/yc/Logo";
import { BrandCard } from "@/components/yc/BrandsShowcase";
import BackButton from "@/components/yc/BackButton";
import StoreCalculator from "@/components/yc/StoreCalculator";
import CashbackDialog from "@/components/yc/CashbackDialog";
import OfferColumns from "@/components/yc/OfferColumns";
import BrandHowTo from "@/components/yc/BrandHowTo";
import { BeforeYouBuy } from "@/components/yc/RedemptionGuide";

const EXAMPLE = 5000;
const an = (name) => (/^[aeiou]/i.test(name) ? "an" : "a");

const Fact = ({ I, label, value, testId }) => (
  <div className="rounded-2xl border border-[#E2DDD6] bg-white p-3 sm:p-4">
    <p className="flex items-center gap-1.5 text-[11px] text-[#64748B] sm:text-xs"><I className="h-3.5 w-3.5 text-[#2E936A]" />{label}</p>
    <p data-testid={testId} className="mt-1 font-display text-base font-bold text-[#172536] sm:text-xl">{value}</p>
  </div>
);

export default function StorePage() {
  const { slug } = useParams();
  const { openBuy, requireAuth } = useApp();
  const { brands: BRANDS, brandBySlug } = useCatalog();
  const b = brandBySlug(slug);
  const rates = CATEGORY_RATES[slug];
  const [cat, setCat] = useState(0);
  const [cbOpen, setCbOpen] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); setCat(0); }, [slug]);

  if (!b)
    return (
      <main data-testid="brand-not-found" className="mx-auto min-h-[70vh] max-w-3xl px-5 pt-32">
        <BackButton fallback="/brands" />
        <h1 className="mt-10 text-center font-display text-4xl font-bold text-[#172536]">Brand not found</h1>
        <p className="mt-4 text-center"><Link to="/brands" className="font-semibold text-[#2E936A]">See all brands →</Link></p>
      </main>
    );

  const cb = rates ? rates[cat][1] : b.cb;
  const upTo = rates ? Math.max(...rates.map((r) => r[1])) : b.cb;
  const gcAmt = Math.round((EXAMPLE * b.gc) / 100);
  const cbAmt = Math.round((EXAMPLE * upTo) / 100);
  const similar = BRANDS.filter((x) => x.category === b.category && x.slug !== b.slug).slice(0, 3);

  return (
    <main data-testid="brand-page" className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      <BackButton fallback="/brands" />

      <div className="mt-6 grid items-center gap-5 sm:grid-cols-[1fr_1.1fr] sm:gap-10">
        <GiftCardArt brand={b} className="rounded-2xl shadow-[0_18px_40px_-22px_rgba(23,37,54,0.35)] sm:rounded-[2rem]" />
        <div>
          <div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#64748B]">{b.category}</span><StackPill stackable={b.stackable} /></div>
          <h1 data-testid="brand-page-name" className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#172536] sm:text-5xl">{b.name}</h1>
          <p className="mt-2 text-xs text-[#475569] sm:text-lg">Save with {an(b.name)} {b.name} gift card{b.stackable ? " and earn cashback on top" : " or earn cashback"}. YuktiCart shows the best way for your order.</p>
          {SPOTLIGHT_NOTES[b.slug] && <p data-testid="brand-page-spotlight" className="mt-3 rounded-2xl bg-[#F7B282]/30 px-4 py-2.5 text-xs font-medium text-[#172536] sm:text-sm">{SPOTLIGHT_NOTES[b.slug]}</p>}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Fact I={Gift} label="Gift card discount" value={`${b.gc}% · ${inr(gcAmt)}`} testId="brand-fact-giftcard" />
        <Fact I={Coins} label="Cashback" value={`up to ${upTo}% · ${inr(cbAmt)}`} testId="brand-fact-cashback" />
        <Fact I={Clock} label="Cashback tracks in" value={trackingTime(b.slug)} testId="brand-fact-tracking" />
        <Fact I={CalendarCheck} label="Cashback confirms in" value={`${CONFIRMATION_DAYS} days`} testId="brand-fact-confirmation" />
      </div>
      <p className="mt-2 text-[11px] text-[#64748B] sm:text-xs">Amounts shown on a {inr(EXAMPLE)} order.</p>

      <OfferColumns b={b} upTo={upTo} gcAmt={gcAmt} cbAmt={cbAmt} example={EXAMPLE} rates={rates} cat={cat} setCat={setCat} openBuy={openBuy} onCashback={() => requireAuth(() => setCbOpen(true))} />

      <p data-testid="brand-cashback-note" className="mt-5 flex gap-2 rounded-2xl bg-[#FBF1E8] p-4 text-xs text-[#172536] sm:text-sm">
        <Info className="h-4 w-4 shrink-0 text-[#A0552B]" />
        {rates ? `${b.name} pays cashback by product category, so rates above are "up to". ` : ""}Actual cashback approval and amount depend on the retailer's reports. As YuktiCart, we strive to maximize your savings.
      </p>

      {b.show_howto && <BrandHowTo b={b} />}

      <BeforeYouBuy className="mt-8" />

      <div className="mt-10">
        <StoreCalculator brand={b} cb={cb} rates={rates} cat={cat} setCat={setCat} />
      </div>

      <div className="mt-8 flex items-center gap-2 text-sm text-[#475569]">
        {b.stackable ? <Check className="h-4 w-4 text-[#2E936A]" /> : <X className="h-4 w-4 text-[#64748B]" />}
        {b.stackable ? `Stacking is allowed at ${b.name}: use the gift card and still earn cashback.` : `Stacking is not allowed at ${b.name}: choose the gift card or the cashback.`}
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-bold text-[#172536] sm:text-3xl">More in {b.category}</h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 [&>*:nth-child(3)]:hidden lg:[&>*:nth-child(3)]:flex">{similar.map((x) => <BrandCard key={x.slug} b={x} prefix="similar" />)}</div>
        </section>
      )}
      <CashbackDialog brand={b} cb={upTo} open={cbOpen} onOpenChange={setCbOpen} />
    </main>
  );
}

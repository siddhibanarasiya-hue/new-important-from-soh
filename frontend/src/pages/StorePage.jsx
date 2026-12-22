import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Gift, Coins, Clock, CalendarCheck, Timer, Info, Check, X } from "lucide-react";
import { SPOTLIGHT_NOTES, CATEGORY_RATES, CONFIRMATION_DAYS, trackingTime, inr } from "@/data/brands";
import { useCatalog } from "@/context/CatalogContext";
import { useApp } from "@/context/AppContext";
import { GiftCardArt } from "@/components/yc/GiftCardArt";
import { StackPill } from "@/components/yc/Logo";
import { BrandCard } from "@/components/yc/BrandsShowcase";
import BackButton from "@/components/yc/BackButton";
import StoreCalculator from "@/components/yc/StoreCalculator";
import CashbackDialog, { CASHBACK_STEPS } from "@/components/yc/CashbackDialog";

const EXAMPLE = 5000;
const an = (name) => (/^[aeiou]/i.test(name) ? "an" : "a");
const GC_STEPS = ["Pick a card value above", "Pay less than its face value", "Find the card in Wallet → My gift card orders", "Pay with it at checkout"];

const giftCardTerms = (b) => [
  `Gift card is delivered digitally and is valid for 12 months from issue.`,
  `Can be used on ${b.name}'s website or app; several cards can be used on one order.`,
  `Cannot be reloaded, refunded or exchanged for cash.`,
  b.stackable ? `${b.name} allows cashback on orders paid with its gift card.` : `${b.name} does not pay cashback on gift-card-paid orders, so pick one offer.`,
];

const retailerTerms = (b) => [
  "Cashback is paid on the final amount after discounts, excluding taxes, shipping and wallet top-ups.",
  "Cancelled, returned or exchanged orders are not eligible.",
  "Orders placed in the app after opening the website may not track. Use the same device and browser.",
  `${b.name} may change rates without notice; the rate at the time of purchase applies.`,
];

const Fact = ({ I, label, value, testId }) => (
  <div className="rounded-2xl border border-[#E2DDD6] bg-white p-3 sm:p-4">
    <p className="flex items-center gap-1.5 text-[11px] text-[#64748B] sm:text-xs"><I className="h-3.5 w-3.5 text-[#2E936A]" />{label}</p>
    <p data-testid={testId} className="mt-1 font-display text-base font-bold text-[#172536] sm:text-xl">{value}</p>
  </div>
);

const Terms = ({ items, testId }) => (
  <ul data-testid={testId} className="space-y-1.5">
    {items.map((t) => <li key={t} className="flex gap-2 text-xs text-[#475569] sm:text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2E936A]" />{t}</li>)}
  </ul>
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

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section data-testid="brand-giftcard-offer" className="flex flex-col rounded-[2rem] border border-[#E2DDD6] bg-white p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-display text-lg font-bold text-[#172536] sm:text-xl"><Gift className="h-5 w-5 text-[#2E936A]" />Save using gift cards</p>
            <span className="font-display text-2xl font-extrabold text-[#172536]">{b.gc}%</span>
          </div>
          <p className="mt-1 text-sm text-[#475569]">Pay less upfront: {inr(gcAmt)} off on a {inr(EXAMPLE)} card.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {b.denoms.map((d) => (
              <button key={d} data-testid={`brand-page-buy-${d}`} onClick={() => openBuy(b, d)}
                className="rounded-full border border-[#E2DDD6] px-3 py-1.5 text-xs font-semibold text-[#172536] hover:border-[#172536]">{inr(d)} · pay {inr(d - Math.round((d * b.gc) / 100))}</button>
            ))}
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#64748B]">How it works</p>
          <ol data-testid="brand-giftcard-steps" className="mt-2 grid grid-cols-2 gap-2">
            {GC_STEPS.map((t, i) => (
              <li key={t} className="flex items-start gap-2 rounded-2xl bg-[#FAF6F1] p-3 text-xs text-[#172536] sm:text-sm">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#172536] text-[11px] font-bold text-[#F7B282]">{i + 1}</span>{t}
              </li>
            ))}
          </ol>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#64748B]">Gift card terms</p>
          <div className="mt-2"><Terms items={giftCardTerms(b)} testId="brand-giftcard-terms" /></div>
          <div className="mt-auto pt-6">
            <button data-testid="brand-page-buy-btn" onClick={() => openBuy(b)}
              className="w-full rounded-full bg-[#172536] py-3.5 text-sm font-semibold text-white hover:bg-[#22364d]">Buy Gift Card</button>
          </div>
        </section>

        <section data-testid="brand-cashback-offer" className="flex flex-col rounded-[2rem] border border-[#E2DDD6] bg-white p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 font-display text-lg font-bold text-[#172536] sm:text-xl"><Coins className="h-5 w-5 text-[#2E936A]" />Cashback</p>
            <span className="font-display text-2xl font-extrabold text-[#2E936A]">up to {upTo}%</span>
          </div>
          <p className="mt-1 text-sm text-[#475569]">Earn up to {inr(cbAmt)} back on a {inr(EXAMPLE)} order.</p>
          {rates && (
            <div data-testid="brand-category-rates" className="mt-4 overflow-hidden rounded-2xl border border-[#E2DDD6]">
              {rates.map(([label, r], i) => (
                <button key={label} data-testid={`brand-rate-${i}`} onClick={() => setCat(i)}
                  className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors ${i === cat ? "bg-[#E8F5EF]" : "hover:bg-[#FAF6F1]"} ${i ? "border-t border-[#F1ECE5]" : ""}`}>
                  <span className="text-[#172536]">{label}</span><span className="font-semibold text-[#2E936A]">up to {r}%</span>
                </button>
              ))}
            </div>
          )}
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#64748B]">How to make sure it tracks</p>
          <ul className="mt-2 space-y-1.5">
            {CASHBACK_STEPS.map(({ t }) => <li key={t} className="flex gap-2 text-xs text-[#475569] sm:text-sm"><Timer className="mt-0.5 h-4 w-4 shrink-0 text-[#F7B282]" />{t}</li>)}
          </ul>
          <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#64748B]">Retailer terms</p>
          <div className="mt-2"><Terms items={retailerTerms(b)} testId="brand-retailer-terms" /></div>
          <button data-testid="brand-get-cashback-btn" onClick={() => requireAuth(() => setCbOpen(true))}
            className="mt-6 rounded-full bg-[#2E936A] py-3.5 text-sm font-semibold text-white hover:bg-[#277e5b]">Get cashback now</button>
        </section>
      </div>

      <p data-testid="brand-cashback-note" className="mt-5 flex gap-2 rounded-2xl bg-[#FBF1E8] p-4 text-xs text-[#172536] sm:text-sm">
        <Info className="h-4 w-4 shrink-0 text-[#A0552B]" />
        {rates ? `${b.name} pays cashback by product category, so rates above are "up to". ` : ""}Actual cashback approval and amount depend on the retailer's reports. As YuktiCart, we strive to maximize your savings.
      </p>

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

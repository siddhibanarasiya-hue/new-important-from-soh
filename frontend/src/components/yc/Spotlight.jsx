import { Sparkles, CreditCard } from "lucide-react";
import { BRANDS, calc, inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";
import { LogoIcon, StackPill } from "./Logo";
import { GiftCardArt } from "./GiftCardArt";

const TOP = [...BRANDS].filter((b) => b.stackable)
  .map((b) => ({ b, r: calc(2000, b.gc, b.cb, true) }))
  .sort((x, y) => y.r.saved - x.r.saved).slice(0, 1);

const Soon = () => <span className="rounded-full bg-[#F7B282]/40 px-2.5 py-1 text-xs font-semibold text-[#172536]">Coming soon</span>;

const PartnerCard = ({ testId, left, right, title, text, art }) => (
  <div data-testid={testId} className="flex h-full flex-col rounded-[2rem] border border-[#E2DDD6] bg-white p-7">
    <div className="flex items-center justify-between">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E936A]">Partner spotlight</p>
      <Soon />
    </div>
    <div className="mt-6 flex h-48 items-center justify-center gap-5 rounded-3xl bg-[#FAF6F1]">
      {art}
    </div>
    <p className="mt-6 font-display text-2xl font-bold text-[#172536]">{left} <span className="text-[#64748B]">×</span> {right}</p>
    <p className="mt-1 text-sm font-medium text-[#172536]">{title}</p>
    <p className="mt-2 text-sm leading-relaxed text-[#475569]">{text}</p>
  </div>
);

const DealCard = ({ b, r }) => {
  const { openBuy } = useApp();
  return (
    <div data-testid={`spotlight-deal-${b.slug}`} className="flex h-full flex-col rounded-[2rem] border border-[#E2DDD6] bg-white p-7">
      <div className="flex items-center justify-between"><p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E936A]">Top deal</p><StackPill stackable /></div>
      <GiftCardArt brand={b} className="mt-6 h-48 rounded-3xl" />
      <p className="mt-6 font-display text-2xl font-bold text-[#172536]">{b.name}</p>
      <p className="mt-1 text-sm text-[#475569]">{b.gc}% off gift card <span className="font-semibold text-[#2E936A]">+ {b.cb}% cashback</span></p>
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="rounded-full bg-[#F7B282] px-3 py-1 text-xs font-bold text-[#172536]">Save {inr(r.saved)} on ₹2,000</span>
        <button data-testid={`spotlight-buy-${b.slug}`} onClick={() => openBuy(b, 2000)}
          className="rounded-full bg-[#172536] px-4 py-2 text-sm font-semibold text-white hover:bg-[#22364d]">Buy Gift Card</button>
      </div>
    </div>
  );
};

export default function Spotlight() {
  return (
    <section id="spotlight" data-testid="brand-spotlight-section" className="scroll-mt-24 py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="overline">Brand Spotlight</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Top deals right now</h2>
        <p className="mt-3 max-w-2xl text-base text-[#475569]">Partner offers and the biggest stacked savings, in one place.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <PartnerCard testId="spotlight-emergent-yukticart" left="Emergent" right="YuktiCart" title="Launch partnership"
            text="A special offer for early YuktiCart shoppers. Details arrive with live gift card issuance."
            art={<><span className="grid h-16 w-16 place-items-center rounded-full bg-white text-[#172536] ring-1 ring-[#E2DDD6]"><Sparkles className="h-7 w-7" /></span><span className="text-xl text-[#64748B]">×</span><LogoIcon size={64} /></>} />
          <PartnerCard testId="spotlight-sbi-emergent" left="SBI Cashback Card" right="Emergent" title="Card offer"
            text="Extra savings when you pay with an SBI Cashback Card. Offer terms will be shared at launch."
            art={<div className="flex h-28 w-44 flex-col justify-between rounded-2xl bg-[#EEF6F1] p-3 ring-1 ring-[#BFE0CF]"><CreditCard className="h-5 w-5 text-[#2E936A]" /><span className="text-xs font-semibold text-[#172536]">SBI Cashback</span></div>} />
          {TOP.map(({ b, r }) => <DealCard key={b.slug} b={b} r={r} />)}
        </div>
      </div>
    </section>
  );
}

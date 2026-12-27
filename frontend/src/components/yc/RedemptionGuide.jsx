import { Link } from "react-router-dom";
import { Store, CreditCard, Mail, Globe, KeyRound, PartyPopper, Info, ShieldAlert } from "lucide-react";
import { LINKS } from "@/data/policies";

const STEPS = [
  { I: Store, t: "Choose Your Gift Card", d: "Browse available brands and select the gift card you wish to purchase." },
  { I: CreditCard, t: "Complete Your Payment", d: "Make the payment through the available payment methods." },
  { I: Mail, t: "Receive Your Gift Card", d: "Your gift card code and PIN (where applicable) will be delivered through the designated delivery channel, such as your account or registered email." },
  { I: Globe, t: "Visit the Brand's Official Website or App", d: "Open the respective brand's platform and add your products to the cart." },
  { I: KeyRound, t: "Apply Your Gift Card", d: "Enter the gift card code and PIN in the designated gift card, voucher or payment section." },
  { I: PartyPopper, t: "Enjoy Your Savings!", d: "Complete your purchase using the gift card balance, subject to the brand's terms." },
];

export const RedemptionNote = () => (
  <p data-testid="redemption-note" className="flex gap-3 rounded-xl border-l-4 border-[#D4AF37] bg-[#14213D] p-4 text-sm font-semibold text-white sm:text-base">
    <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#E8C96A]" />Gift card redemption takes place on the respective brand's platform, not directly on YuktiCart.
  </p>
);

export const RedemptionSteps = () => (
  <ol data-testid="redemption-steps" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {STEPS.map(({ I, t, d }, i) => (
      <li key={t} data-testid={`redemption-step-${i + 1}`} className="group relative rounded-2xl border border-[#E2DDD6] bg-white p-5 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-[#D4AF37] hover:shadow-[0_16px_32px_-20px_rgba(20,33,61,0.45)]">
        <div className="flex items-center justify-between">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#14213D] text-[#F7B282] transition-colors group-hover:text-[#E8C96A]"><I className="h-5 w-5" /></span>
          <span className="font-display text-3xl font-bold text-[#E2DDD6]">0{i + 1}</span>
        </div>
        <h3 className="mt-4 font-display text-base font-bold text-[#172536] sm:text-lg">{t}</h3>
        <p className="font-sub mt-1.5 text-[15px] leading-relaxed text-[#475569]">{d}</p>
      </li>
    ))}
  </ol>
);

const NOTICE = [
  "Gift cards are digital products.",
  "Check the validity period before purchasing.",
  "Gift card redemption happens on the respective brand's platform.",
  "Gift cards are generally non-refundable and non-reversible once successfully issued.",
  "Brand-specific terms and restrictions apply.",
  "Never share your gift card code or PIN with anyone.",
  "YuktiCart does not control the issuing brand's redemption systems.",
];

export const BeforeYouBuy = ({ className = "" }) => (
  <section data-testid="before-you-buy" aria-labelledby="before-you-buy-title" className={`rounded-2xl border border-[#E2DDD6] bg-white p-5 sm:p-7 ${className}`}>
    <h2 id="before-you-buy-title" className="flex items-center gap-2 font-display text-xl font-bold text-[#172536] sm:text-2xl"><ShieldAlert className="h-5 w-5 text-[#D4AF37]" />Before You Buy, Know This.</h2>
    <ul className="mt-4 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
      {NOTICE.map((t) => <li key={t} className="font-sub flex gap-3 text-[15px] leading-relaxed text-[#334155]"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4AF37]" />{t}</li>)}
    </ul>
    <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
      <Link to={LINKS.guide} data-testid="before-you-buy-guide-link" className="text-[#172536] underline-offset-4 hover:underline">Gift Card Redemption Guide →</Link>
      <Link to={LINKS.giftTerms} data-testid="before-you-buy-terms-link" className="text-[#172536] underline-offset-4 hover:underline">Gift Card Terms & Conditions →</Link>
    </div>
  </section>
);

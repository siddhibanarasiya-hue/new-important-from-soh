import { useState } from "react";
import { Link } from "react-router-dom";
import { Gift, Coins, CalendarClock, MapPin, Globe, Ban, ListChecks, Percent, Timer, MonitorSmartphone, PackageX, BadgeCheck, ChevronDown, Check } from "lucide-react";
import { CONFIRMATION_DAYS, trackingTime, inr } from "@/data/brands";
import { CASHBACK_STEPS } from "./CashbackDialog";

const TBC = "To be confirmed";
const GC_STEPS = ["Choose your preferred gift card.", "Pay less than its face value.", "Find your card in Wallet → My Gift Card Orders.", "Redeem it on the brand's official website or app."];
const CB_STEPS = ["Empty your shopping cart.", "Visit the brand through YuktiCart.", "Complete your purchase within the tracking window.", "Track your eligible cashback in your Wallet."];

const gcInfo = (b) => [
  { I: CalendarClock, k: "Validity & Expiry", v: `Validity: ${b.validity || TBC} · Expires: ${b.expiry_date || TBC}`, hot: true, id: "validity" },
  { I: MapPin, k: "Applicable Region", v: b.region || TBC, id: "region" },
  { I: Globe, k: "Redemption", v: b.redemption_instructions || `On ${b.name}'s official website or app, in its gift card, voucher or payment section.`, id: "redemption" },
  { I: Ban, k: "Refund & Cancellation", v: b.refund_status || "Generally non-refundable and non-reversible once issued, subject to applicable law and issuer policy.", hot: true, id: "refund" },
  { I: ListChecks, k: "Usage Restrictions", v: b.usage_restrictions || TBC, id: "usage" },
];

const cbInfo = (b, upTo) => [
  { I: Percent, k: "Eligible Cashback", v: `Up to ${upTo}% on qualifying purchases, on the final amount after discounts (excluding taxes, shipping and wallet top-ups).`, hot: true, id: "eligible" },
  { I: Timer, k: "Tracking Window", v: `Complete your purchase within 30 minutes of visiting ${b.name} through YuktiCart. Tracks in about ${trackingTime(b.slug)}.`, id: "window" },
  { I: MonitorSmartphone, k: "Tracking Requirements", v: "Use the same device and browser. App orders placed after opening the website may not track.", id: "requirements" },
  { I: PackageX, k: "Ineligible Orders", v: "Cancelled, returned, exchanged or otherwise excluded orders are not eligible.", hot: true, id: "ineligible" },
  { I: BadgeCheck, k: "Approval & Credit", v: `Subject to ${b.name}'s verification. Shows as Pending in your Wallet and confirms in about ${CONFIRMATION_DAYS} days.`, id: "approval" },
];

export const giftCardTerms = (b) => [
  "Gift card is delivered digitally. Check its validity and region before buying. Gift cards may become unusable after expiry.",
  `Redeemed on ${b.name}'s own website or app, not on YuktiCart.`,
  `Cannot be exchanged for cash; generally non-refundable once issued, subject to law and ${b.name}'s policy.`,
  b.stackable ? `${b.name} allows cashback on orders paid with its gift card.` : `${b.name} does not pay cashback on gift-card-paid orders, so pick one offer.`,
];

export const retailerTerms = (b) => [
  "Cashback is paid on the final amount after discounts, excluding taxes, shipping and wallet top-ups.",
  "Cancelled, returned or exchanged orders are not eligible.",
  "Orders placed in the app after opening the website may not track. Use the same device and browser.",
  `${b.name} may change rates without notice; the rate at the time of purchase applies.`,
  ...CASHBACK_STEPS.slice(3).map((s) => `${s.t}: ${s.d}`),
];

const Label = ({ children }) => <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">{children}</p>;

const Steps = ({ steps, testId }) => (
  <div>
    <Label>How it works</Label>
    <ol data-testid={testId} className="mt-2.5 grid grid-cols-2 gap-2">
      {steps.map((t, i) => (
        <li key={t} className="flex min-h-[64px] items-start gap-2.5 rounded-xl bg-[#FAF6F1] p-3 text-xs leading-snug text-[#172536] sm:text-sm">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[#172536]/20 bg-white text-[11px] font-bold text-[#172536]">{i + 1}</span>{t}
        </li>
      ))}
    </ol>
  </div>
);

const Info = ({ rows, terms, policy, testId }) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <Label>Eligibility &amp; Important Information</Label>
      <dl data-testid={testId} className="mt-2.5 divide-y divide-[#F1ECE5] rounded-xl border border-[#E2DDD6]">
        {rows.map(({ I, k, v, hot, id }) => (
          <div key={id} className="flex min-h-[88px] gap-3 px-3.5 py-3">
            <I className="mt-0.5 h-4 w-4 shrink-0 text-[#2E936A]" strokeWidth={1.75} />
            <div className="min-w-0">
              <dt className="text-sm font-bold text-[#172536]">{k}</dt>
              <dd data-testid={`${testId}-${id}`} className={`mt-0.5 text-xs leading-relaxed sm:text-[13px] ${hot ? "font-medium text-[#172536]" : "text-[#475569]"}`}>
                {v.split(TBC).map((part, i, arr) => <span key={i}>{part}{i < arr.length - 1 && <i className="not-italic rounded bg-[#FAF6F1] px-1 font-semibold text-[#7A600C]">{TBC}</i>}</span>)}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <button data-testid={`${testId}-terms-toggle`} onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#172536] underline-offset-4 hover:underline sm:text-sm">
        Read Full Terms &amp; Conditions<ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div data-testid={`${testId}-terms`} className="mt-2 rounded-xl bg-[#FAF6F1] p-3.5">
          <ul className="space-y-1.5">{terms.map((t) => <li key={t} className="flex gap-2 text-xs text-[#475569] sm:text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2E936A]" />{t}</li>)}</ul>
          <Link to={policy[1]} className="mt-2.5 inline-block text-xs font-semibold text-[#172536] underline-offset-4 hover:underline">{policy[0]} →</Link>
        </div>
      )}
    </div>
  );
};

const Column = ({ testId, I, title, pct, pctCls, desc, picker, steps, stepsId, info, cta }) => (
  <section data-testid={testId} className="flex flex-col gap-5 rounded-[2rem] border border-[#E2DDD6] bg-white p-5 sm:p-7 lg:row-span-6 lg:grid lg:grid-rows-subgrid lg:gap-5">
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172536] sm:text-xl"><I className="h-5 w-5 text-[#2E936A]" />{title}</h2>
      <span className={`font-display text-2xl font-extrabold ${pctCls}`}>{pct}</span>
    </div>
    <p className="-mt-3 text-sm text-[#475569] lg:mt-0">{desc}</p>
    <div className="h-full">{picker}</div>
    <Steps steps={steps} testId={stepsId} />
    {info}
    <div className="mt-auto w-full lg:mt-0">{cta}</div>
  </section>
);

const btn = "flex h-12 w-full items-center justify-center rounded-full text-sm font-semibold text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5";

export default function OfferColumns({ b, upTo, gcAmt, cbAmt, example, rates, cat, setCat, openBuy, onCashback }) {
  return (
    <div data-testid="brand-offer-columns" className="mt-8 grid gap-5 lg:grid-cols-2 lg:grid-rows-[repeat(6,auto)]">
      <Column testId="brand-giftcard-offer" I={Gift} title="Save using gift cards" pct={`${b.gc}%`} pctCls="text-[#172536]"
        desc={`Pay less upfront: ${inr(gcAmt)} off on a ${inr(example)} card.`}
        picker={
          <div className="h-full rounded-2xl border border-[#E2DDD6] p-4">
            <p className="text-xs font-semibold text-[#64748B]">Choose a card value</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {b.denoms.map((d) => (
                <button key={d} data-testid={`brand-page-buy-${d}`} onClick={() => openBuy(b, d)}
                  className="rounded-full border border-[#E2DDD6] bg-white px-3 py-1.5 text-xs font-semibold text-[#172536] transition-colors hover:border-[#172536]">{inr(d)} · pay {inr(d - Math.round((d * b.gc) / 100))}</button>
              ))}
            </div>
          </div>
        }
        steps={GC_STEPS} stepsId="brand-giftcard-steps"
        info={<Info rows={gcInfo(b)} terms={giftCardTerms(b)} policy={["Gift Card Terms & Conditions", "/policies/gift-card-terms"]} testId="brand-giftcard-info" />}
        cta={<button data-testid="brand-page-buy-btn" onClick={() => openBuy(b)} className={`${btn} bg-[#172536] hover:bg-[#22364d]`}>Buy Gift Card</button>} />
      <Column testId="brand-cashback-offer" I={Coins} title="Cashback" pct={`up to ${upTo}%`} pctCls="text-[#2E936A]"
        desc={`Earn up to ${inr(cbAmt)} back on a ${inr(example)} order.`}
        picker={rates ? (
          <div data-testid="brand-category-rates" className="overflow-hidden rounded-2xl border border-[#E2DDD6]">
            {rates.map(([label, r], i) => (
              <button key={label} data-testid={`brand-rate-${i}`} onClick={() => setCat(i)}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors ${i === cat ? "bg-[#E8F5EF]" : "hover:bg-[#FAF6F1]"} ${i ? "border-t border-[#F1ECE5]" : ""}`}>
                <span className="text-[#172536]">{label}</span><span className="font-semibold text-[#2E936A]">up to {r}%</span>
              </button>
            ))}
          </div>
        ) : (
          <div data-testid="brand-cashback-flat" className="h-full rounded-2xl border border-[#E2DDD6] p-4">
            <p className="text-xs font-semibold text-[#64748B]">Cashback rate</p>
            <p className="mt-2.5 inline-flex rounded-full border border-[#2E936A]/30 bg-[#E8F5EF] px-3 py-1.5 text-xs font-semibold text-[#1F6F4F]">Up to {upTo}% on qualifying purchases</p>
          </div>
        )}
        steps={CB_STEPS} stepsId="brand-cashback-steps"
        info={<Info rows={cbInfo(b, upTo)} terms={retailerTerms(b)} policy={["Cashback Terms & Conditions", "/policies/cashback-terms"]} testId="brand-cashback-info" />}
        cta={<button data-testid="brand-get-cashback-btn" onClick={onCashback} className={`${btn} bg-[#2E936A] hover:bg-[#277e5b]`}>Get Cashback Now</button>} />
    </div>
  );
}

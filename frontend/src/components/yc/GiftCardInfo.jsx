import { AlertTriangle } from "lucide-react";
import { inr } from "@/data/brands";

export const TBC = "Validity information to be confirmed";

export const giftCardInfo = (b) => [
  ["Brand name", b.name, "brand"],
  ["Validity period", b.validity || TBC, "validity"],
  ["Expiry date", b.expiry_date || TBC, "expiry"],
  ["Applicable region", b.region || "To be confirmed", "region"],
  ["Redemption instructions", b.redemption_instructions || `Redeem on ${b.name}'s official website or app, in its gift card, voucher or payment section.`, "redemption"],
  ["Refund / cancellation", b.refund_status || "Generally non-refundable and non-reversible once issued, subject to applicable law and the issuer's policy.", "refund"],
];

export const ValidityWarning = () => (
  <p data-testid="giftcard-validity-warning" role="note" className="flex gap-2.5 rounded-xl border border-[#E8C96A] bg-[#FBF6E4] p-3.5 text-xs leading-relaxed text-[#172536] sm:text-sm">
    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7B12]" />
    <span><b>IMPORTANT:</b> Please check the validity, applicable region, and redemption conditions before purchasing. Gift cards may become unusable after expiry.</span>
  </p>
);

export const GiftCardInfo = ({ brand, face, pay, testId = "giftcard-info" }) => (
  <dl data-testid={testId} className="divide-y divide-[#F1ECE5] rounded-xl border border-[#E2DDD6] bg-white px-4 text-sm">
    {face != null && <Row k="Gift card value" v={inr(face)} id={`${testId}-value`} />}
    {pay != null && <Row k="Selling price" v={inr(pay)} id={`${testId}-price`} />}
    {giftCardInfo(brand).map(([k, v, id]) => <Row key={id} k={k} v={v} id={`${testId}-${id}`} muted={v === TBC || v === "To be confirmed"} />)}
  </dl>
);

const Row = ({ k, v, id, muted }) => (
  <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5">
    <dt className="text-[#64748B]">{k}</dt>
    <dd data-testid={id} className={muted ? "italic text-[#9A7B12]" : "font-medium text-[#172536]"}>{v}</dd>
  </div>
);

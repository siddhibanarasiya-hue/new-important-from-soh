import { Link } from "react-router-dom";
import { LINKS } from "@/data/policies";

const L = ({ to, children, id }) => (
  <Link to={to} target="_blank" rel="noopener" data-testid={id} onClick={(e) => e.stopPropagation()} className="font-semibold text-[#172536] underline underline-offset-2 hover:text-[#2E936A]">{children}</Link>
);

export const ConsentBox = ({ checked, onChange, error, id, testId, children }) => (
  <div>
    <label htmlFor={id} className={`flex cursor-pointer gap-3 rounded-xl border p-3.5 text-xs leading-relaxed text-[#334155] transition-colors sm:text-sm ${error ? "border-red-400 bg-red-50" : checked ? "border-[#2E936A] bg-[#E8F5EF]" : "border-[#E2DDD6] bg-white hover:border-[#172536]"}`}>
      <input id={id} data-testid={testId} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#14213D] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D]" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
      <span>{children}</span>
    </label>
    {error && <p id={`${id}-error`} data-testid={`${testId}-error`} role="alert" className="mt-1.5 text-xs text-red-600">{error}</p>}
  </div>
);

export const SignupConsentText = () => (
  <>I have read and agree to YuktiCart's <L to={LINKS.terms} id="consent-terms-link">Terms &amp; Conditions</L>, <L to={LINKS.privacy} id="consent-privacy-link">Privacy Policy</L>, <L to={LINKS.guide} id="consent-redemption-link">Gift Card Redemption Policy</L>, and <L to={LINKS.cashback} id="consent-cashback-link">Cashback Policy</L>.</>
);

export const GiftCardAckText = () => (
  <>I understand that this is a digital gift card. I have checked its validity, applicable brand restrictions, and redemption instructions. I understand that successfully issued gift cards are generally non-refundable and non-reversible, subject to applicable law and the issuer's policies. <L to={LINKS.giftTerms} id="ack-giftcard-terms-link">Gift Card Terms &amp; Conditions</L></>
);

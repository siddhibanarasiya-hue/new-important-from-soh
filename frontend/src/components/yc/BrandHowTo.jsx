import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, IndianRupee, Mail, Copy, Store, ShoppingBag, Coins } from "lucide-react";
import { inr } from "@/data/brands";
import { CashbackBurst, Collapse } from "./CashbackBurst";

const TBC = "to be confirmed";

const buildSteps = (b) => {
  const order = Number(b.example_order_value) || 0;
  const cashback = Math.round((order * b.cb) / 100);
  const steps = [
    { I: IndianRupee, t: "Choose your amount", d: "Pick a value close to your order total." },
    { I: Mail, t: "Pay and get your code", d: "Your code and PIN arrive by email and in My Gift Cards." },
    { I: Copy, t: "Copy the code", d: "Tap to copy it, and keep your PIN handy." },
    { I: Store, t: `Add it to ${b.name}`, d: b.redemption_steps || `Redemption steps for ${b.name} are ${TBC}.` },
    { I: ShoppingBag, t: "Order and pay", d: "Choose your gift balance at checkout. Pay any difference another way." },
  ];
  if (b.stackable && b.cb > 0)
    steps.push({
      I: Coins, t: "Get your cashback", cashback, order,
      d: `Earn ${b.cb}% back${b.tracking_time ? `, tracked in about ${b.tracking_time}` : ""}${b.confirmation_days ? ` and confirmed in about ${b.confirmation_days} days` : ""}.`,
    });
  return steps;
};

const Step = ({ s, i, open, onToggle, accent }) => (
  <li className={`rounded-xl border bg-white transition-colors duration-200 ${open ? "border-[#172536]/25" : "border-[#E2DDD6] hover:border-[#172536]/25"}`}>
    <button data-testid={`howto-step-${i + 1}`} onClick={onToggle} aria-expanded={open}
      className="flex w-full items-center gap-3 px-3.5 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14213D]">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold text-white" style={{ background: open ? accent : "#14213D" }}>{i + 1}</span>
      <span className="flex-1 font-display text-sm font-bold text-[#172536] sm:text-base">{s.t}</span>
      <s.I className="h-4 w-4 shrink-0 text-[#2E936A]" strokeWidth={1.75} />
      <ChevronDown className={`h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
    </button>
    <Collapse open={open}>
      <div data-testid={`howto-step-${i + 1}-body`} className="px-3.5 pb-3.5 pl-[3.25rem]">
        <p className="font-sub text-sm leading-relaxed text-[#475569]">{s.d}</p>
        {s.cashback != null && <CashbackBurst amount={s.cashback} accent={accent} note={`On a ${inr(s.order)} order`} />}
      </div>
    </Collapse>
  </li>
);

export default function BrandHowTo({ b }) {
  const [open, setOpen] = useState(-1);
  const [terms, setTerms] = useState(false);
  const steps = buildSteps(b);
  const accent = b.color || "#14213D";
  return (
    <section data-testid="brand-howto" className="mt-8 rounded-[2rem] border border-[#E2DDD6] bg-[#FAF6F1] p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <span className="h-8 w-1.5 rounded-full" style={{ background: accent }} />
        <h2 data-testid="brand-howto-title" className="font-display text-xl font-bold text-[#172536] sm:text-2xl">How to use your {b.name} gift card</h2>
      </div>
      <ol className="mt-5 space-y-2">
        {steps.map((s, i) => <Step key={s.t} s={s} i={i} accent={accent} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />)}
      </ol>
      <p data-testid="brand-howto-summary" className="mt-4 text-xs leading-relaxed text-[#475569] sm:text-sm">
        <b className="text-[#172536]">Valid:</b> {b.validity || TBC} · <b className="text-[#172536]">Partial use:</b> {b.partial_use || TBC} · <b className="text-[#172536]">Works on:</b> {b.region || TBC} ·{" "}
        <button data-testid="brand-howto-terms-toggle" onClick={() => setTerms((t) => !t)} aria-expanded={terms} className="font-semibold text-[#172536] underline underline-offset-2">Terms and exclusions</button>
      </p>
      <Collapse open={terms}>
        <div data-testid="brand-howto-terms" className="mt-3 space-y-1.5 rounded-xl bg-white p-3.5 text-xs text-[#475569] sm:text-sm">
          <p><b className="text-[#172536]">Exclusions:</b> {b.usage_restrictions || TBC}</p>
          <p><b className="text-[#172536]">Refunds:</b> {b.refund_status || TBC}</p>
          <Link to="/policies/gift-card-terms" className="inline-block font-semibold text-[#172536] underline-offset-4 hover:underline">Gift Card Terms &amp; Conditions →</Link>
        </div>
      </Collapse>
    </section>
  );
}

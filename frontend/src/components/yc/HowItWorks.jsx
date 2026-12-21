import { Gift, BadgeIndianRupee, Coins, Wallet } from "lucide-react";

const STEPS = [
  { n: "01", t: "Pick a Gift Card", d: "Choose your store and the value that matches your cart.", I: Gift },
  { n: "02", t: "Pay Less Upfront", d: "The gift card costs less than its face value, so you save before checkout.", I: BadgeIndianRupee },
  { n: "03", t: "Earn Cashback on Top", d: "On stackable brands, store cashback is tracked on the same order.", I: Coins },
  { n: "04", t: "Track Savings in Wallet", d: "See pending and confirmed cashback, and add an Order ID if one goes missing.", I: Wallet },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" data-testid="how-it-works-section" className="scroll-mt-24 bg-white/60 py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E936A]">How it works</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Four simple steps</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ n, t, d, I }) => (
            <li key={n} data-testid={`how-step-${n}`} className="rounded-3xl border border-[#E2DDD6] bg-white p-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-4xl font-extrabold text-[#F7B282]">{n}</span>
                <I className="h-6 w-6 text-[#172536]" />
              </div>
              <h3 className="mt-6 font-display text-lg font-bold text-[#172536]">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

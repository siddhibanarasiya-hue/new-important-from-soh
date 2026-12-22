import { useCatalog } from "@/context/CatalogContext";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Gift, ShoppingBag, Clock, Wallet } from "lucide-react";

const STEPS = [
  { I: Search, t: "Find your store", d: "Search a brand or product. YuktiCart shows its gift card discount, its cashback rate and whether the two can be combined." },
  { I: Gift, t: "Buy the gift card for less", d: "Pay less than face value for the store's gift card. The saving is yours before you even start shopping." },
  { I: ShoppingBag, t: "Shop via YuktiCart", d: "Head to the store from YuktiCart and pay with your gift card, so the order is tracked for cashback." },
  { I: Clock, t: "Cashback is tracked", d: "Cashback shows as Pending in your Wallet and turns Confirmed once the store's return window closes." },
  { I: Wallet, t: "Withdraw your money", d: "Move confirmed cashback to your bank or UPI. Missing one? Add the Order ID in your Wallet." },
];

const ROWS = [
  ["Store · Flipkart", "₹5,000 order", ""],
  ["Gift card (5% off)", "− ₹250", "text-[#2E936A]"],
  ["Order tracked via YuktiCart", "✓", "text-[#2E936A]"],
  ["Cashback 3% · pending → confirmed", "− ₹143", "text-[#2E936A]"],
  ["Withdrawn to UPI", "₹143", "text-[#172536]"],
];

const POS = [[50, 8], [89.94, 37.02], [74.69, 83.98], [25.31, 83.98], [10.06, 37.02]];
const TILT = 46;

export default function HowYuktiCartWorks() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 3200);
    return () => clearInterval(t);
  }, [paused]);

  const S = STEPS[step];
  const sec = useCatalog().section("how-it-works", { overline: "How YuktiCart works", title: "Save Before You Shop. Earn After You Shop.", subtitle: "One loop, five steps. Hover the orbit, tap a step, or let it play. The receipt on the right builds up as you go." });
  return (
    <section id="how-it-works" data-testid="how-it-works-section" className="scroll-mt-24 overflow-hidden py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="overline">{sec.overline}</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">{sec.title}</h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">{sec.subtitle}</p>
        </div>
        <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <div data-testid="how-it-works-circle" className="relative mx-auto aspect-square w-full max-w-[440px]" style={{ perspective: 1100 }}
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className="absolute inset-0" style={{ transformStyle: "preserve-3d", transform: `rotateX(${TILT}deg)` }}>
              <div className="absolute inset-[6%] rounded-full border-[10px] border-[#FBF1E8] bg-gradient-to-br from-[#FBF1E8] to-white shadow-[0_40px_80px_rgba(23,37,54,0.15)]" />
              <svg viewBox="0 0 100 100" className="absolute inset-[6%] h-[88%] w-[88%] -rotate-90">
                <circle cx="50" cy="50" r="47" fill="none" stroke="#F7B282" strokeWidth="3" strokeLinecap="round" pathLength="1"
                  strokeDasharray="1 1" style={{ strokeDashoffset: 1 - (step + 1) / STEPS.length, transition: "stroke-dashoffset .7s ease" }} />
              </svg>
              <div className="yc-orbit absolute inset-[6%]">
                <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F7B282] shadow-[0_0_16px_4px_rgba(247,178,130,0.8)]" />
              </div>
              {STEPS.map(({ I, t }, i) => {
                const on = i === step;
                return (
                  <div key={t} className="absolute" style={{ left: `${POS[i][0]}%`, top: `${POS[i][1]}%`, transformStyle: "preserve-3d" }}>
                    <button data-testid={`how-step-${i + 1}`} aria-label={`Step ${i + 1}: ${t}`} onClick={() => setStep(i)} onMouseEnter={() => setStep(i)}
                      className={`grid h-14 w-14 place-items-center rounded-2xl border-2 shadow-lg transition-[transform,background-color,border-color,color] duration-300 ${
                        on ? "border-[#172536] bg-[#172536] text-[#F7B282]" : "border-[#E2DDD6] bg-white text-[#94A3B8]"}`}
                      style={{ transformOrigin: "50% 100%", transform: `translate(-50%, -100%) translateZ(${on ? 46 : 14}px) scale(${on ? 1.15 : 1}) rotateX(-${TILT}deg)` }}>
                      <I className="h-6 w-6" />
                    </button>
                  </div>
                );
              })}
              <div className="absolute left-1/2 top-1/2" style={{ transformStyle: "preserve-3d" }}>
                <div data-testid="how-step-coin" className="grid h-28 w-28 place-items-center rounded-full border-4 border-[#F7B282] bg-white text-center shadow-[0_10px_24px_rgba(23,37,54,0.12)]"
                  style={{ transformOrigin: "50% 50%", transform: `translate(-50%, calc(-50% + 30px)) translateZ(30px) rotateX(-${TILT}deg)` }}>
                  <div>
                    <p className="text-[11px] font-semibold text-[#2E936A]">Step {step + 1}/5</p>
                    <S.I className="mx-auto mt-1 h-7 w-7 text-[#172536]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ perspective: 1000 }}>
            <AnimatePresence mode="wait">
              <motion.div key={step} data-testid="how-step-detail" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
                <p className="text-sm font-bold text-[#2E936A]">0{step + 1}</p>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#172536]">{S.t}</h3>
                <p className="font-sub mt-3 text-lg leading-relaxed text-[#475569]">{S.d}</p>
              </motion.div>
            </AnimatePresence>
            <div data-testid="how-receipt" className="mt-6 rounded-3xl border border-[#E2DDD6] bg-white p-5 shadow-[0_18px_50px_rgba(23,37,54,0.10)]">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#64748B]">Example receipt · sample rates</p>
                <span className="rounded-full bg-[#E8F5EF] px-2 py-0.5 text-[11px] font-semibold text-[#2E936A]">{step + 1}/5</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm">
                {ROWS.map(([k, v, c], i) => (
                  <motion.li key={k} className="flex items-center justify-between rounded-lg px-2 py-1" style={{ transformOrigin: "50% 0%" }}
                    animate={{ opacity: i <= step ? 1 : 0.25, rotateX: i <= step ? 0 : -70, backgroundColor: i === step ? "rgba(247,178,130,0.18)" : "rgba(247,178,130,0)" }}
                    transition={{ duration: 0.45 }}>
                    <span className="text-[#475569]">{k}</span><span className={`font-semibold tabular-nums ${c}`}>{v}</span>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t border-dashed border-[#E2DDD6] pt-3">
                <span className="text-sm font-medium text-[#172536]">Total saved</span>
                <span data-testid="how-receipt-total" className="font-display text-xl font-bold text-[#172536]">{step >= 3 ? "₹393" : step >= 1 ? "₹250" : "₹0"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

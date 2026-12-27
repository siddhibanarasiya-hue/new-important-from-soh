import { useCatalog } from "@/context/CatalogContext";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Gift, Coins, Layers, Wallet } from "lucide-react";

const STEPS = [
  { I: Search, t: "Find your store", d: "Search a brand or category. YuktiCart shows its gift card discount, its cashback rate and whether the two can be combined." },
  { I: Gift, t: "Check gift card discounts", d: "See how much less you pay for the store's gift card than its face value, before you start shopping." },
  { I: Coins, t: "Understand the cashback opportunity", d: "See the store's cashback rate, how long it takes to track and when it confirms." },
  { I: Layers, t: "Combine eligible savings", d: "Where the store allows stacking, pay with the gift card and still earn cashback. Where it doesn't, pick the better single offer." },
  { I: Wallet, t: "Shop and track applicable savings", d: "Shop on the brand's site via YuktiCart. Cashback shows as Pending in your Wallet, then Confirmed. Missing one? Add the Order ID." },
];

const POS = [[50, 8], [89.94, 37.02], [74.69, 83.98], [25.31, 83.98], [10.06, 37.02]];
const TILT = 46;

export default function HowYuktiCartWorks() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 3200);
    return () => clearInterval(t);
  }, [paused]);

  const S = STEPS[step];
  const sec = useCatalog().section("how-it-works", { overline: "How YuktiCart works", title: "Save Before You Shop. Earn After You Shop.", subtitle: "Five steps from finding a store to tracking your savings. Tap any step to read it." });
  return (
    <section id="how-it-works" data-testid="how-it-works-section" className="scroll-mt-24 overflow-hidden py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="overline">{sec.overline}</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">{sec.title}</h2>
          <p className="mt-3 text-base leading-relaxed text-[#475569]">{sec.subtitle}</p>
        </div>
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div data-testid="how-it-works-circle" className="relative mx-auto aspect-square w-full max-w-[360px]" style={{ perspective: 1100 }}
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className="absolute inset-0" style={{ transformStyle: "preserve-3d", transform: `rotateX(${TILT}deg)` }}>
              <div className="absolute inset-[6%] rounded-full border-[10px] border-[#FBF1E8] bg-gradient-to-br from-[#FBF1E8] to-white shadow-[0_40px_80px_rgba(23,37,54,0.15)]" />
              <svg viewBox="0 0 100 100" className="absolute inset-[6%] h-[88%] w-[88%] -rotate-90">
                <circle data-testid="how-ring" cx="50" cy="50" r="47" fill="none" stroke="#F7B282" strokeWidth="3" />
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
          <div className="lg:max-w-md">
            <ol data-testid="how-step-list" className="space-y-1.5" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
              {STEPS.map(({ t, d }, i) => {
                const on = i === step;
                return (
                  <li key={t}>
                    <button data-testid={`how-list-step-${i + 1}`} onClick={() => setStep(i)} onFocus={() => { setStep(i); setPaused(true); }} aria-current={on ? "step" : undefined}
                      className={`w-full rounded-xl border-l-4 px-4 py-3 text-left transition-[background-color,border-color] duration-300 ${on ? "border-[#F7B282] bg-white shadow-[0_10px_24px_-18px_rgba(23,37,54,0.4)]" : "border-transparent hover:bg-white/60"}`}>
                      <span className="flex items-baseline gap-3">
                        <span className={`text-sm font-bold ${on ? "text-[#2E936A]" : "text-[#94A3B8]"}`}>0{i + 1}</span>
                        <span className="font-display text-base font-bold text-[#172536] sm:text-lg">{t}</span>
                      </span>
                      {on && <motion.span key={step} data-testid="how-step-detail" initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="font-sub mt-1.5 block pl-8 text-[15px] leading-relaxed text-[#475569]">{d}</motion.span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

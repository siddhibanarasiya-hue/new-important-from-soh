import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Wallet, Coins, Banknote, RotateCcw } from "lucide-react";
import { inr } from "@/data/brands";

const ITEMS = [Coins, Banknote, Coins, Banknote, Coins];
const START = [[-8, 6], [4, 52], [-2, 28], [10, 70], [0, 40]];
const STAGGER = 0.26, FLY = 0.5, COUNT_MS = 1700;

const useCountUp = (target, run, still) => {
  const [v, setV] = useState(still ? target : 0);
  useEffect(() => {
    if (still) { setV(target); return undefined; }
    setV(0);
    let raf; const t0 = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - t0) / COUNT_MS); setV(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, still]);
  return v;
};

export const CashbackBurst = ({ amount, accent = "#2E936A", note }) => {
  const still = useReducedMotion();
  const [run, setRun] = useState(0);
  const [landed, setLanded] = useState(still ? ITEMS.length : 0);
  const [glow, setGlow] = useState(!!still);
  const box = useRef(null);
  const value = useCountUp(amount, run, still);
  useEffect(() => {
    if (still) return undefined;
    setLanded(0); setGlow(false);
    const t = setTimeout(() => setGlow(true), (STAGGER * (ITEMS.length - 1) + FLY) * 1000 + 150);
    return () => clearTimeout(t);
  }, [run, still]);

  return (
    <div data-testid="cashback-burst" className="mt-3 rounded-xl border border-[#E2DDD6] bg-white p-3.5">
      <div ref={box} className="relative flex h-24 items-center justify-end overflow-hidden">
        {!still && ITEMS.map((I, i) => (
          <motion.span key={`${run}-${i}`} className="absolute left-0 top-0" style={{ color: i % 2 ? "#2E936A" : "#D4AF37" }}
            initial={{ x: START[i][0], y: START[i][1], opacity: 0, scale: 0.8, rotate: -20 }}
            animate={{ x: (box.current?.offsetWidth ?? 280) - 52, y: 38, opacity: [0, 1, 1, 0], scale: [0.8, 1, 0.6], rotate: 0 }}
            transition={{ delay: i * STAGGER, duration: FLY, ease: "easeIn", opacity: { delay: i * STAGGER, duration: FLY, times: [0, 0.15, 0.85, 1] } }}
            onAnimationComplete={() => setLanded((n) => n + 1)}>
            <I className="h-6 w-6" strokeWidth={1.75} />
          </motion.span>
        ))}
        <div className="mr-auto pl-1">
          <p className="text-xs text-[#475569]">{note}</p>
          <p data-testid="cashback-burst-amount" className="font-display text-3xl font-extrabold tabular-nums text-[#1F7A55]">{inr(value)}</p>
        </div>
        <motion.div key={landed} data-testid="cashback-burst-wallet" initial={false} animate={still || landed === 0 ? {} : { scale: [1, 1.14, 1], y: [0, -3, 0] }} transition={{ duration: 0.25 }}
          className="relative grid h-14 w-14 place-items-center rounded-2xl bg-[#14213D] text-[#F7B282] transition-shadow duration-500"
          style={{ boxShadow: glow ? `0 0 0 6px ${accent}22, 0 0 24px 4px ${accent}55` : "none" }}>
          <Wallet className="h-7 w-7" />
        </motion.div>
      </div>
      <button data-testid="cashback-burst-replay" onClick={() => setRun((r) => r + 1)}
        className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#172536] underline-offset-4 hover:underline"><RotateCcw className="h-3.5 w-3.5" />Play again</button>
    </div>
  );
};

export const Collapse = ({ open, children }) => (
  <AnimatePresence initial={false}>
    {open && (
      <motion.div key="c" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
        {children}
      </motion.div>
    )}
  </AnimatePresence>
);

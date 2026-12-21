import { useState } from "react";
import { motion } from "framer-motion";
import { Percent, IndianRupee, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { brandBySlug, calc, inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";
import { api, errMsg } from "@/lib/api";

const FACE = 2000;
const RECEIPT_ID = "YC-21-12-2442";

const Barcode = () => {
  const bars = Array.from({ length: 46 }, (_, i) => ((RECEIPT_ID.charCodeAt(i % RECEIPT_ID.length) * (i + 7)) % 4) + 1);
  let x = 0;
  return (
    <svg viewBox="0 0 220 44" className="h-11 w-full" aria-hidden="true">
      {bars.map((w, i) => { const r = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="44" fill="#172536" /> : null; x += w + 1; return r; })}
    </svg>
  );
};

const BASE = () => (performance.now() < 3200 ? 3.05 : 0.1);

const Row = ({ label, value, cls = "", testId, i, base }) => (
  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: base + 0.15 + i * 0.12, duration: 0.35 }}
    className={`flex items-baseline justify-between gap-4 ${cls}`}>
    <span>{label}</span><span data-testid={testId} className="tabular-nums">{value}</span>
  </motion.div>
);

const Chip = ({ side, icon: I, title, value, testId, delay }) => (
  <motion.div data-testid={testId}
    initial={{ opacity: 0, x: side === "left" ? -60 : 60 }} animate={{ opacity: 1, x: 0, y: [0, -6, 0] }}
    transition={{ opacity: { delay, duration: 0.5 }, x: { delay, duration: 0.6, ease: "easeOut" }, y: { delay: delay + 0.6, duration: 3.2, repeat: Infinity, ease: "easeInOut" } }}
    className={`absolute z-10 flex items-center gap-2.5 rounded-2xl bg-white px-2.5 py-2 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.45)] ${side === "left" ? "top-0 left-0 lg:-left-48 lg:top-[24%]" : "top-0 right-0 lg:-right-40 lg:top-[48%]"}`}>
    <span className={`grid h-9 w-9 place-items-center rounded-full ${side === "left" ? "bg-[#F7B282] text-[#172536]" : "bg-[#E8F5EF] text-[#2E936A]"}`}><I className="h-4 w-4" /></span>
    <div className="leading-tight"><p className="text-[11px] text-[#64748B]">{title}</p><p className="font-display text-sm font-bold text-[#172536]">{value}</p></div>
  </motion.div>
);

export default function SavingsReceipt() {
  const { openBuy, requireAuth, bumpWallet } = useApp();
  const brand = brandBySlug("nykaa");
  const r = calc(FACE, brand.gc, brand.cb, brand.stackable);
  const [base] = useState(BASE);

  const grabDeal = () => requireAuth(async () => {
    try {
      await api.post("/wallet/selections", { brand: brand.name, face_value: FACE, discount_pct: brand.gc, cashback_pct: brand.cb, stackable: true });
      bumpWallet();
      toast.success("Nykaa deal saved to your Wallet");
    } catch (e) { toast.error(errMsg(e)); }
  });

  return (
    <div className="relative mx-auto w-full max-w-[380px] pt-16 lg:pt-0">
      <Chip side="left" icon={Percent} title="Gift card discount" value={`${brand.gc}% off · −${inr(r.discount)}`} testId="receipt-discount-chip" delay={base + 0.45} />
      <Chip side="right" icon={IndianRupee} title="Cashback stacked" value={`+${brand.cb}% · +${inr(r.cashback)}`} testId="receipt-cashback-chip" delay={base + 0.75} />
      <motion.div data-testid="hero-savings-receipt" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: base, duration: 0.6 }}
        className="receipt-paper relative px-7 py-9 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]">
        <div className="font-receipt text-[13.5px] leading-relaxed text-[#172536]">
          <div className="text-center">
            <p className="text-xs tracking-[0.3em] text-[#64748B]">YUKTICART · SAVINGS RECEIPT</p>
            <p data-testid="receipt-id" className="mt-1 text-[11px] text-[#64748B]">RECEIPT ID: {RECEIPT_ID}</p>
          </div>
          <div className="dash-line my-4" />
          <Row base={base} i={0} label="STORE" value="NYKAA" cls="font-bold" testId="receipt-store" />
          <Row base={base} i={1} label="GIFT CARD VALUE" value={inr(FACE)} testId="receipt-face-value" />
          <Row base={base} i={2} label={`DISCOUNT (${brand.gc}%)`} value={`-${inr(r.discount)}`} testId="receipt-discount" />
          <Row base={base} i={3} label="YOU PAY FOR THE CARD" value={inr(r.pay)} cls="font-bold" testId="receipt-you-pay" />
          <Row base={base} i={4} label={`+ CASHBACK (STACKED ${brand.cb}%)`} value={`+${inr(r.cashback)}`} cls="text-[#2E936A] font-bold" testId="receipt-cashback" />
          <div className="dash-line my-4" />
          <Row base={base} i={5} label="TOTAL SAVED" value={inr(r.saved)} cls="text-base font-bold [&>span:last-child]:rounded [&>span:last-child]:bg-[#F7B282] [&>span:last-child]:px-1.5" testId="receipt-total-saved" />
          <Row base={base} i={6} label="EFFECTIVE PRICE" value={inr(r.effective)} cls="mt-1 text-lg font-bold" testId="receipt-effective-price-display" />
          <div className="mt-4 flex justify-center">
            <span data-testid="receipt-stacking-badge" className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EF] px-3 py-1 text-xs font-bold tracking-wider text-[#2E936A]">
              <ShieldCheck className="h-3.5 w-3.5" /> STACKING ALLOWED
            </span>
          </div>
          <div className="mt-5"><Barcode /></div>
          <p className="mt-1 text-center text-[10px] tracking-[0.4em] text-[#64748B]">{RECEIPT_ID.replace(/-/g, "")}</p>
        </div>
        <motion.div data-testid="receipt-stamp" aria-label={`Saved ${inr(r.saved)}`}
          initial={{ opacity: 0, scale: 2.2, rotate: -30 }} animate={{ opacity: 0.85, scale: 1, rotate: -14 }} transition={{ delay: base + 1.25, type: "spring", stiffness: 260, damping: 14 }}
          className="pointer-events-none absolute right-3 top-[66%] grid h-20 w-20 bg-white/40 place-items-center rounded-full border-[3px] border-double border-[#A0552B] text-center font-receipt text-[#A0552B]">
          <div className="leading-tight">
            <p className="text-[9px] font-bold tracking-[0.2em]">YUKTICART</p>
            <p className="text-base font-bold">SAVED</p>
            <p className="text-[11px] font-bold">{inr(r.saved)}</p>
          </div>
        </motion.div>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button data-testid="receipt-buy-gift-card-btn" onClick={() => openBuy(brand, FACE)}
            className="rounded-full bg-[#172536] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#22364d]">Buy Gift Card</button>
          <button data-testid="receipt-grab-deal-btn" onClick={grabDeal}
            className="rounded-full border-2 border-[#2E936A] py-3 text-sm font-semibold text-[#2E936A] transition-colors hover:bg-[#E8F5EF]">Grab Deal</button>
        </div>
      </motion.div>
    </div>
  );
}

import { useState } from "react";
import { ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { RECEIPT_SAMPLES, brandBySlug, calc, inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";
import { api, errMsg } from "@/lib/api";

const Barcode = ({ seed }) => {
  const bars = Array.from({ length: 46 }, (_, i) => ((seed.charCodeAt(i % seed.length) * (i + 7)) % 4) + 1);
  let x = 0;
  return (
    <svg viewBox="0 0 220 44" className="h-11 w-full" aria-hidden="true">
      {bars.map((w, i) => { const r = i % 2 === 0 ? <rect key={i} x={x} y="0" width={w} height="44" fill="#172536" /> : null; x += w + 1; return r; })}
    </svg>
  );
};

const Row = ({ label, value, cls = "", testId }) => (
  <div className={`flex items-baseline justify-between gap-4 ${cls}`}>
    <span>{label}</span><span data-testid={testId} className="tabular-nums">{value}</span>
  </div>
);

export default function Receipt() {
  const [idx, setIdx] = useState(0);
  const { openBuy, requireAuth, bumpWallet } = useApp();
  const sample = RECEIPT_SAMPLES[idx];
  const brand = brandBySlug(sample.slug);
  const r = calc(sample.face, brand.gc, brand.cb, brand.stackable);
  const go = (d) => setIdx((i) => (i + d + RECEIPT_SAMPLES.length) % RECEIPT_SAMPLES.length);

  const grabDeal = () => requireAuth(async () => {
    try {
      await api.post("/wallet/selections", { brand: brand.name, face_value: sample.face, discount_pct: brand.gc, cashback_pct: brand.cb, stackable: brand.stackable });
      bumpWallet();
      toast.success(`${brand.name} deal saved to your Wallet`);
    } catch (e) { toast.error(errMsg(e)); }
  });

  return (
    <div className="mx-auto w-full max-w-[380px]">
      <div data-testid="hero-savings-receipt" className="receipt-paper px-7 py-9 shadow-[0_24px_60px_-20px_rgba(23,37,54,0.25)] transition-[box-shadow] duration-300 hover:shadow-[0_30px_70px_-18px_rgba(23,37,54,0.32)]">
        <div key={idx} className="yc-fade font-receipt text-[13.5px] leading-relaxed text-[#172536]">
          <div className="text-center">
            <p className="text-xs tracking-[0.3em] text-[#64748B]">YUKTICART · SAVINGS RECEIPT</p>
            <p className="mt-1 text-[11px] text-[#64748B]">SAMPLE #{String(idx + 1).padStart(3, "0")}</p>
          </div>
          <div className="dash-line my-4" />
          <Row label="STORE" value={brand.name.toUpperCase()} cls="font-bold" testId="receipt-store" />
          <Row label="GIFT CARD VALUE" value={inr(sample.face)} testId="receipt-face-value" />
          <Row label={`DISCOUNT (${brand.gc}%)`} value={`-${inr(r.discount)}`} testId="receipt-discount" />
          <Row label="YOU PAY FOR THE CARD" value={inr(r.pay)} cls="font-bold" testId="receipt-you-pay" />
          <Row label={`+ CASHBACK (STACKED ${brand.cb}%)`} value={`+${inr(r.cashback)}`} cls="text-[#2E936A] font-bold" testId="receipt-cashback" />
          <div className="dash-line my-4" />
          <Row label="TOTAL SAVED" value={inr(r.saved)} cls="text-base font-bold [&>span:last-child]:rounded [&>span:last-child]:bg-[#F7B282] [&>span:last-child]:px-1.5" testId="receipt-total-saved" />
          <Row label="EFFECTIVE PRICE" value={inr(r.effective)} cls="mt-1 text-lg font-bold" testId="receipt-effective-price-display" />
          <div className="mt-4 flex justify-center">
            <span data-testid="receipt-stacking-badge" className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F5EF] px-3 py-1 text-xs font-bold tracking-wider text-[#2E936A]">
              <ShieldCheck className="h-3.5 w-3.5" /> STACKING ALLOWED
            </span>
          </div>
          <div className="mt-5"><Barcode seed={brand.slug + sample.face} /></div>
          <p className="mt-1 text-center text-[10px] tracking-[0.4em] text-[#64748B]">YC{sample.face}{brand.slug.toUpperCase().slice(0, 4)}</p>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button data-testid="receipt-buy-gift-card-btn" onClick={() => openBuy(brand, sample.face)}
            className="rounded-full bg-[#172536] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#22364d]">Buy Gift Card</button>
          <button data-testid="receipt-grab-deal-btn" onClick={grabDeal}
            className="rounded-full border-2 border-[#2E936A] py-3 text-sm font-semibold text-[#2E936A] transition-colors hover:bg-[#E8F5EF]">Grab Deal</button>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <button data-testid="receipt-switcher-prev" onClick={() => go(-1)} aria-label="Previous sample"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#E2DDD6] bg-white text-[#172536] transition-colors hover:border-[#172536]"><ChevronLeft className="h-5 w-5" /></button>
        <div className="flex gap-1.5">
          {RECEIPT_SAMPLES.map((s, i) => (
            <button key={s.slug} data-testid={`receipt-dot-${i}`} onClick={() => setIdx(i)} aria-label={`Sample ${i + 1}`}
              className={`h-2 rounded-full transition-[width,background-color] duration-300 ${i === idx ? "w-6 bg-[#172536]" : "w-2 bg-[#CBD5E1]"}`} />
          ))}
        </div>
        <button data-testid="receipt-switcher-next" onClick={() => go(1)} aria-label="Next sample"
          className="grid h-10 w-10 place-items-center rounded-full border border-[#E2DDD6] bg-white text-[#172536] transition-colors hover:border-[#172536]"><ChevronRight className="h-5 w-5" /></button>
      </div>
    </div>
  );
}

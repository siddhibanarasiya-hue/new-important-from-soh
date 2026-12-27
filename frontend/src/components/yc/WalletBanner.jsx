import { Wallet, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";

const track = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

export default function WalletBanner() {
  const { user } = useApp();
  const navigate = useNavigate();
  const b = useCatalog().banner("wallet");
  const btn = b.button_label || (user ? "Open Wallet" : "View Wallet");
  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <div data-testid="wallet-banner" onMouseMove={track}
        className="yc-wallet group relative flex flex-wrap items-center gap-4 overflow-hidden rounded-3xl border border-[#E2DDD6] bg-gradient-to-r from-[#FFFDF9] via-white to-[#FFF4EA] p-5 shadow-[0_6px_20px_-14px_rgba(23,37,54,0.25)] transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-[#F7B282]/60 hover:shadow-[0_26px_50px_-24px_rgba(23,37,54,0.38)] sm:gap-5 sm:p-6">
        <span aria-hidden className="yc-wallet-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full border-[14px] border-[#F7B282]/15 transition-transform duration-700 ease-out group-hover:-translate-x-3 group-hover:translate-y-2 group-hover:scale-110" />
        {b.image_url ? <img data-testid="wallet-banner-image" src={mediaSrc(b.image_url)} alt="" className="relative h-12 w-12 rounded-full object-cover ring-4 ring-[#FFF4EA] transition-transform duration-500 group-hover:scale-105" />
          : <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-[#172536] text-[#F7B282] shadow-[0_8px_18px_-8px_rgba(23,37,54,0.6)] transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105"><Wallet className="h-5 w-5" /></span>}
        <div className="relative min-w-[12rem] flex-1">
          <p data-testid="wallet-banner-title" className="font-display text-lg font-bold text-[#172536] sm:text-xl">{b.title || "Your savings, all in one place"}</p>
          <p data-testid="wallet-banner-subtitle" className="font-sub mt-0.5 text-sm text-[#64748B] sm:text-[15px]">{b.subtitle || "See pending and confirmed cashback, saved gift card picks and Order ID claims."}</p>
        </div>
        <button data-testid="wallet-banner-btn" onClick={() => navigate("/wallet")}
          className="yc-wallet-btn relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#172536] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(23,37,54,0.7)] transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#22364d] hover:shadow-[0_14px_26px_-12px_rgba(23,37,54,0.8)] active:translate-y-0 sm:w-auto">
          <span aria-hidden className="yc-wallet-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/25 to-transparent" />
          <span className="relative">{btn}</span>
          <span className="relative grid h-5 w-5 place-items-center rounded-full bg-[#F7B282] text-[#172536] transition-transform duration-300 group-hover:translate-x-1">
            <ArrowRight className="h-3 w-3" />
          </span>
        </button>
      </div>
    </div>
  );
}

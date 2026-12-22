import { Wallet, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";

export default function WalletBanner() {
  const { user } = useApp();
  const navigate = useNavigate();
  const b = useCatalog().banner("wallet");
  const btn = b.button_label || (user ? "Open Wallet" : "View Wallet");
  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <div data-testid="wallet-banner" className="relative flex flex-wrap items-center gap-4 overflow-hidden rounded-3xl border border-[#E2DDD6] bg-gradient-to-r from-white via-white to-[#FFF1E4] p-5 sm:px-6">
        <span aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-44 w-44 rounded-full border-[10px] border-[#F7B282]/20" />
        {b.image_url ? <img data-testid="wallet-banner-image" src={mediaSrc(b.image_url)} alt="" className="relative h-12 w-12 rounded-2xl object-cover" />
          : <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-[#172536] text-[#F7B282] shadow-[0_8px_20px_-8px_rgba(23,37,54,0.5)]"><Wallet className="h-5 w-5" /></span>}
        <div className="relative min-w-0 flex-1">
          <p className="font-display text-lg font-bold text-[#172536]">{b.title || "Your savings, all in one place"}</p>
          <p className="font-sub text-sm text-[#64748B]">{b.subtitle || "See pending and confirmed cashback, saved gift card picks and Order ID claims."}</p>
        </div>
        <button data-testid="wallet-banner-btn" onClick={() => navigate("/wallet")}
          className="relative inline-flex items-center gap-2.5 rounded-full bg-[#172536] py-2 pl-5 pr-2 text-sm font-semibold text-white hover:bg-[#22364d]">
          {btn} <span className="grid h-6 w-6 place-items-center rounded-full bg-[#F7B282] text-[#172536]"><ArrowRight className="h-3.5 w-3.5" /></span>
        </button>
      </div>
    </div>
  );
}

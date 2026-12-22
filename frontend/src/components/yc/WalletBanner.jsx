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
      <div data-testid="wallet-banner" className="flex flex-wrap items-center gap-4 rounded-3xl border border-[#E2DDD6] bg-white p-5">
        {b.image_url ? <img data-testid="wallet-banner-image" src={mediaSrc(b.image_url)} alt="" className="h-11 w-11 rounded-full object-cover" />
          : <span className="grid h-11 w-11 place-items-center rounded-full bg-[#FFF4EA] text-[#172536]"><Wallet className="h-5 w-5" /></span>}
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold text-[#172536]">{b.title || "Your savings, all in one place"}</p>
          <p className="text-sm text-[#64748B]">{b.subtitle || "See pending and confirmed cashback, saved gift card picks and Order ID claims."}</p>
        </div>
        <button data-testid="wallet-banner-btn" onClick={() => navigate("/wallet")}
          className="inline-flex items-center gap-2 rounded-full bg-[#172536] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#22364d]">
          {btn} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

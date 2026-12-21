import { Wallet, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";

export default function WalletBanner() {
  const { user } = useApp();
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
      <div data-testid="wallet-banner" className="flex flex-wrap items-center gap-4 rounded-3xl border border-[#E2DDD6] bg-white p-5">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#FFF4EA] text-[#172536]"><Wallet className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold text-[#172536]">Your savings, all in one place</p>
          <p className="text-sm text-[#64748B]">See pending and confirmed cashback, saved gift card picks and Order ID claims.</p>
        </div>
        <button data-testid="wallet-banner-btn" onClick={() => navigate("/wallet")}
          className="inline-flex items-center gap-2 rounded-full bg-[#172536] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#22364d]">
          {user ? "Open Wallet" : "View Wallet"} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

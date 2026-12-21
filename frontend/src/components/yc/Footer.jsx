import { Mail, MessageSquarePlus } from "lucide-react";
import { Link } from "react-router-dom";
import { Logo } from "./Logo";
import { NAV_LINKS } from "./Navbar";
import { useApp } from "@/context/AppContext";

export default function Footer() {
  const { openReview, requireAuth, user } = useApp();
  const link = "text-sm text-slate-300 transition-colors hover:text-white";
  return (
    <footer data-testid="site-footer" className="bg-[#172536] text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <Logo testId="footer-logo" light />
          <p className="mt-4 max-w-sm text-slate-300">YuktiCart finds the best savings path and calculates your highest saving. Every rupee matters.</p>
          <button data-testid="footer-leave-review-btn" onClick={openReview}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F7B282] px-5 py-3 text-sm font-bold text-[#172536] hover:bg-[#F2A06A]">
            <MessageSquarePlus className="h-4 w-4" /> Leave a review
          </button>
        </div>
        <div className="col-span-2 grid grid-cols-2 gap-8 lg:col-span-1">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold">Explore</p>
            {NAV_LINKS.map((l) => <a key={l.id} href={l.href} data-testid={`footer-link-${l.id}`} className={link}>{l.label}</a>)}
          </div>
          <div className="flex flex-col items-start gap-3">
            <p className="text-sm font-semibold">Account</p>
            <Link to="/wallet" data-testid="footer-link-wallet" className={link}>Wallet</Link>
            {user && <Link to="/profile" data-testid="footer-link-profile" className={link}>Profile</Link>}
            {!user && <button data-testid="footer-link-signin" onClick={() => requireAuth(() => {})} className={link}>Sign in</button>}
          </div>
        </div>
        <div className="col-span-2 lg:col-span-1">
          <p className="text-sm font-semibold">Support</p>
          <a href="mailto:support@yukticart.com" data-testid="footer-support-email" className="mt-3 inline-flex items-center gap-2 text-slate-300 hover:text-white">
            <Mail className="h-4 w-4" /> support@yukticart.com
          </a>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-slate-400">© {new Date().getFullYear()} YuktiCart · yukticart.com</div>
    </footer>
  );
}

import { Menu, Wallet, Crosshair, LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { useApp } from "@/context/AppContext";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export const NAV_LINKS = [
  { label: "Brands", href: "/#brands", id: "brands" },
  { label: "Stack & Save", href: "/#stack-save", id: "stack-save" },
  { label: "Calculator", href: "/#calculator", id: "calculator" },
  { label: "How it works", href: "/#how-it-works", id: "how-it-works" },
  { label: "Reviews", href: "/#reviews", id: "reviews" },
];

const AccountButton = () => {
  const { user, signOut, requireAuth } = useApp();
  if (!user)
    return (
      <button data-testid="nav-signin-button" onClick={() => requireAuth(() => {})}
        className="whitespace-nowrap rounded-full bg-[#172536] px-4 py-2.5 text-sm sm:px-5 font-semibold text-white transition-colors hover:bg-[#22364d]">
        Sign in
      </button>
    );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger data-testid="nav-account-button" className="rounded-full bg-[#172536] px-4 py-2.5 text-sm font-semibold text-white">
        +91 {user.phone.slice(0, 5)}…{user.is_admin ? " · Admin" : ""}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem data-testid="nav-signout-button" onClick={signOut}><LogOut className="mr-2 h-4 w-4" />Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default function Navbar() {
  const { setWalletOpen, regionMode, toggleRegionMode } = useApp();
  return (
    <header className="fixed left-1/2 top-4 z-50 w-[95%] max-w-7xl -translate-x-1/2">
      <nav data-testid="main-navbar" className="flex items-center justify-between gap-3 rounded-full border border-[#E2DDD6] bg-white/90 py-2 pl-2 pr-3 shadow-[0_8px_30px_rgba(23,37,54,0.07)] backdrop-blur-md sm:pr-4">
        <div className="rounded-full bg-[#FAF6F1] py-1.5 pl-1.5 pr-4"><Logo testId="nav-logo" size={34} /></div>
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.id} href={l.href} data-testid={`nav-link-${l.id}`}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#FAF6F1] hover:text-[#172536]">
              {l.label}
            </a>
          ))}
        </div>
          <div className="flex items-center gap-1 sm:gap-2">
          <button data-testid="nav-wallet-button" onClick={() => setWalletOpen(true)}
            className="flex items-center gap-1.5 rounded-full border border-[#F7B282]/60 bg-[#FFF4EA] px-3.5 py-2 text-sm font-semibold text-[#172536] transition-colors hover:bg-[#FDE7D3]">
            <Wallet className="h-4 w-4" /><span className="hidden sm:inline">Wallet</span>
          </button>
          <button data-testid="nav-region-highlight-toggle" onClick={toggleRegionMode} aria-pressed={regionMode}
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-colors sm:flex ${
              regionMode ? "border-[#F7B282] bg-[#FFF1E6] text-[#172536]" : "border-[#E2DDD6] text-[#475569] hover:border-[#F7B282]"}`}>
            <Crosshair className="h-4 w-4" /><span className="hidden md:inline">Region Highlight</span>
          </button>
          <AccountButton />
          <DropdownMenu>
            <DropdownMenuTrigger data-testid="nav-mobile-menu" className="rounded-full p-2 text-[#172536] lg:hidden"><Menu className="h-5 w-5" /></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {NAV_LINKS.map((l) => (
                <DropdownMenuItem key={l.id} asChild><a href={l.href} data-testid={`mobile-nav-${l.id}`}>{l.label}</a></DropdownMenuItem>
              ))}
              <DropdownMenuItem data-testid="mobile-nav-region-highlight" className="sm:hidden" onClick={toggleRegionMode}>
                <Crosshair className="mr-2 h-4 w-4" />Region Highlight
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </header>
  );
}

import { Link } from "react-router-dom";
import { Menu, Wallet, LogOut, UserRound, Moon, Sun, ShieldCheck } from "lucide-react";
import { Logo } from "./Logo";
import ThemeToggle, { toggleTheme, useIsDark } from "./ThemeToggle";
import { useCatalog } from "@/context/CatalogContext";
import { useApp } from "@/context/AppContext";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export const NAV_LINKS = [
  { label: "Brands", href: "/#brands", id: "brands" },
  { label: "How it works", href: "/#how-it-works", id: "how-it-works" },
  { label: "Reviews", href: "/#reviews", id: "reviews" },
];

const AccountButton = () => {
  const { user, signOut, requireAuth } = useApp();
  if (!user)
    return (
      <button data-testid="nav-signin-button" onClick={() => requireAuth(() => {})}
        className="whitespace-nowrap rounded-full bg-[#172536] px-3.5 py-2.5 text-sm sm:px-5 font-semibold text-white transition-colors hover:bg-[#22364d]">
        Sign in
      </button>
    );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger data-testid="nav-account-button" className="max-w-[96px] truncate whitespace-nowrap rounded-full bg-[#172536] px-3.5 py-2.5 text-sm font-semibold text-white sm:max-w-none sm:px-4">
        {user.name ? user.name.split(" ")[0] : `+91 ${user.phone.slice(0, 5)}…`}<span className="hidden sm:inline">{user.is_admin ? " · Admin" : ""}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild><Link to="/profile" data-testid="nav-profile-link"><UserRound className="mr-2 h-4 w-4" />Profile</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/wallet" data-testid="nav-wallet-link"><Wallet className="mr-2 h-4 w-4" />Wallet</Link></DropdownMenuItem>
        {user.is_admin && <DropdownMenuItem asChild><Link to="/admin" data-testid="nav-admin-link"><ShieldCheck className="mr-2 h-4 w-4" />Admin panel</Link></DropdownMenuItem>}
        <DropdownMenuItem data-testid="nav-signout-button" onClick={signOut}><LogOut className="mr-2 h-4 w-4" />Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default function Navbar() {
  const dark = useIsDark();
  const { shown } = useCatalog();
  const links = NAV_LINKS.filter((l) => shown(l.id));
  return (
    <header className="fixed left-1/2 top-4 z-50 w-[95%] max-w-7xl -translate-x-1/2">
      <nav data-testid="main-navbar" className="flex items-center justify-between gap-2 sm:gap-3 rounded-full border border-[#E2DDD6] bg-white/90 py-2 pl-2 pr-3 shadow-[0_8px_30px_rgba(23,37,54,0.07)] backdrop-blur-md sm:pr-4">
        <div className="keep-light shrink-0 rounded-full bg-[#FAF6F1] py-1.5 pl-1.5 pr-3 sm:pr-4"><Logo testId="nav-logo" size={34} /></div>
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a key={l.id} href={l.href} data-testid={`nav-link-${l.id}`}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#FAF6F1] hover:text-[#172536]">
              {l.label}
            </a>
          ))}
        </div>
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link to="/wallet" data-testid="nav-wallet-button"
            className="flex items-center gap-1.5 rounded-full border border-[#F7B282]/60 bg-[#FFF4EA] px-2.5 sm:px-3.5 py-2 text-sm font-semibold text-[#172536] transition-colors hover:bg-[#FDE7D3]">
            <Wallet className="h-4 w-4" /><span className="hidden sm:inline">Wallet</span>
          </Link>
          <AccountButton />
          <DropdownMenu>
            <DropdownMenuTrigger data-testid="nav-mobile-menu" className="rounded-full p-2 text-[#172536] lg:hidden"><Menu className="h-5 w-5" /></DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {links.map((l) => (
                <DropdownMenuItem key={l.id} asChild><a href={l.href} data-testid={`mobile-nav-${l.id}`}>{l.label}</a></DropdownMenuItem>
              ))}
              <DropdownMenuItem data-testid="mobile-theme-toggle" onSelect={toggleTheme} className="gap-2 sm:hidden">
                {dark ? <Sun className="h-4 w-4 text-[#F7B282]" /> : <Moon className="h-4 w-4" />}{dark ? "Light theme" : "Dark theme"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>
    </header>
  );
}

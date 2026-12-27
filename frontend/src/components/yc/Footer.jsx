import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Logo } from "./Logo";
import { useApp } from "@/context/AppContext";

const MAIL = "mailto:support@yukticart.com";
const soon = (label) => () => toast(`${label} is coming soon`, { description: "Write to support@yukticart.com if you need it now." });

const useColumns = () => {
  const { setCatalog, openReview } = useApp();
  return [
    { title: "Explore", items: [
      { label: "Home", to: "/" },
      { label: "All Stores", to: "/brands" },
      { label: "Categories", href: "/#categories" },
      { label: "Trending Deals", href: "/#spotlight" },
      { label: "Gift Cards", onClick: () => setCatalog({ open: true, query: "" }) },
    ] },
    { title: "About YuktiCart", items: [
      { label: "About Us", onClick: soon("About Us") },
      { label: "How It Works", href: "/#how-it-works" },
      { label: "Why YuktiCart?", href: "/#how-it-works" },
      { label: "Contact Us", href: MAIL },
    ] },
    { title: "Customer Support", items: [
      { label: "Help Centre", href: `${MAIL}?subject=Help%20request` },
      { label: "Gift Card Redemption Guide", to: "/gift-card-guide" },
      { label: "FAQs", onClick: soon("FAQs") },
      { label: "Report an Issue", href: `${MAIL}?subject=Report%20an%20issue` },
      { label: "Feedback", onClick: openReview },
      { label: "Contact / Customer Support", href: MAIL },
    ] },
    { title: "Legal", items: [
      { label: "Terms & Conditions", to: "/policies/terms" },
      { label: "Gift Card Terms & Conditions", to: "/policies/gift-card-terms" },
      { label: "Cashback Terms & Conditions", to: "/policies/cashback-terms" },
      { label: "Privacy Policy", to: "/policies/privacy" },
      { label: "Refund & Cancellation Policy", to: "/policies/refund-cancellation" },
      { label: "Cookie Policy", onClick: soon("Cookie Policy") },
      { label: "Disclaimer", onClick: soon("Disclaimer") },
    ] },
  ];
};

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
const cls = "text-left text-sm text-slate-300 transition-colors hover:text-white";

const FooterLink = ({ label, to, href, onClick }) => {
  const id = `footer-link-${slug(label)}`;
  if (to) return <Link to={to} data-testid={id} className={cls}>{label}</Link>;
  if (href) return <a href={href} data-testid={id} className={cls}>{label}</a>;
  return <button type="button" onClick={onClick} data-testid={id} className={cls}>{label}</button>;
};

export default function Footer() {
  const columns = useColumns();
  return (
    <footer data-testid="site-footer" className="bg-[#172536] text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.2fr_2.8fr]">
        <div>
          <Logo testId="footer-logo" light />
          <p data-testid="footer-description" className="font-sub mt-4 max-w-sm leading-relaxed text-slate-300">YuktiCart finds the best savings path and calculates your highest saving. Every rupee matters.</p>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
          {columns.map((c) => (
            <div key={c.title} data-testid={`footer-col-${slug(c.title)}`} className="flex flex-col items-start gap-3">
              <p className="font-display text-sm font-semibold">{c.title}</p>
              {c.items.map((i) => <FooterLink key={i.label} {...i} />)}
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-slate-400">© {new Date().getFullYear()} YuktiCart · yukticart.com</div>
    </footer>
  );
}

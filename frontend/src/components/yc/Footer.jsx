import { Link } from "react-router-dom";
import { Logo } from "./Logo";

const COLS = [
  ["Explore", [["Home", "/"], ["All Stores", "/brands"], ["Categories", "/#categories"], ["Trending Deals", "/#spotlight"], ["Gift Cards", "/gift-cards"]]],
  ["About YuktiCart", [["About Us", "/about"], ["How It Works", "/#how-it-works"], ["Why YuktiCart?", "/why-yukticart"], ["Contact Us", "/contact"]]],
  ["Customer Support", [["Help Centre", "/help"], ["FAQs", "/faqs"], ["Report an Issue", "/report-issue"], ["Feedback", "/feedback"]]],
  ["Legal", [["Privacy Policy", "/privacy-policy"], ["Terms & Conditions", "/terms"], ["Cookie Policy", "/cookie-policy"], ["Disclaimer", "/disclaimer"]]],
];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export default function Footer() {
  const link = "text-[15px] text-slate-200 transition-colors hover:text-[#F7B282]";
  return (
    <footer data-testid="site-footer" className="bg-[#172536] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div>
          <Logo testId="footer-logo" light />
          <p className="font-sub mt-5 max-w-xs leading-relaxed text-slate-200">YuktiCart finds the best savings path and calculates your highest saving. Every rupee matters.</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-4">
          {COLS.map(([title, links]) => (
            <div key={title} className="flex flex-col items-start gap-3.5">
              <p className="font-display text-[15px] font-bold">{title}</p>
              {links.map(([label, to]) => (
                to.includes("#")
                  ? <a key={label} href={to} data-testid={`footer-link-${slug(label)}`} className={link}>{label}</a>
                  : <Link key={label} to={to} data-testid={`footer-link-${slug(label)}`} className={link}>{label}</Link>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-slate-400">© {new Date().getFullYear()} YuktiCart · yukticart.com</div>
    </footer>
  );
}

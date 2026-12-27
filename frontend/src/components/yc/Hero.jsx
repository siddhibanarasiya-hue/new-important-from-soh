import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BrandSuggestions, exactBrand } from "./BrandSuggestions";
import { Search, PlayCircle, ArrowDown } from "lucide-react";
import SavingsReceipt from "./SavingsReceipt";
import { useApp } from "@/context/AppContext";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";

const DEFAULT_TITLE = "We do the math; You keep the savings.";
const DEFAULT_SUB = "YuktiCart stacks gift card discounts and cashback to find your smartest savings combination before checkout.";
const HIGHLIGHTS = ["You keep the savings", "Every rupee"];

const Title = ({ text: raw }) => {
  const text = raw.replace(/\*/g, "");
  const h = HIGHLIGHTS.find((x) => text.includes(x));
  if (!h) return text;
  const i = text.indexOf(h);
  return (<>{text.slice(0, i)}<span className="yc-hero-mark text-[#F7B282]">{h}</span>{text.slice(i + h.length)}</>);
};

export default function Hero() {
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const navigate = useNavigate();
  const { setCatalog } = useApp();
  const { banner, section, shown, brands } = useCatalog();
  const hero = banner("hero");
  const s = section("hero", { button_label: "How it works" });
  const submit = (e) => {
    e.preventDefault();
    const b = exactBrand(brands, q);
    if (b) navigate(`/brands/${b.slug}`);
    else setCatalog({ open: true, query: q.trim() });
  };

  return (
    <section id="top" data-testid="hero-section" className="yc-hero relative z-10 overflow-x-clip bg-[#111B30]">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {hero.image_url && <img data-testid="hero-banner-image" src={mediaSrc(hero.image_url)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
        <span className="yc-blob-a absolute -left-40 bottom-[-10rem] h-[32rem] w-[32rem] rounded-full bg-[#2A4F8A]/45 blur-[120px]" />
        <span className="yc-blob-b absolute -right-32 top-1/3 h-[30rem] w-[30rem] rounded-full bg-[#8A5A3C]/35 blur-[130px]" />
        <span className="yc-blob-c absolute left-1/3 -top-40 h-[24rem] w-[24rem] rounded-full bg-[#1E2E4D]/70 blur-[110px]" />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-36 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-40">
      <div className="yc-rise">
        <h1 data-testid="hero-tagline" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
          <Title text={hero.title || DEFAULT_TITLE} />
        </h1>
        <p data-testid="hero-subheadline" className="font-sub mt-6 max-w-xl text-lg leading-relaxed text-slate-300 sm:text-xl">
          {hero.subtitle || DEFAULT_SUB}
        </p>
        <form onSubmit={submit} className="keep-light relative mt-9 flex max-w-xl items-center gap-2 rounded-full border border-white/10 bg-white p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
          <BrandSuggestions brands={brands} q={q} open={focus} prefix="hero-search" onPick={(b) => navigate(`/brands/${b.slug}`)} />
          <Search className="ml-3 h-5 w-5 shrink-0 text-[#64748B]" />
          <input data-testid="hero-search-input" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} autoComplete="off"
            placeholder="Search Flipkart, Myntra, gift cards, sneakers..."
            className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-[#172536] outline-none placeholder:text-[#94A3B8]" />
          <button data-testid="hero-find-savings-button" type="submit"
            className="shrink-0 rounded-full bg-[#F7B282] px-5 py-3 text-sm font-bold text-[#172536] transition-colors hover:bg-[#F2A06A] sm:px-6">Find savings</button>
        </form>
        {shown("how-it-works") && <button type="button" data-testid="hero-how-it-works-btn" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
          className="yc-hero-ghost group mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#F7B282] hover:text-[#F7B282]">
          <PlayCircle className="h-4 w-4" /> {s.button_label}
          <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
        </button>}
      </div>
      <div id="region-receipt" className="p-2">
        <div data-testid="hero-receipt-tilt" className="rotate-[3deg] transition-transform duration-700 ease-out hover:rotate-[1deg]">
          <SavingsReceipt />
        </div>
      </div>
      </div>
    </section>
  );
}

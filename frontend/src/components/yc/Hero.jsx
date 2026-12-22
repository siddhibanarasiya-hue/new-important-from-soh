import { useState } from "react";
import { Search, PlayCircle, ArrowDown } from "lucide-react";
import SavingsReceipt from "./SavingsReceipt";
import { useApp } from "@/context/AppContext";
import { useCatalog } from "@/context/CatalogContext";
import { mediaSrc } from "@/lib/media";

const DEFAULT_TITLE = "Find the best savings path. Every rupee matters.";
const DEFAULT_SUB = "YuktiCart compares gift card discounts and cashback, then calculates the path that gives you the highest saving, before you pay.";

const Title = ({ text }) => {
  const i = text.indexOf("Every rupee");
  if (i < 0) return text;
  return (<>{text.slice(0, i)}<span className="relative isolate whitespace-nowrap text-[#F7B282]">Every rupee<span className="absolute inset-x-0 bottom-1 -z-10 h-3 bg-[#F7B282]/20" /></span>{text.slice(i + 11)}</>);
};

export default function Hero() {
  const [q, setQ] = useState("");
  const { setCatalog } = useApp();
  const { banner, section, shown } = useCatalog();
  const hero = banner("hero");
  const s = section("hero", { overline: "Best savings path, calculated", button_label: "How it works" });
  const submit = (e) => { e.preventDefault(); setCatalog({ open: true, query: q.trim() }); };

  return (
    <section id="top" data-testid="hero-section" className="relative overflow-hidden bg-[#111B30]">
      {hero.image_url && <img data-testid="hero-banner-image" src={mediaSrc(hero.image_url)} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25" />}
      <span aria-hidden className="pointer-events-none absolute -left-40 bottom-[-10rem] h-[32rem] w-[32rem] rounded-full bg-[#2A4F8A]/45 blur-[120px]" />
      <span aria-hidden className="pointer-events-none absolute -right-32 top-1/3 h-[30rem] w-[30rem] rounded-full bg-[#8A5A3C]/35 blur-[130px]" />
      <span aria-hidden className="pointer-events-none absolute left-1/3 -top-40 h-[24rem] w-[24rem] rounded-full bg-[#1E2E4D]/70 blur-[110px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-36 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-40">
      <div className="yc-rise">
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-[#F7B282]">{s.overline}</p>
        <h1 data-testid="hero-tagline" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
          <Title text={hero.title || DEFAULT_TITLE} />
        </h1>
        <p data-testid="hero-subheadline" className="mt-6 max-w-xl text-lg text-slate-300 sm:text-xl">
          {hero.subtitle || DEFAULT_SUB}
        </p>
        <p data-testid="hero-emotional-line" className="mt-4 font-display text-lg font-semibold text-white">Built for every rupee you worked hard for.</p>
        <form onSubmit={submit} className="mt-9 flex max-w-xl items-center gap-2 rounded-full border border-white/10 bg-white p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
          <Search className="ml-3 h-5 w-5 shrink-0 text-[#64748B]" />
          <input data-testid="hero-search-input" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search Flipkart, Myntra, gift cards, sneakers..."
            className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-[#172536] outline-none placeholder:text-[#94A3B8]" />
          <button data-testid="hero-find-savings-button" type="submit"
            className="shrink-0 rounded-full bg-[#F7B282] px-5 py-3 text-sm font-bold text-[#172536] transition-colors hover:bg-[#F2A06A] sm:px-6">Find savings</button>
        </form>
        {shown("how-it-works") && <button type="button" data-testid="hero-how-it-works-btn" onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
          className="group mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#F7B282] hover:text-[#F7B282]">
          <PlayCircle className="h-4 w-4" /> {s.button_label}
          <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
        </button>}
      </div>
      <div id="region-receipt" className="p-2">
        <SavingsReceipt />
      </div>
      </div>
    </section>
  );
}

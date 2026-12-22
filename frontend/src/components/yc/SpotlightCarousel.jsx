import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Sparkles, CreditCard, Crown, Landmark, UtensilsCrossed, Shirt } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { api } from "@/lib/api";
import BrandLogoSlot from "./BrandLogoSlot";
import { useCatalog } from "@/context/CatalogContext";

const OFFERS = [
  { key: "emergent", partner: "Emergent", value: "100%", unit: "cashback", line: "On Emergent, when you go via YuktiCart", tag: "Partner offer", I: Sparkles, bg: "#EEF6F1", accent: "#2E936A", link: "/brands/emergent", buy: "emergent" },
  { key: "sbi", partner: "SBI Cashback Card", value: "₹1,200", unit: "cashback", line: "When you get and use an SBI Cashback Card", tag: "Card offer", I: CreditCard, bg: "#FBF1E8", accent: "#F7B282" },
  { key: "timesprime", partner: "TimesPrime", value: "₹400", unit: "cashback", line: "On a TimesPrime membership", tag: "Membership", I: Crown, bg: "#F1F3F6", accent: "#172536", link: "/brands/timesprime", buy: "timesprime" },
  { key: "zet", partner: "Zet FD-based Credit Card", value: "Flat ₹2,500", unit: "cashback", line: "On FD funding above ₹50,000", tag: "Card offer", I: Landmark, bg: "#EEF6F1", accent: "#2E936A" },
  { key: "swiggy", partner: "Swiggy", value: "11%", unit: "saved", line: "6% off + 5% cashback, stacked", tag: "Stackable", I: UtensilsCrossed, bg: "#FBF1E8", accent: "#F7B282", buy: "swiggy", link: "/brands/swiggy" },
  { key: "myntra", partner: "Myntra", value: "13%", unit: "saved", line: "8% off + 5% cashback, stacked", tag: "Stackable", I: Shirt, bg: "#F1F3F6", accent: "#172536", buy: "myntra", link: "/brands/myntra" },
];

const OfferCard = ({ o, logo, onLogo }) => {
  return (
    <div data-testid={`spotlight-offer-${o.key}`} className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#E2DDD6] bg-white">
      <div className="keep-light relative h-36 overflow-hidden p-3 sm:h-52 sm:p-6" style={{ background: o.bg }}>
        <span className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/70" />
        <span className="absolute -bottom-16 left-1/3 h-32 w-32 rounded-full border-[14px] border-white/60" />
        <span className="absolute bottom-0 left-0 top-0 w-1.5" style={{ background: o.accent }} />
        <div className="relative flex items-center justify-between">
          <BrandLogoSlot brandKey={o.key} version={logo} fallbackSrc={o.catalogLogo} onUploaded={onLogo} Icon={o.I} />
          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold sm:px-3 sm:py-1 sm:text-xs text-[#172536]">{o.tag}</span>
        </div>
        <div className="relative mt-4 sm:mt-7">
          <p className="font-display text-2xl sm:text-5xl font-extrabold leading-none tracking-tight text-[#172536]">{o.value}</p>
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#2E936A] sm:text-sm">{o.unit}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-6">
        <p className="font-display text-sm sm:text-xl font-bold text-[#172536]">{o.partner}</p>
        <p className="mt-1 text-[11px] text-[#475569] sm:text-sm">{o.line}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3 sm:pt-5">
          {o.link ? <Link to={o.link} data-testid={`spotlight-view-${o.key}`} className="text-xs font-semibold text-[#172536] hover:underline sm:text-sm">View offer →</Link>
            : <span className="text-[10px] text-[#64748B] sm:text-xs">Terms shared at launch</span>}
          {o.buy ? (
            <Link to={o.link} data-testid={`spotlight-grab-deal-${o.key}`}
              className="rounded-full bg-[#172536] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#22364d] sm:px-4 sm:py-2 sm:text-sm">Grab Deal</Link>
          ) : <span className="rounded-full bg-[#F7B282]/40 px-2 py-1 text-[10px] font-semibold sm:px-3 sm:py-1.5 sm:text-xs text-[#172536]">Going live soon</span>}
        </div>
      </div>
    </div>
  );
};

const withCatalog = (o, brand) => {
  if (!brand) return o;
  const live = o.unit !== "saved" ? {} : brand.stackable ? { value: `${brand.gc + brand.cb}%`, line: `${brand.gc}% off + ${brand.cb}% cashback, stacked` }
    : { value: `${Math.max(brand.gc, brand.cb)}%`, line: `${brand.gc}% off or ${brand.cb}% cashback, one at a time`, tag: "Best offer" };
  return { ...o, ...live, catalogLogo: brand.logo };
};

export default function SpotlightCarousel() {
  const { brandBySlug } = useCatalog();
  const [emb, setEmb] = useState(null);
  const [paused, setPaused] = useState(false);
  const [logos, setLogos] = useState({});

  useEffect(() => { api.get("/brand-logos").then((r) => setLogos(r.data)).catch(() => {}); }, []);

  useEffect(() => {
    if (!emb || paused) return;
    const t = setInterval(() => emb.scrollNext(), 5000);
    return () => clearInterval(t);
  }, [emb, paused]);

  const arrow = "absolute top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 sm:h-12 sm:w-12 place-items-center rounded-full border border-[#E2DDD6] bg-white text-[#172536] shadow-[0_10px_30px_-10px_rgba(23,37,54,0.35)] transition-colors hover:bg-[#172536] hover:text-white";
  return (
    <section id="spotlight" data-testid="brand-spotlight-section" className="scroll-mt-24 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <p className="overline">Brand Spotlight</p>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Top deals right now</h2>
        <p className="mt-3 max-w-2xl text-base text-[#475569]">Partner offers and the biggest stacked savings, in one place.</p>
        <div className="relative mt-10 sm:px-14" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <button data-testid="spotlight-prev" onClick={() => emb?.scrollPrev()} className={`${arrow} -left-3 sm:left-0`} aria-label="Previous offer"><ChevronLeft className="h-5 w-5" /></button>
          <Carousel setApi={setEmb} opts={{ loop: true, align: "start", duration: 30 }}>
            <CarouselContent className="-ml-3 sm:-ml-6">
              {OFFERS.map((x) => withCatalog(x, brandBySlug(x.key))).map((o) => <CarouselItem key={o.key} className="basis-1/2 pl-3 sm:pl-6 lg:basis-1/3"><OfferCard o={o} logo={logos[o.key]} onLogo={(k, v) => setLogos((l) => ({ ...l, [k]: v }))} /></CarouselItem>)}
            </CarouselContent>
          </Carousel>
          <button data-testid="spotlight-next" onClick={() => emb?.scrollNext()} className={`${arrow} -right-3 sm:right-0`} aria-label="Next offer"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
    </section>
  );
}

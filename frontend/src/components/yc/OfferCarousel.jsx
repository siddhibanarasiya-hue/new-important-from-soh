import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { FEATURED, brandBySlug, calc, inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";
import { StackPill } from "./Logo";
import { GiftCardArt } from "./GiftCardArt";

const Row = ({ k, v, cls = "" }) => (
  <div className="flex justify-between gap-1 text-[11px] sm:text-sm"><span className="text-[#64748B]">{k}</span><span className={`font-semibold tabular-nums ${cls}`}>{v}</span></div>
);

const OfferCard = ({ slug }) => {
  const { openBuy } = useApp();
  const b = brandBySlug(slug);
  const face = b.denoms.includes(2000) ? 2000 : b.denoms[1];
  const r = calc(face, b.gc, b.cb, b.stackable);
  return (
    <div data-testid={`featured-card-${slug}`} className="overflow-hidden rounded-3xl border border-[#E2DDD6] bg-white">
      <div className="relative p-3 pb-0">
        <GiftCardArt brand={b} className="h-24 sm:h-36" />
        <span className="absolute left-4 top-4 sm:left-5 sm:top-5"><StackPill stackable={b.stackable} /></span>
      </div>
      <div className="space-y-1.5 p-3 sm:space-y-2 sm:p-5">
        <div className="flex items-baseline justify-between"><p className="truncate font-display text-sm font-bold text-[#172536] sm:text-lg">{b.name}</p><span className="hidden text-xs sm:inline text-[#64748B]">{b.category}</span></div>
        <Row k="Price" v={inr(face)} cls="text-[#172536]" />
        <Row k={`Gift card ${b.gc}%`} v={`- ${inr(r.discount)}`} cls="text-[#172536]" />
        <Row k={`Cashback ${b.cb}%`} v={b.stackable ? `- ${inr(r.cashback)}` : "Not stacked"} cls="text-[#2E936A]" />
        <div className="flex items-center justify-between border-t border-dashed border-[#E2DDD6] pt-3">
          <span className="text-[11px] font-medium text-[#172536] sm:text-sm">Effective</span>
          <span className="font-display text-base sm:text-xl font-bold text-[#172536]">{inr(r.effective)}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="rounded-full bg-[#F7B282] px-2 py-0.5 text-[10px] font-bold sm:px-3 sm:py-1 sm:text-xs text-[#172536]">Save {inr(r.saved)}</span>
          <button data-testid={`featured-buy-${slug}`} onClick={() => openBuy(b, face)}
            className="rounded-full bg-[#172536] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#22364d] sm:px-4 sm:py-2 sm:text-sm">Buy Gift Card</button>
        </div>
      </div>
    </div>
  );
};

export default function OfferCarousel() {
  const [emb, setEmb] = useState(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!emb || paused) return;
    const t = setInterval(() => emb.scrollNext(), 4500);
    return () => clearInterval(t);
  }, [emb, paused]);

  const arrow = "grid h-11 w-11 place-items-center rounded-full border border-[#E2DDD6] bg-white text-[#172536] transition-colors hover:bg-[#172536] hover:text-white";
  return (
    <section id="offers" className="scroll-mt-24 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8" data-testid="featured-brands-carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="overline">Cashback + gift card offers</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">Offers with the full math</h2>
            <p className="mt-3 max-w-2xl text-base text-[#475569]">Each card shows the gift card discount, the cashback and the price you effectively pay.</p>
          </div>
          <div className="flex gap-2">
            <button data-testid="featured-prev" onClick={() => emb?.scrollPrev()} className={arrow} aria-label="Previous"><ChevronLeft className="h-5 w-5" /></button>
            <button data-testid="featured-next" onClick={() => emb?.scrollNext()} className={arrow} aria-label="Next"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
        <Carousel setApi={setEmb} opts={{ loop: true, align: "start", duration: 32 }} className="mt-10">
          <CarouselContent className="-ml-3 sm:-ml-5">
            {FEATURED.map((slug) => (
              <CarouselItem key={slug} className="basis-1/2 pl-3 sm:pl-5 lg:basis-1/3 xl:basis-1/4"><OfferCard slug={slug} /></CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  );
}

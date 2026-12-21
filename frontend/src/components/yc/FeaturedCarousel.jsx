import { useEffect, useState } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { FEATURED, brandBySlug, calc, inr } from "@/data/brands";
import { BrandMark, StackPill } from "./Logo";
import { useApp } from "@/context/AppContext";

export default function FeaturedCarousel() {
  const [emb, setEmb] = useState(null);
  const [paused, setPaused] = useState(false);
  const { openBuy } = useApp();

  useEffect(() => {
    if (!emb || paused) return;
    const t = setInterval(() => emb.scrollNext(), 4000);
    return () => clearInterval(t);
  }, [emb, paused]);

  return (
    <div data-testid="featured-brands-carousel" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="mb-5 flex items-end justify-between">
        <h3 className="font-display text-xl font-bold text-[#172536] sm:text-2xl">Featured this week</h3>
        <div className="flex gap-2 pr-1">
          <button data-testid="featured-prev" onClick={() => emb?.scrollPrev()} className="grid h-10 w-10 place-items-center rounded-full border border-[#E2DDD6] bg-white text-[#172536] hover:border-[#172536]" aria-label="Previous">‹</button>
          <button data-testid="featured-next" onClick={() => emb?.scrollNext()} className="grid h-10 w-10 place-items-center rounded-full border border-[#E2DDD6] bg-white text-[#172536] hover:border-[#172536]" aria-label="Next">›</button>
        </div>
      </div>
      <Carousel setApi={setEmb} opts={{ loop: true, align: "start", duration: 32 }}>
        <CarouselContent className="-ml-4">
          {FEATURED.map((slug) => {
            const b = brandBySlug(slug);
            const r = calc(1000, b.gc, b.cb, b.stackable);
            return (
              <CarouselItem key={slug} className="basis-[85%] pl-4 sm:basis-1/2 lg:basis-1/3">
                <div data-testid={`featured-card-${slug}`} className="flex h-full flex-col justify-between rounded-3xl p-6" style={{ background: `${b.color}14` }}>
                  <div className="flex items-center justify-between">
                    <BrandMark brand={b} size="lg" />
                    <StackPill stackable={b.stackable} />
                  </div>
                  <div className="mt-6">
                    <p className="font-display text-2xl font-bold text-[#172536]">{b.name}</p>
                    <p className="mt-1 text-sm text-[#475569]">On a ₹1,000 card you save <b className="text-[#172536]">{inr(r.saved)}</b></p>
                  </div>
                  <button data-testid={`featured-buy-${slug}`} onClick={() => openBuy(b, 1000)}
                    className="mt-6 self-start rounded-full bg-[#172536] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#22364d]">Buy Gift Card</button>
                </div>
              </CarouselItem>
            );
          })}
        </CarouselContent>
        <CarouselPrevious className="hidden" />
        <CarouselNext className="hidden" />
      </Carousel>
    </div>
  );
}

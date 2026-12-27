import { useEffect, useState } from "react";
import { Star, MessageSquarePlus } from "lucide-react";
import { api } from "@/lib/api";
import { useCatalog } from "@/context/CatalogContext";
import { useApp, regionClass } from "@/context/AppContext";

const SHOPPER_REVIEWS = [
  { id: "r1", rating: 5, title: "I wish I'd found this earlier.", comment: "I was going to shop anyway, so I thought I'd give the gift card thing a try. Got it at a discount and earned cashback too. Definitely checking here before my next order.", by: "A happy shopper" },
  { id: "r2", rating: 5, title: "The savings are actually adding up.", comment: "At first I thought the discounts wouldn't make much of a difference, but even saving a little on things I already buy feels nice. It's become part of my shopping routine.", by: "A regular shopper" },
  { id: "r3", rating: 5, title: "My favourite brands, just cheaper.", comment: "I don't really like spending time looking for coupons everywhere. Having gift card deals and cashback in one place makes things so much easier.", by: "A customer" },
  { id: "r4", rating: 5, title: "Didn't think I'd care about cashback this much.", comment: "It's honestly a nice feeling when you see some money come back after shopping. Nothing complicated, just a little extra benefit on purchases I'd make anyway.", by: "A happy shopper" },
  { id: "r5", rating: 5, title: "It's the little things, honestly.", comment: "Bought a gift card for a friend's birthday and ended up saving on it. Now I'm wondering why I've been buying gift cards at full price all this time.", by: "A customer" },
];

export const Stars = ({ n }) => (
  <div className="flex gap-0.5">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= n ? "fill-[#F7B282] text-[#F7B282]" : "text-slate-200"}`} />)}</div>
);

const ReviewCard = ({ r, pending }) => (
  <div data-testid={`review-card-${r.id}`} className="flex w-full flex-col rounded-3xl border border-[#E2DDD6] bg-white p-4 sm:p-6">
    {r.title && <p data-testid={`review-title-${r.id}`} className="mb-3 font-display text-base font-bold leading-snug text-[#172536] sm:text-lg">“{r.title}”</p>}
    <div className="flex items-center justify-between">
      <Stars n={r.rating} />
      {pending ? <span data-testid="review-pending-badge" className="rounded-full bg-[#F7B282]/40 px-2.5 py-1 text-xs font-semibold text-[#172536]">Pending approval</span>
        : r.store && <span className="rounded-full bg-[#FAF6F1] px-2.5 py-1 text-xs font-medium text-[#64748B]">{r.store}</span>}
    </div>
    <p className="font-sub mt-3 flex-1 text-xs leading-relaxed sm:mt-4 sm:text-[15px] text-[#172536]">“{r.comment}”</p>
    {r.savings && <p className="mt-4 text-sm font-bold text-[#2E936A]">{r.savings}</p>}
    <p className="mt-3 text-sm text-[#64748B]">{r.by ? `— ${r.by}` : `${r.name}${r.city ? ` · ${r.city}` : ""}`}</p>
  </div>
);

export default function Reviews() {
  const { openReview, region, user, reviewsVersion } = useApp();
  const s = useCatalog().section("reviews", { overline: "Kind words", title: "Don't Just Take Our Word for It.", subtitle: "", button_label: "Leave a review" });
  const items = SHOPPER_REVIEWS;
  const [mine, setMine] = useState([]);

  useEffect(() => {
    if (!user) return setMine([]);
    api.get("/reviews/mine").then((r) => setMine(r.data.filter((x) => x.status === "pending"))).catch(() => {});
  }, [user, reviewsVersion]);

  const base = items.length ? Array.from({ length: Math.ceil(8 / items.length) }, () => items).flat() : [];
  const loop = [...base, ...base];

  return (
    <section id="reviews" className="scroll-mt-24 bg-white/60 py-14 sm:py-20">
      <div id="region-reviews" className={`${regionClass(region, "reviews")} mx-auto max-w-7xl px-5 py-2 sm:px-8`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="overline">{s.overline}</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">{s.title}</h2>
            {s.subtitle && <p className="mt-3 max-w-2xl text-base text-[#475569]">{s.subtitle}</p>}
          </div>
          <button data-testid="reviews-section-leave-review-btn" onClick={openReview}
            className="inline-flex items-center gap-2 rounded-full bg-[#172536] px-5 py-3 text-sm font-semibold text-white hover:bg-[#22364d]">
            <MessageSquarePlus className="h-4 w-4" /> {s.button_label}
          </button>
        </div>
        {mine.length > 0 && (
          <div data-testid="my-pending-reviews" className="mt-8">
            <p className="mb-3 text-sm font-semibold text-[#172536]">Your reviews waiting for approval</p>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{mine.map((r) => <ReviewCard key={r.id} r={r} pending />)}</div>
          </div>
        )}
        <div data-testid="reviews-grid" className="yc-ticker yc-ticker-slow relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
          <div className="yc-ticker-track items-stretch py-2">
            {loop.map((r, i) => <div key={`${r.id}-${i}`} className="mr-3 flex w-[240px] shrink-0 sm:mr-5 sm:w-[340px]">{<ReviewCard r={r} />}</div>)}
          </div>
        </div>
      </div>
    </section>
  );
}

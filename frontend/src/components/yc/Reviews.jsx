import { useEffect, useState } from "react";
import { Star, MessageSquarePlus } from "lucide-react";
import { api } from "@/lib/api";
import { useApp, regionClass } from "@/context/AppContext";
import AdminModeration from "./AdminModeration";

export const Stars = ({ n }) => (
  <div className="flex gap-0.5">{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`h-4 w-4 ${i <= n ? "fill-[#F7B282] text-[#F7B282]" : "text-slate-200"}`} />)}</div>
);

const ReviewCard = ({ r, pending }) => (
  <div data-testid={`review-card-${r.id}`} className="flex flex-col rounded-3xl border border-[#E2DDD6] bg-white p-6">
    <div className="flex items-center justify-between">
      <Stars n={r.rating} />
      {pending ? <span data-testid="review-pending-badge" className="rounded-full bg-[#FFF1E6] px-2.5 py-1 text-xs font-semibold text-[#B45309]">Pending approval</span>
        : <span className="rounded-full bg-[#FAF6F1] px-2.5 py-1 text-xs font-medium text-[#64748B]">{r.store}</span>}
    </div>
    <p className="mt-4 flex-1 text-[15px] leading-relaxed text-[#172536]">“{r.comment}”</p>
    {r.savings && <p className="mt-4 text-sm font-bold text-[#2E936A]">{r.savings}</p>}
    <p className="mt-3 text-sm text-[#64748B]">{r.name}{r.city ? ` · ${r.city}` : ""}</p>
  </div>
);

export default function Reviews() {
  const { openReview, region, user, reviewsVersion } = useApp();
  const [items, setItems] = useState([]);
  const [mine, setMine] = useState([]);

  useEffect(() => { api.get("/reviews").then((r) => setItems(r.data)).catch(() => {}); }, [reviewsVersion]);
  useEffect(() => {
    if (!user) return setMine([]);
    api.get("/reviews/mine").then((r) => setMine(r.data.filter((x) => x.status === "pending"))).catch(() => {});
  }, [user, reviewsVersion]);

  return (
    <section id="reviews" className="scroll-mt-24 bg-white/60 py-20">
      <div id="region-reviews" className={`${regionClass(region, "reviews")} mx-auto max-w-7xl px-5 py-2 sm:px-8`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2E936A]">Reviews</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#172536] sm:text-4xl lg:text-[42px]">In Our Shoppers' Words</h2>
          </div>
          <button data-testid="reviews-section-leave-review-btn" onClick={openReview}
            className="inline-flex items-center gap-2 rounded-full bg-[#172536] px-5 py-3 text-sm font-semibold text-white hover:bg-[#22364d]">
            <MessageSquarePlus className="h-4 w-4" /> Leave a review
          </button>
        </div>
        {mine.length > 0 && (
          <div data-testid="my-pending-reviews" className="mt-8">
            <p className="mb-3 text-sm font-semibold text-[#172536]">Your reviews waiting for approval</p>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{mine.map((r) => <ReviewCard key={r.id} r={r} pending />)}</div>
          </div>
        )}
        <div data-testid="reviews-grid" className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((r) => <ReviewCard key={r.id} r={r} />)}
        </div>
        {user?.is_admin && <AdminModeration />}
      </div>
    </section>
  );
}

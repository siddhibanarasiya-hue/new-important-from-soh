import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCatalog } from "@/context/CatalogContext";
import { api, errMsg } from "@/lib/api";
import { useApp } from "@/context/AppContext";

const EMPTY = { name: "", city: "", store: "", rating: 5, savings: "", comment: "" };
const field = "w-full rounded-xl border border-[#E2DDD6] px-3.5 py-2.5 text-sm text-[#172536] outline-none focus:border-[#172536]";

export default function ReviewDialog() {
  const { brands: BRANDS } = useCatalog();
  const { reviewOpen, setReviewOpen, bumpReviews } = useApp();
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/reviews", f);
      toast.success("Thank you! Your review will appear after approval.");
      setF(EMPTY); setReviewOpen(false); bumpReviews();
    } catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };

  return (
    <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
      <DialogContent data-testid="review-dialog" className="max-h-[92vh] max-w-lg overflow-y-auto rounded-3xl bg-white p-7">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-bold text-[#172536]">Leave a review</DialogTitle>
          <DialogDescription className="text-[#64748B]">Share how you saved. Reviews are published after a quick check.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex gap-1" data-testid="review-rating">
            {[1, 2, 3, 4, 5].map((i) => (
              <button type="button" key={i} data-testid={`review-star-${i}`} onClick={() => setF({ ...f, rating: i })} aria-label={`${i} stars`}>
                <Star className={`h-7 w-7 transition-colors ${i <= f.rating ? "fill-[#F7B282] text-[#F7B282]" : "text-slate-200"}`} />
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input data-testid="review-name-input" required minLength={2} placeholder="Your name" value={f.name} onChange={set("name")} className={field} />
            <input data-testid="review-city-input" placeholder="City" value={f.city} onChange={set("city")} className={field} />
          </div>
          <Select value={f.store} onValueChange={(v) => setF({ ...f, store: v })}>
            <SelectTrigger data-testid="review-store-select" className="h-11 rounded-xl"><SelectValue placeholder="Which store?" /></SelectTrigger>
            <SelectContent>{BRANDS.map((b) => <SelectItem key={b.slug} value={b.name}>{b.name}</SelectItem>)}</SelectContent>
          </Select>
          <input data-testid="review-savings-input" placeholder="What you saved (e.g. ₹400 on groceries)" value={f.savings} onChange={set("savings")} className={field} />
          <textarea data-testid="review-comment-input" required minLength={10} rows={4} placeholder="Tell other shoppers about your experience (min 10 characters)"
            value={f.comment} onChange={set("comment")} className={field} />
          <button data-testid="review-submit-btn" disabled={busy || !f.store}
            className="w-full rounded-full bg-[#172536] py-3.5 text-sm font-semibold text-white disabled:opacity-50">Submit review</button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

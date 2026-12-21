import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { Stars } from "./Reviews";

export default function AdminModeration() {
  const { reviewsVersion, bumpReviews } = useApp();
  const [items, setItems] = useState([]);

  useEffect(() => { api.get("/admin/reviews").then((r) => setItems(r.data)).catch(() => {}); }, [reviewsVersion]);

  const act = async (id, action) => {
    try {
      await api.post(`/admin/reviews/${id}/${action}`);
      toast.success(action === "approve" ? "Review approved and published" : "Review rejected");
      bumpReviews();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div data-testid="admin-moderation-panel" className="mt-10 rounded-3xl border-2 border-dashed border-[#F7B282] bg-white p-6">
      <p className="font-display text-lg font-bold text-[#172536]">Admin · Reviews waiting for approval ({items.length})</p>
      {items.length === 0 && <p className="mt-2 text-sm text-[#64748B]">Nothing to review right now.</p>}
      <div className="mt-4 space-y-3">
        {items.map((r) => (
          <div key={r.id} data-testid={`admin-review-${r.id}`} className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-[#FAF6F1] p-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3"><Stars n={r.rating} /><span className="text-xs text-[#64748B]">{r.store} · {r.name} · +91 {r.user_phone}</span></div>
              <p className="mt-2 text-sm text-[#172536]">{r.comment}</p>
            </div>
            <div className="flex gap-2">
              <button data-testid={`admin-approve-${r.id}`} onClick={() => act(r.id, "approve")} className="rounded-full bg-[#2E936A] px-4 py-2 text-xs font-semibold text-white">Approve</button>
              <button data-testid={`admin-reject-${r.id}`} onClick={() => act(r.id, "reject")} className="rounded-full border border-[#E2DDD6] bg-white px-4 py-2 text-xs font-semibold text-[#475569]">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

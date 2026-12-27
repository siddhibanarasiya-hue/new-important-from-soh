import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { inr } from "@/data/brands";

const FILTERS = [["Under review", "Under review"], ["Approved", "Approved"], ["Rejected", "Rejected"], ["", "All"]];
const pill = (s) => (s === "Approved" ? "bg-[#E8F5EF] text-[#2E936A]" : s === "Rejected" ? "bg-slate-100 text-[#64748B]" : "bg-[#F7B282]/40 text-[#172536]");

export default function OrderClaimsAdmin() {
  const [status, setStatus] = useState("Under review");
  const [items, setItems] = useState([]);
  const [v, setV] = useState(0);

  useEffect(() => {
    api.get("/admin/order-claims", { params: status ? { status } : {} }).then((r) => setItems(r.data)).catch((e) => toast.error(errMsg(e)));
  }, [status, v]);

  const act = async (id, action) => {
    try {
      await api.post(`/admin/order-claims/${id}/${action}`);
      toast.success(action === "approve" ? "Claim approved" : "Claim rejected");
      setV((x) => x + 1);
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div data-testid="admin-claims-tab">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map(([val, label]) => (
          <button key={label} data-testid={`admin-claims-filter-${label.toLowerCase().replace(" ", "-")}`} onClick={() => setStatus(val)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${status === val ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] bg-white text-[#475569] hover:text-[#172536]"}`}>{label}</button>
        ))}
      </div>
      <div className="mt-4 space-y-2.5">
        {items.length === 0 && <p data-testid="admin-claims-empty" className="rounded-2xl border border-[#E2DDD6] bg-white p-6 text-sm text-[#64748B]">No claims here.</p>}
        {items.map((c) => (
          <div key={c.id} data-testid={`admin-claim-${c.id}`} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2DDD6] bg-white p-4">
            <div className="min-w-0">
              <p className="font-display font-bold text-[#172536]">{c.store} · {inr(c.amount)}</p>
              <p className="text-xs text-[#64748B]">Order ID {c.order_id} · +91 {c.user_phone} · {new Date(c.created_at).toLocaleDateString("en-IN")}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${pill(c.status)}`}>{c.status}</span>
              {c.status === "Under review" && (
                <>
                  <button data-testid={`admin-claim-approve-${c.id}`} onClick={() => act(c.id, "approve")} className="rounded-full bg-[#2E936A] px-4 py-2 text-xs font-semibold text-white">Approve</button>
                  <button data-testid={`admin-claim-reject-${c.id}`} onClick={() => act(c.id, "reject")} className="rounded-full border border-[#E2DDD6] bg-white px-4 py-2 text-xs font-semibold text-[#475569]">Reject</button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState } from "react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCatalog } from "@/context/CatalogContext";
import { api, errMsg } from "@/lib/api";
import { useApp } from "@/context/AppContext";

const field = "w-full rounded-xl border border-[#E2DDD6] bg-white px-3.5 py-2.5 text-sm text-[#172536] outline-none focus:border-[#172536]";

export default function OrderClaimForm() {
  const { brands: BRANDS } = useCatalog();
  const { bumpWallet } = useApp();
  const [f, setF] = useState({ store: "", order_id: "", amount: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/wallet/order-claims", { ...f, amount: Number(f.amount) });
      toast.success("Order ID submitted. We'll match it to your cashback.");
      setF({ store: "", order_id: "", amount: "" });
      bumpWallet();
    } catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} data-testid="order-claim-form" className="space-y-3 rounded-2xl bg-white p-4">
      <p className="text-sm font-semibold text-[#172536]">Cashback not tracked? Add your Order ID</p>
      <Select value={f.store} onValueChange={(v) => setF({ ...f, store: v })}>
        <SelectTrigger data-testid="order-claim-store-select" className="h-11 rounded-xl"><SelectValue placeholder="Store" /></SelectTrigger>
        <SelectContent>{BRANDS.map((b) => <SelectItem key={b.slug} value={b.name}>{b.name}</SelectItem>)}</SelectContent>
      </Select>
      <input data-testid="order-claim-id-input" required minLength={4} placeholder="Order ID" value={f.order_id} onChange={(e) => setF({ ...f, order_id: e.target.value })} className={field} />
      <input data-testid="order-claim-amount-input" required type="number" min="1" placeholder="Order amount (₹)" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} className={field} />
      <button data-testid="order-claim-submit-btn" disabled={busy || !f.store} className="w-full rounded-full bg-[#172536] py-3 text-sm font-semibold text-white disabled:opacity-50">Submit Order ID</button>
    </form>
  );
}

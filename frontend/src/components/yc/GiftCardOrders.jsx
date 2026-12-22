import { useState } from "react";
import { Eye, EyeOff, Copy, Gift } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { brandBySlug, BRANDS, inr } from "@/data/brands";
import { useCatalog } from "@/context/CatalogContext";
import { GiftCardArt } from "./GiftCardArt";

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const brandFor = (name) => BRANDS.find((b) => b.name === name) || brandBySlug("myntra");

const copy = (text, label) => navigator.clipboard?.writeText(text).then(() => toast.success(`${label} copied`), () => toast.error("Could not copy"));

const Field = ({ label, value, testId, secret }) => {
  const [show, setShow] = useState(!secret);
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF6F1] px-4 py-3">
      <div className="min-w-0"><p className="text-xs text-[#64748B]">{label}</p>
        <p data-testid={testId} className="font-receipt text-base font-bold tracking-wider text-[#172536]">{show ? value : "••••••"}</p></div>
      <div className="flex gap-1">
        {secret && <button data-testid={`${testId}-toggle`} onClick={() => setShow(!show)} aria-label="Show or hide" className="rounded-full p-2 text-[#475569] hover:bg-white">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>}
        <button data-testid={`${testId}-copy`} onClick={() => copy(value.replace(/\s/g, ""), label)} aria-label={`Copy ${label}`} className="rounded-full p-2 text-[#475569] hover:bg-white"><Copy className="h-4 w-4" /></button>
      </div>
    </div>
  );
};

const CardDialog = ({ order, onClose }) => {
  const { brands } = useCatalog();
  const base = brandFor(order?.brand);
  const art = brands.find((b) => b.name === order?.brand || b.slug === base.slug) || base;
  return (
  <Dialog open={!!order} onOpenChange={(o) => !o && onClose()}>
    {order && (
      <DialogContent data-testid="giftcard-order-dialog" className="max-w-md rounded-3xl bg-white p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-bold text-[#172536]">{order.brand} gift card</DialogTitle>
          <DialogDescription className="text-[#64748B]">Order {order.order_ref} · {fmtDate(order.created_at)}</DialogDescription>
        </DialogHeader>
        <GiftCardArt brand={art} className="h-32 rounded-3xl" />
        <div className="grid grid-cols-3 gap-2 text-sm">
          <div><p className="text-xs text-[#64748B]">Value</p><p className="font-semibold text-[#172536]">{inr(order.face_value)}</p></div>
          <div><p className="text-xs text-[#64748B]">You paid</p><p className="font-semibold text-[#172536]">{inr(order.paid)}</p></div>
          <div><p className="text-xs text-[#64748B]">Cashback</p><p className="font-semibold text-[#2E936A]">+{inr(order.cashback)}</p></div>
        </div>
        {order.card_number ? (
          <div className="space-y-2">
            <Field label="Card number" value={order.card_number} testId="giftcard-order-number" />
            <Field label="PIN" value={order.pin} testId="giftcard-order-pin" secret />
            <p className="text-xs text-[#64748B]">Valid till {fmtDate(order.valid_till)}</p>
          </div>
        ) : (
          <p data-testid="giftcard-order-pending" className="rounded-2xl bg-[#F7B282]/30 p-4 text-sm text-[#172536]">Your card number and PIN will appear here once live Pine Labs issuance goes live.</p>
        )}
        {order.preview && <p className="text-xs text-[#64748B]">Preview sample order. Real gift cards are issued at launch.</p>}
      </DialogContent>
    )}
  </Dialog>
  );
};

export default function GiftCardOrders({ orders = [] }) {
  const [open, setOpen] = useState(null);
  return (
    <section data-testid="wallet-orders-panel" className="rounded-[2rem] border border-[#E2DDD6] bg-white p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-[#172536]">My gift card orders</h2>
      <div className="mt-4">
        {orders.length === 0 ? <p className="rounded-2xl bg-[#FAF6F1] p-5 text-sm text-[#64748B]">No gift card orders yet.</p> : (
          <div className="divide-y divide-[#F1ECE5]">
            {orders.map((o) => (
              <div key={o.id} data-testid={`wallet-order-${o.id}`} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FAF6F1] text-[#172536]"><Gift className="h-5 w-5" /></span>
                  <div className="min-w-0"><p className="truncate font-semibold text-[#172536]">{o.brand} · {inr(o.face_value)}</p>
                    <p className="truncate text-xs text-[#64748B]">{fmtDate(o.created_at)} · Paid {inr(o.paid)} · {o.order_ref}</p></div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`hidden whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline ${o.status === "Delivered" ? "bg-[#E8F5EF] text-[#2E936A]" : "bg-[#F7B282]/40 text-[#172536]"}`}>{o.status}</span>
                  <button data-testid={`wallet-order-view-${o.id}`} onClick={() => setOpen(o)} className="rounded-full bg-[#172536] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#22364d]">View card</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <CardDialog order={open} onClose={() => setOpen(null)} />
    </section>
  );
}

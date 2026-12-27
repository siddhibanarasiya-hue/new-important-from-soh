import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingCart, Timer, Ban, Tag, MousePointerClick, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { trackingTime, CONFIRMATION_DAYS } from "@/data/brands";

export const CASHBACK_STEPS = [
  { I: ShoppingCart, t: "Empty your cart first", d: "Remove items already in your cart. Add items only after you tap Get cashback now." },
  { I: MousePointerClick, t: "Start from YuktiCart", d: "Open the store through our button in the same browser, so the visit is tracked." },
  { I: Timer, t: "Finish within 30 minutes", d: "Complete the transaction in one go, within 30 minutes of clicking." },
  { I: Ban, t: "No coupon, deal or gift card sites", d: "Do not visit any other coupon, discount, cashback or gift card site in between." },
  { I: Tag, t: "Only coupons shown on YuktiCart", d: "Using outside coupon codes can cancel cashback." },
];

export default function CashbackDialog({ brand, cb, open, onOpenChange }) {
  const [agree, setAgree] = useState(false);
  const nav = useNavigate();
  const go = () => {
    setAgree(false);
    onOpenChange(false);
    if (brand.trackier_url) { nav(`/go/${brand.slug}`); return; }
    toast.success(`Tracked ${brand.name} visits go live at launch. Your up to ${cb}% cashback rate is noted.`);
  };
  return (
    <Dialog open={open} onOpenChange={(o) => { setAgree(false); onOpenChange(o); }}>
      <DialogContent data-testid="cashback-dialog" className="max-h-[92vh] max-w-lg overflow-y-auto rounded-3xl bg-white p-6">
        <DialogHeader className="text-left">
          <DialogTitle className="font-display text-2xl font-bold text-[#172536]">Before you shop at {brand.name}</DialogTitle>
          <DialogDescription className="text-[#64748B]">Follow these steps so your up to {cb}% cashback is tracked.</DialogDescription>
        </DialogHeader>
        <ol className="space-y-2">
          {CASHBACK_STEPS.map(({ I, t, d }, i) => (
            <li key={t} className="flex gap-3 rounded-2xl bg-[#FAF6F1] p-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#172536]"><I className="h-4 w-4" /></span>
              <div><p className="text-sm font-semibold text-[#172536]">{i + 1}. {t}</p><p className="text-xs text-[#475569]">{d}</p></div>
            </li>
          ))}
        </ol>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-2xl border border-[#E2DDD6] p-3"><p className="text-xs text-[#64748B]">Tracks in</p><p className="font-semibold text-[#172536]">{trackingTime(brand.slug)}</p></div>
          <div className="rounded-2xl border border-[#E2DDD6] p-3"><p className="text-xs text-[#64748B]">Confirms in</p><p className="font-semibold text-[#172536]">{CONFIRMATION_DAYS} days</p></div>
        </div>
        <p className="flex gap-2 text-xs text-[#64748B]"><ShieldAlert className="h-4 w-4 shrink-0 text-[#A0552B]" />Actual cashback approval and amount depend on the retailer's reports.</p>
        <label className="flex items-center gap-2 text-sm text-[#172536]">
          <Checkbox data-testid="cashback-agree-checkbox" checked={agree} onCheckedChange={(v) => setAgree(!!v)} />I have read the steps and the retailer terms
        </label>
        <button data-testid="cashback-continue-btn" disabled={!agree} onClick={go}
          className="w-full rounded-full bg-[#172536] py-3.5 text-sm font-semibold text-white disabled:opacity-40">Continue to {brand.name}</button>
      </DialogContent>
    </Dialog>
  );
}

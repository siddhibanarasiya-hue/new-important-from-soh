import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { api, errMsg } from "@/lib/api";
import { inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";
import OrderClaimForm from "./OrderClaimForm";

const StatusPill = ({ s }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s === "Confirmed" ? "bg-[#E8F5EF] text-[#2E936A]" : "bg-[#F7B282]/40 text-[#172536]"}`}>{s}</span>
);

const Item = ({ title, sub, right, testId }) => (
  <div data-testid={testId} className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2DDD6] bg-white p-4">
    <div className="min-w-0"><p className="truncate font-semibold text-[#172536]">{title}</p><p className="mt-0.5 text-xs text-[#64748B]">{sub}</p></div>
    <div className="flex shrink-0 items-center gap-2">{right}</div>
  </div>
);

export default function WalletDrawer() {
  const { walletOpen, setWalletOpen, user, requireAuth, walletVersion, bumpWallet } = useApp();
  const [w, setW] = useState(null);

  useEffect(() => {
    if (!user || !walletOpen) return;
    api.get("/wallet").then((r) => setW(r.data)).catch(() => {});
  }, [user, walletOpen, walletVersion]);

  const remove = async (id) => {
    try { await api.delete(`/wallet/selections/${id}`); bumpWallet(); toast.success("Removed from Wallet"); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <Sheet open={walletOpen} onOpenChange={setWalletOpen}>
      <SheetContent data-testid="wallet-drawer" className="w-full overflow-y-auto bg-[#FAF6F1] sm:max-w-md">
        <SheetHeader className="text-left">
          <SheetTitle className="font-display text-2xl font-bold text-[#172536]">Your Wallet</SheetTitle>
          <SheetDescription className="text-[#64748B]">Preview of tracked cashback and saved gift card picks.</SheetDescription>
        </SheetHeader>
        {!user ? (
          <div data-testid="wallet-signed-out" className="mt-8 rounded-3xl bg-white p-6 text-center">
            <p className="text-[#475569]">Sign in with your mobile number to see your cashback and saved picks.</p>
            <button data-testid="wallet-signin-btn" onClick={() => requireAuth(() => {})} className="mt-4 rounded-full bg-[#172536] px-6 py-3 text-sm font-semibold text-white">Sign in</button>
          </div>
        ) : w && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white p-4"><p className="text-xs text-[#64748B]">Pending</p><p data-testid="wallet-pending-total" className="mt-1 font-display text-2xl font-bold text-[#172536]">{inr(w.pending_total)}</p></div>
              <div className="rounded-2xl bg-[#172536] p-4"><p className="text-xs text-slate-300">Confirmed</p><p data-testid="wallet-confirmed-total" className="mt-1 font-display text-2xl font-bold text-[#2E936A]">{inr(w.confirmed_total)}</p></div>
            </div>
            <Tabs defaultValue="cashback">
              <TabsList className="grid w-full grid-cols-3 rounded-full bg-white p-1">
                <TabsTrigger data-testid="wallet-tab-cashback" value="cashback" className="rounded-full">Cashback</TabsTrigger>
                <TabsTrigger data-testid="wallet-tab-saved" value="saved" className="rounded-full">Saved ({w.selections.length})</TabsTrigger>
                <TabsTrigger data-testid="wallet-tab-orders" value="orders" className="rounded-full">Order ID</TabsTrigger>
              </TabsList>
              <TabsContent value="cashback" className="mt-4 space-y-3">
                {w.cashback.map((c) => <Item key={c.id} testId={`wallet-cashback-${c.id}`} title={`${c.store} · ${inr(c.amount)}`} sub={c.note} right={<StatusPill s={c.status} />} />)}
              </TabsContent>
              <TabsContent value="saved" className="mt-4 space-y-3">
                {w.selections.length === 0 && <p data-testid="wallet-saved-empty" className="rounded-2xl bg-white p-5 text-sm text-[#64748B]">No saved picks yet. Tap “Save my interest” on any gift card.</p>}
                {w.selections.map((s) => (
                  <Item key={s.id} testId={`wallet-selection-${s.id}`} title={`${s.brand} · ${inr(s.face_value)}`}
                    sub={`Pay ${inr(s.you_pay)} · est. cashback +${inr(s.est_cashback)} · Pre-live`}
                    right={<button data-testid={`wallet-remove-${s.id}`} onClick={() => remove(s.id)} aria-label="Remove" className="rounded-full p-2 text-[#64748B] hover:bg-slate-100"><Trash2 className="h-4 w-4" /></button>} />
                ))}
              </TabsContent>
              <TabsContent value="orders" className="mt-4 space-y-3">
                <OrderClaimForm />
                {w.order_claims.map((c) => <Item key={c.id} testId={`wallet-claim-${c.id}`} title={`${c.store} · ${c.order_id}`} sub={`Order ${inr(c.amount)}`} right={<StatusPill s={c.status} />} />)}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

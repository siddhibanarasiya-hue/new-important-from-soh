import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Clock, CheckCircle2, Wallet, Gift, ArrowRight, BadgeIndianRupee, UserRound } from "lucide-react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { inr } from "@/data/brands";
import { useApp } from "@/context/AppContext";
import OrderClaimForm from "@/components/yc/OrderClaimForm";
import GiftCardOrders from "@/components/yc/GiftCardOrders";
import BackButton from "@/components/yc/BackButton";

const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const StatusPill = ({ s }) => (
  <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${s === "Confirmed" || s === "Approved" ? "bg-[#E8F5EF] text-[#2E936A]" : "bg-[#F7B282]/40 text-[#172536]"}`}>{s}</span>
);

const Stat = ({ icon: I, label, value, sub, dark, testId }) => (
  <div className={`rounded-3xl p-4 sm:p-5 ${dark ? "bg-[#172536] text-white" : "border border-[#E2DDD6] bg-white"}`}>
    <div className="flex items-center gap-2"><I className={`h-4 w-4 ${dark ? "text-[#F7B282]" : "text-[#2E936A]"}`} /><p className={`text-xs sm:text-sm ${dark ? "text-slate-300" : "text-[#64748B]"}`}>{label}</p></div>
    <p data-testid={testId} className={`mt-2 font-display text-2xl font-extrabold sm:text-3xl ${dark ? "text-[#F7B282]" : "text-[#172536]"}`}>{value}</p>
    {sub && <p className={`mt-1 text-[11px] sm:text-xs ${dark ? "text-slate-400" : "text-[#64748B]"}`}>{sub}</p>}
  </div>
);

const Panel = ({ title, children, testId, action }) => (
  <section data-testid={testId} className="rounded-[2rem] border border-[#E2DDD6] bg-white p-5 sm:p-6">
    <div className="flex items-center justify-between gap-3"><h2 className="font-display text-xl font-bold text-[#172536]">{title}</h2>{action}</div>
    <div className="mt-4">{children}</div>
  </section>
);

const Empty = ({ children }) => <p className="rounded-2xl bg-[#FAF6F1] p-5 text-sm text-[#64748B]">{children}</p>;

export default function WalletPage() {
  const { user, requireAuth, walletVersion, bumpWallet } = useApp();
  const [w, setW] = useState(null);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => {
    if (!user) return;
    api.get("/wallet").then((r) => setW(r.data)).catch((e) => toast.error(errMsg(e)));
  }, [user, walletVersion]);

  const remove = async (id) => {
    try { await api.delete(`/wallet/selections/${id}`); bumpWallet(); toast.success("Removed from Wallet"); }
    catch (e) { toast.error(errMsg(e)); }
  };

  if (!user)
    return (
      <main data-testid="wallet-page-signed-out" className="mx-auto min-h-[75vh] max-w-xl px-5 pt-40 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#172536] text-[#F7B282]"><Wallet className="h-6 w-6" /></span>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#172536] sm:text-4xl">Your YuktiCart Wallet</h1>
        <p className="mt-3 text-[#475569]">Sign in with your mobile number to see your cashback, saved gift card picks and Order ID claims.</p>
        <button data-testid="wallet-page-signin-btn" onClick={() => requireAuth(() => {})} className="mt-6 rounded-full bg-[#172536] px-7 py-3 text-sm font-semibold text-white">Sign in</button>
      </main>
    );

  const picksSaving = w ? w.selections.reduce((a, s) => a + (s.face_value - s.you_pay) + s.est_cashback, 0) : 0;
  return (
    <main data-testid="wallet-page" className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      <BackButton />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="overline">Wallet</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#172536] sm:text-5xl">Hi {user.name ? user.name.split(" ")[0] : "there"}, every rupee is here</h1>
          <p className="mt-2 text-sm text-[#64748B]">+91 {user.phone}{user.created_at ? ` · Member since ${fmtDate(user.created_at)}` : ""}</p>
        </div>
        <Link to="/profile" data-testid="wallet-edit-profile-link" className="inline-flex items-center gap-2 rounded-full border border-[#172536] px-5 py-2.5 text-sm font-semibold text-[#172536] hover:bg-[#172536] hover:text-white">
          <UserRound className="h-4 w-4" />Edit profile
        </Link>
      </div>
      {!w ? <p className="mt-10 text-[#64748B]">Loading your wallet…</p> : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <Stat dark icon={BadgeIndianRupee} label="Withdrawable" value={inr(w.confirmed_total)} sub="Confirmed cashback" testId="wallet-withdrawable" />
            <Stat icon={Clock} label="Pending cashback" value={inr(w.pending_total)} sub="Confirms after the return window" testId="wallet-pending-total" />
            <Stat icon={CheckCircle2} label="Confirmed cashback" value={inr(w.confirmed_total)} sub="Ready once withdrawals open" testId="wallet-confirmed-total" />
            <Stat icon={Gift} label="Saved picks" value={w.selections.length} sub={`Est. saving ${inr(picksSaving)}`} testId="wallet-picks-count" />
          </div>
          <div data-testid="wallet-withdraw-bar" className="mt-4 flex flex-wrap items-center gap-3 rounded-3xl bg-[#E8F5EF] p-4 sm:p-5">
            <p className="min-w-0 flex-1 text-sm text-[#172536]">
              {user.upi_id ? <>Withdrawals go to <b>{user.upi_id}</b>.</> : <>Add a UPI ID in your profile to receive withdrawals.</>} Withdrawals open when live issuance goes live.
            </p>
            <button data-testid="wallet-withdraw-btn" disabled className="cursor-not-allowed rounded-full bg-[#172536]/40 px-5 py-2.5 text-sm font-semibold text-white">Withdraw · opens at launch</button>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <div className="space-y-6">
              <GiftCardOrders orders={w.giftcard_orders} />
              <Panel title="Cashback activity" testId="wallet-cashback-panel">
                <div className="mb-3 flex items-center gap-2 text-xs text-[#64748B]">
                  <span className="rounded-full bg-[#F7B282]/40 px-2 py-0.5 font-semibold text-[#172536]">Pending</span><ArrowRight className="h-3 w-3" />
                  <span className="rounded-full bg-[#E8F5EF] px-2 py-0.5 font-semibold text-[#2E936A]">Confirmed</span><ArrowRight className="h-3 w-3" />Withdrawable
                </div>
                {w.cashback.length === 0 ? <Empty>No cashback yet.</Empty> : (
                  <div className="divide-y divide-[#F1ECE5]">
                    {w.cashback.map((c) => (
                      <div key={c.id} data-testid={`wallet-cashback-${c.id}`} className="flex items-center justify-between gap-3 py-3">
                        <div className="min-w-0"><p className="font-semibold text-[#172536]">{c.store}</p><p className="truncate text-xs text-[#64748B]">{fmtDate(c.created_at)} · {c.note}</p></div>
                        <div className="flex shrink-0 items-center gap-3"><span className="font-display font-bold text-[#2E936A]">+{inr(c.amount)}</span><StatusPill s={c.status} /></div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
              <Panel title="Saved gift card picks" testId="wallet-saved-panel"
                action={<Link to="/brands" className="text-sm font-semibold text-[#2E936A] hover:underline">Browse brands →</Link>}>
                {w.selections.length === 0 ? <Empty>No saved picks yet. Tap “Save my interest” on any gift card.</Empty> : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {w.selections.map((s) => (
                      <div key={s.id} data-testid={`wallet-selection-${s.id}`} className="rounded-2xl border border-[#E2DDD6] p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div><p className="font-semibold text-[#172536]">{s.brand} · {inr(s.face_value)}</p><p className="text-xs text-[#64748B]">Saved {fmtDate(s.created_at)} · Pre-live</p></div>
                          <button data-testid={`wallet-remove-${s.id}`} onClick={() => remove(s.id)} aria-label="Remove" className="rounded-full p-1.5 text-[#64748B] hover:bg-slate-100"><Trash2 className="h-4 w-4" /></button>
                        </div>
                        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                          <div><p className="text-[#64748B]">You pay</p><p className="font-semibold text-[#172536]">{inr(s.you_pay)}</p></div>
                          <div><p className="text-[#64748B]">Cashback</p><p className="font-semibold text-[#2E936A]">+{inr(s.est_cashback)}</p></div>
                          <div><p className="text-[#64748B]">Saving</p><p className="font-semibold text-[#172536]">{inr(s.face_value - s.you_pay + s.est_cashback)}</p></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </div>
            <Panel title="Missing cashback?" testId="wallet-claims-panel">
              <OrderClaimForm />
              <div className="mt-4 space-y-2">
                {w.order_claims.map((c) => (
                  <div key={c.id} data-testid={`wallet-claim-${c.id}`} className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF6F1] p-3">
                    <div className="min-w-0"><p className="truncate text-sm font-semibold text-[#172536]">{c.store} · {c.order_id}</p><p className="text-xs text-[#64748B]">{fmtDate(c.created_at)} · Order {inr(c.amount)}</p></div>
                    <StatusPill s={c.status} />
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </>
      )}
    </main>
  );
}

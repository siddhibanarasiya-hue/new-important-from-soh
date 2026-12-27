import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserRound, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import BackButton from "@/components/yc/BackButton";

const FIELDS = [
  { k: "name", label: "Full name", ph: "Your name", type: "text" },
  { k: "email", label: "Email", ph: "you@example.com", type: "email" },
  { k: "age", label: "Age", ph: "25", type: "number" },
  { k: "city", label: "City", ph: "e.g. Pune", type: "text" },
  { k: "upi_id", label: "UPI ID for withdrawals", ph: "name@okaxis", type: "text" },
];
const input = "w-full rounded-xl border border-[#E2DDD6] bg-white px-4 py-3 text-sm text-[#172536] outline-none focus:border-[#172536]";

export default function ProfilePage() {
  const { user, setUser, requireAuth, signOut } = useApp();
  const [f, setF] = useState({ name: "", email: "", age: "", gender: "", city: "", upi_id: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);
  useEffect(() => { if (user) setF({ name: user.name || "", email: user.email || "", age: user.age ?? "", gender: user.gender || "", city: user.city || "", upi_id: user.upi_id || "" }); }, [user]);

  if (!user)
    return (
      <main data-testid="profile-signed-out" className="mx-auto min-h-[75vh] max-w-xl px-5 pt-40 text-center">
        <h1 className="font-display text-3xl font-bold text-[#172536] sm:text-4xl">Your profile</h1>
        <p className="mt-3 text-[#475569]">Sign in to view and update your details.</p>
        <button data-testid="profile-signin-btn" onClick={() => requireAuth(() => {})} className="mt-6 rounded-full bg-[#172536] px-7 py-3 text-sm font-semibold text-white">Sign in</button>
      </main>
    );

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { const r = await api.put("/profile", { ...f, age: f.age === "" ? null : Number(f.age), gender: f.gender || null }); setUser(r.data); toast.success("Profile updated"); }
    catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };

  const initials = (user.name || "Y C").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <main data-testid="profile-page" className="mx-auto max-w-4xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32">
      <BackButton />
      <p className="overline mt-6">Profile</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#172536] sm:text-5xl">Your details</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-[0.8fr_1.2fr]">
        <aside className="h-fit rounded-[2rem] bg-[#172536] p-6 text-white">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-[#F7B282] font-display text-xl font-bold text-[#172536]">{user.name ? initials : <UserRound className="h-7 w-7" />}</span>
          <p data-testid="profile-display-name" className="mt-4 font-display text-xl font-bold">{user.name || "Add your name"}</p>
          <p className="mt-1 text-sm text-slate-300">+91 {user.phone}</p>
          {user.is_admin && <span className="mt-3 inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#F7B282]">Admin</span>}
          <p className="mt-5 flex items-center gap-2 text-xs text-slate-400"><ShieldCheck className="h-4 w-4 text-[#2E936A]" />Mobile number verified by OTP</p>
          <div className="mt-6 flex flex-col gap-2">
            <Link to="/wallet" data-testid="profile-wallet-link" className="rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#172536]">Open Wallet</Link>
            <button data-testid="profile-signout-btn" onClick={signOut} className="flex items-center justify-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white"><LogOut className="h-4 w-4" />Sign out</button>
          </div>
        </aside>
        <form onSubmit={save} data-testid="profile-form" className="space-y-4 rounded-[2rem] border border-[#E2DDD6] bg-white p-6">
          <div>
            <label className="text-sm font-medium text-[#172536]">Mobile number</label>
            <input data-testid="profile-phone" value={`+91 ${user.phone}`} disabled className={`${input} mt-1.5 cursor-not-allowed bg-[#FAF6F1] text-[#64748B]`} />
          </div>
          {FIELDS.map(({ k, label, ph, type }) => (
            <div key={k}>
              <label htmlFor={`profile-${k}`} className="text-sm font-medium text-[#172536]">{label}</label>
              <input id={`profile-${k}`} data-testid={`profile-${k}-input`} type={type} placeholder={ph} value={f[k]}
                onChange={(e) => setF({ ...f, [k]: e.target.value })} className={`${input} mt-1.5`} />
            </div>
          ))}
          <div>
            <label htmlFor="profile-gender" className="text-sm font-medium text-[#172536]">Gender</label>
            <select id="profile-gender" data-testid="profile-gender-select" value={f.gender} onChange={(e) => setF({ ...f, gender: e.target.value })} className={`${input} mt-1.5`}>
              <option value="">Select</option>
              {["Female", "Male", "Other", "Prefer not to say"].map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          {user.referral_code && <p data-testid="profile-referral-code" className="text-sm text-[#64748B]">Joined with referral code <b className="text-[#172536]">{user.referral_code}</b></p>}
          <button data-testid="profile-save-btn" disabled={busy} className="w-full rounded-full bg-[#172536] py-3.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save changes"}</button>
        </form>
      </div>
    </main>
  );
}

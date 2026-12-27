import { useState } from "react";
import { api, errMsg } from "@/lib/api";
import { POLICY_VERSION } from "@/data/policies";
import { ConsentBox, SignupConsentText } from "./Consent";

const GENDERS = ["Female", "Male", "Other", "Prefer not to say"];
const input = "mt-1.5 w-full rounded-xl border border-[#E2DDD6] bg-white px-4 py-3 text-sm text-[#172536] outline-none focus:border-[#172536]";
const Label = ({ htmlFor, children }) => <label htmlFor={htmlFor} className="text-sm font-medium text-[#172536]">{children}</label>;

export default function SignupDetailsForm({ token, onDone }) {
  const [f, setF] = useState({ name: "", email: "", age: "", gender: "", referral_code: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [tried, setTried] = useState(false);
  const set = (k) => (e) => { setErr(""); setF({ ...f, [k]: e.target.value }); };
  const ready = f.name.trim().length >= 2 && f.email.trim() && f.age && f.gender;

  const submit = async (e) => {
    e.preventDefault();
    if (!accepted) { setTried(true); return; }
    if (!ready || busy) return;
    setBusy(true); setErr("");
    try {
      const r = await api.post("/auth/signup", { ...f, age: Number(f.age), accept_policies: accepted, policy_version: POLICY_VERSION }, { headers: { Authorization: `Bearer ${token}` } });
      onDone(r.data);
    } catch (x) { setErr(errMsg(x)); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} data-testid="signup-details-form" className="space-y-3.5">
      <div><Label htmlFor="su-name">Full name</Label>
        <input id="su-name" data-testid="signup-name-input" value={f.name} onChange={set("name")} placeholder="Your name" className={input} /></div>
      <div><Label htmlFor="su-email">Email</Label>
        <input id="su-email" data-testid="signup-email-input" type="email" value={f.email} onChange={set("email")} placeholder="you@example.com" className={input} /></div>
      <div className="grid grid-cols-[0.7fr_1.3fr] gap-3">
        <div><Label htmlFor="su-age">Age</Label>
          <input id="su-age" data-testid="signup-age-input" inputMode="numeric" maxLength={3} value={f.age}
            onChange={(e) => { setErr(""); setF({ ...f, age: e.target.value.replace(/\D/g, "") }); }} placeholder="25" className={input} /></div>
        <div><Label htmlFor="su-gender">Gender</Label>
          <select id="su-gender" data-testid="signup-gender-select" value={f.gender} onChange={set("gender")} className={input}>
            <option value="" disabled>Select</option>
            {GENDERS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select></div>
      </div>
      <div><Label htmlFor="su-ref">Referral code <span className="font-normal text-[#94A3B8]">(optional)</span></Label>
        <input id="su-ref" data-testid="signup-referral-input" value={f.referral_code} onChange={(e) => { setErr(""); setF({ ...f, referral_code: e.target.value.toUpperCase() }); }} placeholder="e.g. YUKTI100" className={input} /></div>
      <ConsentBox id="su-consent" testId="signup-consent-checkbox" checked={accepted} onChange={(v) => { setAccepted(v); setTried(false); }}
        error={tried && !accepted ? "Please tick the box to accept the policies before creating your account." : ""}><SignupConsentText /></ConsentBox>
      {err && <p data-testid="signup-error" className="text-sm text-red-600">{err}</p>}
      <button data-testid="signup-submit-btn" disabled={busy || !ready} aria-disabled={busy || !ready || !accepted}
        className={`w-full rounded-full bg-[#172536] py-3.5 text-sm font-semibold text-white transition-opacity disabled:opacity-50 ${accepted ? "" : "cursor-not-allowed opacity-50"}`}>{busy ? "Creating account…" : "Create my account"}</button>
    </form>
  );
}

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { api, errMsg } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { LogoIcon } from "./Logo";
import SignupDetailsForm from "./SignupDetailsForm";

export default function SignInDialog() {
  const { signInOpen, closeSignIn, completeSignIn } = useApp();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [demo, setDemo] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(null);

  useEffect(() => { if (signInOpen) { setOtp(""); setDemo(null); setErr(""); setPending(null); } }, [signInOpen]);

  const send = async (e) => {
    e?.preventDefault();
    setBusy(true); setErr("");
    try { const r = await api.post("/auth/otp/request", { phone }); setDemo(r.data.demo_otp); setOtp(""); }
    catch (x) { setErr(errMsg(x)); }
    setBusy(false);
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try {
      const r = await api.post("/auth/otp/verify", { phone, otp });
      if (r.data.user.profile_complete) completeSignIn(r.data.token, r.data.user);
      else setPending(r.data.token);
    }
    catch (x) { setErr(errMsg(x)); }
    setBusy(false);
  };

  return (
    <Dialog open={signInOpen} onOpenChange={(o) => !o && closeSignIn()}>
      <DialogContent data-testid="signin-dialog" className="max-w-md rounded-3xl bg-white p-7">
        <DialogHeader className="items-start text-left">
          <span className="rounded-full dark:ring-2 dark:ring-white/20"><LogoIcon size={40} /></span>
          <DialogTitle className="pt-3 font-display text-2xl font-bold text-[#172536]">{pending ? "Complete your sign-up" : "Sign in to YuktiCart"}</DialogTitle>
          <DialogDescription className="text-[#64748B]">{pending ? `+91 ${phone} is verified. Tell us a little about you to finish.` : "Use your mobile number. We'll verify it with a one-time code."}</DialogDescription>
        </DialogHeader>
        {pending ? (
          <SignupDetailsForm token={pending} onDone={(u) => completeSignIn(pending, u)} />
        ) : !demo ? (
          <form onSubmit={send} className="space-y-4">
            <label className="text-sm font-medium text-[#172536]" htmlFor="signin-phone">Mobile number</label>
            <div className="flex items-center rounded-2xl border border-[#E2DDD6] px-4 focus-within:border-[#172536]">
              <span className="border-r border-[#E2DDD6] pr-3 font-semibold text-[#172536]">+91</span>
              <input id="signin-phone" data-testid="signin-phone-input" inputMode="numeric" maxLength={10} value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="98765 43210"
                className="w-full bg-transparent px-3 py-3.5 text-[#172536] outline-none" />
            </div>
            {err && <p data-testid="signin-error" className="text-sm text-red-600">{err}</p>}
            <button data-testid="signin-send-otp-btn" disabled={busy || phone.length !== 10}
              className="w-full rounded-full bg-[#172536] py-3.5 text-sm font-semibold text-white transition-opacity disabled:opacity-50">Send OTP</button>
          </form>
        ) : (
          <form onSubmit={verify} className="space-y-4">
            <div data-testid="signin-demo-otp" className="rounded-2xl bg-[#FFF1E6] p-4 text-sm text-[#172536]">
              Demo mode: no SMS is sent. Your code is <b className="font-receipt text-lg tracking-[0.3em]">{demo}</b>
            </div>
            <p className="text-sm text-[#475569]">Enter the 4-digit code sent to +91 {phone} <button type="button" data-testid="signin-change-number" onClick={() => setDemo(null)} className="font-semibold text-[#2E936A]">Change</button></p>
            <InputOTP data-testid="signin-otp-input" autoFocus maxLength={4} value={otp} onChange={setOtp}>
              <InputOTPGroup className="gap-2">
                {[0, 1, 2, 3].map((i) => <InputOTPSlot key={i} index={i} className="h-12 w-12 rounded-xl border text-lg font-bold text-[#172536]" />)}
              </InputOTPGroup>
            </InputOTP>
            {err && <p data-testid="signin-error" className="text-sm text-red-600">{err}</p>}
            <button data-testid="signin-verify-otp-btn" disabled={busy || otp.length !== 4}
              className="w-full rounded-full bg-[#172536] py-3.5 text-sm font-semibold text-white disabled:opacity-50">Verify & sign in</button>
            <button type="button" data-testid="signin-resend-otp" onClick={send} className="w-full text-sm font-medium text-[#64748B] hover:text-[#172536]">Resend code</button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

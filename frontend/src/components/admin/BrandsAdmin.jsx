import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { api, errMsg } from "@/lib/api";
import { brandImage } from "@/data/images";
import { mediaSrc } from "@/lib/media";
import MediaUploadField from "./MediaUploadField";

const FIELDS = ["name", "category", "gift_card_discount_pct", "cashback_pct", "stackable", "active", "featured", "image_fit", "trackier_url", "gift_card_art_url", "validity", "expiry_date", "region", "redemption_instructions", "refund_status", "usage_restrictions", "partial_use", "redemption_steps", "example_order_value", "tracking_time", "confirmation_days", "color", "logo_url", "show_howto", "redirect_tips"];
const INFO = [["validity", "Validity period", "e.g. 12 months from issue"], ["expiry_date", "Expiry date", "e.g. 31 Dec 2027"], ["region", "Applicable region", "e.g. India only"], ["redemption_instructions", "Redemption instructions", "Where and how to apply the card"], ["refund_status", "Refund / cancellation status", "From the issuer's terms"], ["usage_restrictions", "Usage restrictions", "e.g. Min. order ₹500; not valid on gold coins"],
  ["partial_use", "Partial use", "e.g. Yes, balance stays in account"], ["redemption_steps", "Redemption steps (How to use, step 4)", "Where to add the code in the brand's app"],
  ["example_order_value", "Example order value (₹)", "e.g. 2000"], ["tracking_time", "Tracking time", "e.g. 5 minutes"], ["confirmation_days", "Confirmation time (days)", "e.g. 45"],
  ["color", "Accent colour", "e.g. #FF3F6C"], ["logo_url", "Logo image link", "https://… (square logo)"]];
export const inputCls = "mt-1.5 w-full rounded-xl border border-[#E2DDD6] bg-white px-3.5 py-2.5 text-sm text-[#172536] outline-none focus:border-[#172536]";
const Lbl = ({ children }) => <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">{children}</span>;

const BrandEditor = ({ brand, categories, onSaved }) => {
  const [f, setF] = useState(() => ({ ...Object.fromEntries(FIELDS.map((k) => [k, brand[k] ?? ""])), image_fit: brand.image_fit || "cover" }));
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const t = `admin-brand-${brand.slug}`;

  const save = async () => {
    setBusy(true);
    try {
      const r = await api.put(`/admin/brands/${brand.slug}`, { ...f, gift_card_discount_pct: Number(f.gift_card_discount_pct), cashback_pct: Number(f.cashback_pct) });
      onSaved(r.data);
      toast.success(`${r.data.name} saved`);
    } catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };

  return (
    <div className="grid gap-5 border-t border-[#F1ECE5] p-5 lg:grid-cols-2">
      <div className="grid grid-cols-2 gap-3">
        <label className="col-span-2"><Lbl>Name</Lbl><input data-testid={`${t}-name`} value={f.name} onChange={(e) => set("name", e.target.value)} className={inputCls} /></label>
        <label><Lbl>Gift card off %</Lbl><input data-testid={`${t}-gc`} type="number" step="0.5" min="0" max="50" value={f.gift_card_discount_pct} onChange={(e) => set("gift_card_discount_pct", e.target.value)} className={inputCls} /></label>
        <label><Lbl>Cashback %</Lbl><input data-testid={`${t}-cb`} type="number" step="0.5" min="0" max="50" value={f.cashback_pct} onChange={(e) => set("cashback_pct", e.target.value)} className={inputCls} /></label>
        <label className="col-span-2"><Lbl>Category</Lbl>
          <select data-testid={`${t}-category`} value={f.category} onChange={(e) => set("category", e.target.value)} className={inputCls}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select></label>
        <label className="col-span-2"><Lbl>Trackier link (optional)</Lbl><input data-testid={`${t}-trackier`} value={f.trackier_url} onChange={(e) => set("trackier_url", e.target.value)} placeholder="https://…" className={inputCls} /></label>
        <div className="flex items-center gap-3"><Switch data-testid={`${t}-stackable`} checked={!!f.stackable} onCheckedChange={(v) => set("stackable", v)} /><span className="text-sm text-[#172536]">Stackable</span></div>
        <div className="flex items-center gap-3"><Switch data-testid={`${t}-active`} checked={!!f.active} onCheckedChange={(v) => set("active", v)} /><span className="text-sm text-[#172536]">Visible on site</span></div>
        <div className="col-span-2 flex items-center gap-3"><Switch data-testid={`${t}-featured`} checked={!!f.featured} onCheckedChange={(v) => set("featured", v)} /><span className="text-sm text-[#172536]">Show on home page (first 10 shown, 5 per row)</span></div>
        <div className="col-span-2 flex items-center gap-3"><Switch data-testid={`${t}-show-howto`} checked={!!f.show_howto} onCheckedChange={(v) => set("show_howto", v)} /><span className="text-sm text-[#172536]">Show “How to use your gift card” on the brand page (cashback step uses “Allows cashback on gift card orders”)</span></div>
        <p className="col-span-2 mt-2 text-xs text-[#64748B]">Gift card details from the issuer. Leave empty to show “to be confirmed”.</p>
        {INFO.map(([k, l, ph]) => (
          <label key={k} className="col-span-2"><Lbl>{l}</Lbl><input data-testid={`${t}-${k}`} value={f[k] || ""} onChange={(e) => set(k, e.target.value)} placeholder={ph} className={inputCls} /></label>
        ))}
        <label className="col-span-2"><Lbl>Redirect screen tips (six lines, one per box; empty uses the defaults)</Lbl>
          <textarea data-testid={`${t}-redirect-tips`} rows={6} value={f.redirect_tips || ""} onChange={(e) => set("redirect_tips", e.target.value)} placeholder={"🧭 Stay in this tab\n✋ Don't refresh or go back\n…"} className={inputCls} /></label>
      </div>
      <div className="flex flex-col gap-5">
        <MediaUploadField label="Brand image" wide value={f.gift_card_art_url} onChange={(v) => set("gift_card_art_url", v)} testId={`${t}-image`} fallback={brandImage(brand.slug)} imgFit={f.image_fit}
          hint="Used on the home brand box, Brands page and the brand's own page. Best size 1600 × 900 px (16:9) — it fills the box edge to edge, no text is added on top." checkRatio />
        <div className="flex flex-wrap gap-2" data-testid={`${t}-fit`}>
          {[["cover", "Fill the box (photos, banners)"], ["contain", "Fit inside on white (logos)"]].map(([v, l]) => (
            <button key={v} type="button" data-testid={`${t}-fit-${v}`} onClick={() => set("image_fit", v)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${f.image_fit === v ? "border-[#172536] bg-[#172536] text-white" : "border-[#E2DDD6] bg-white text-[#475569]"}`}>{l}</button>
          ))}
        </div>
        <button data-testid={`${t}-save`} onClick={save} disabled={busy}
          className="mt-auto self-start rounded-full bg-[#172536] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#22364d] disabled:opacity-50">{busy ? "Saving…" : "Save brand"}</button>
      </div>
    </div>
  );
};

const BrandRow = ({ b, open, onToggle, categories, onSaved }) => (
  <div data-testid={`admin-brand-row-${b.slug}`} className="overflow-hidden rounded-2xl border border-[#E2DDD6] bg-white">
    <button data-testid={`admin-brand-toggle-${b.slug}`} onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAF6F1]">
      <span className="keep-light grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-[#E2DDD6] bg-white text-xs font-bold text-[#172536]">
        {b.gift_card_art_url ? <img src={mediaSrc(b.gift_card_art_url)} alt="" className="h-full w-full object-cover" /> : b.name.slice(0, 2).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display font-bold text-[#172536]">{b.name}</span>
        <span className="block text-xs text-[#64748B]">{b.category} · {b.gift_card_discount_pct}% off{b.stackable ? ` + ${b.cashback_pct}% cashback` : " · one offer at a time"}</span>
      </span>
      {b.featured && <span className="rounded-full bg-[#E8F5EF] px-2.5 py-0.5 text-xs font-semibold text-[#2E936A]">Home</span>}
      {!b.active && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#64748B]">Hidden</span>}
      <ChevronDown className={`h-4 w-4 text-[#64748B] transition-transform ${open ? "rotate-180" : ""}`} />
    </button>
    {open && <BrandEditor brand={b} categories={categories} onSaved={onSaved} />}
  </div>
);

export default function BrandsAdmin({ brands, categories, onSaved }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const onHome = brands.filter((b) => b.featured && b.active).length;
  const list = brands.filter((b) => `${b.name} ${b.category}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div data-testid="admin-brands-tab">
      <div className="flex items-center gap-2 rounded-full border border-[#E2DDD6] bg-white px-4 py-2.5">
        <Search className="h-4 w-4 text-[#64748B]" />
        <input data-testid="admin-brand-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brands" className="w-full bg-transparent text-sm text-[#172536] outline-none" />
      </div>
      <p data-testid="admin-home-count" className="mt-3 text-sm text-[#64748B]">{onHome} of 10 home slots used · home shows 5 brands per row, 2 rows.</p>
      <div className="mt-4 space-y-2.5">
        {list.map((b) => <BrandRow key={b.slug} b={b} open={open === b.slug} onToggle={() => setOpen(open === b.slug ? null : b.slug)} categories={categories} onSaved={onSaved} />)}
        {list.length === 0 && <p className="py-6 text-center text-sm text-[#64748B]">No brands match.</p>}
      </div>
    </div>
  );
}

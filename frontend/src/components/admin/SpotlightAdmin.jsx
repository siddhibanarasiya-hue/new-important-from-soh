import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { api, errMsg } from "@/lib/api";
import { useCatalog } from "@/context/CatalogContext";
import { OfferCard, resolveOffer, THEMES } from "@/components/yc/SpotlightCarousel";
import MediaUploadField from "./MediaUploadField";
import { SPECS } from "./specs";
import { inputCls } from "./BrandsAdmin";

const FIELDS = ["partner", "value", "unit", "line", "tag", "theme", "logo_url", "image_url", "button_label", "button_link", "brand_slug", "image_only", "active", "order"];
const Lbl = ({ children }) => <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">{children}</span>;

const Text = ({ label, k, f, set, t, ph, span }) => (
  <label className={span ? "col-span-2" : ""}><Lbl>{label}</Lbl>
    <input data-testid={`${t}-${k}`} value={f[k] ?? ""} placeholder={ph} onChange={(e) => set(k, e.target.value)} className={inputCls} /></label>
);

const SpotlightEditor = ({ item, onSaved, onDeleted }) => {
  const { brands, brandBySlug } = useCatalog();
  const [f, setF] = useState(() => Object.fromEntries(FIELDS.map((k) => [k, item[k] ?? ""])));
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const t = `admin-spotlight-${item.key}`;
  const preview = resolveOffer({ ...item, ...f }, f.brand_slug && brandBySlug(f.brand_slug));

  const save = async () => {
    setBusy(true);
    try {
      const r = await api.put(`/admin/spotlight/${item.key}`, { ...f, order: Number(f.order) || 0 });
      onSaved(r.data);
      toast.success("Spotlight card saved");
    } catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };
  const remove = async () => {
    if (!window.confirm(`Delete the "${item.partner}" spotlight card?`)) return;
    try { await api.delete(`/admin/spotlight/${item.key}`); onDeleted(item.key); toast.success("Card deleted"); } catch (x) { toast.error(errMsg(x)); }
  };

  return (
    <div data-testid={t} className="grid gap-6 rounded-3xl border border-[#E2DDD6] bg-white p-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="grid grid-cols-2 gap-3">
        <Text label="Name" k="partner" f={f} set={set} t={t} span />
        <Text label="Big value" k="value" f={f} set={set} t={t} ph={f.brand_slug ? "Blank = live brand rates" : "e.g. ₹1,200"} />
        <Text label="Under the value" k="unit" f={f} set={set} t={t} ph="cashback / saved" />
        <Text label="Short line" k="line" f={f} set={set} t={t} ph={f.brand_slug ? "Blank = live brand rates" : ""} span />
        <Text label="Tag" k="tag" f={f} set={set} t={t} ph="Partner offer" />
        <label><Lbl>Colour</Lbl>
          <select data-testid={`${t}-theme`} value={f.theme} onChange={(e) => set("theme", e.target.value)} className={inputCls}>
            {Object.keys(THEMES).map((k) => <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>)}
          </select></label>
        <Text label="Button text" k="button_label" f={f} set={set} t={t} ph="Grab Deal" />
        <Text label="Button link" k="button_link" f={f} set={set} t={t} ph="/brands/swiggy or https://…" />
        <label><Lbl>Linked brand</Lbl>
          <select data-testid={`${t}-brand`} value={f.brand_slug} onChange={(e) => set("brand_slug", e.target.value)} className={inputCls}>
            <option value="">None</option>
            {brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
          </select></label>
        <label><Lbl>Order</Lbl><input data-testid={`${t}-order`} type="number" min="0" max="100" value={f.order} onChange={(e) => set("order", e.target.value)} className={inputCls} /></label>
        <MediaUploadField label="Logo (round)" round value={f.logo_url} onChange={(v) => set("logo_url", v)} testId={`${t}-logo`} spec={SPECS.spotlightLogo} />
        <MediaUploadField label="Background image" value={f.image_url} onChange={(v) => set("image_url", v)} testId={`${t}-bg`} spec={SPECS.spotlightBg} />
        <div className="col-span-2 flex flex-wrap items-center gap-3 pt-1">
          <Switch data-testid={`${t}-active`} checked={!!f.active} onCheckedChange={(v) => set("active", v)} /><span className="text-sm text-[#172536]">Visible</span>
          <Switch data-testid={`${t}-image-only`} checked={!!f.image_only} onCheckedChange={(v) => set("image_only", v)} /><span className="text-sm text-[#172536]">Show background image only</span>
          <button data-testid={`${t}-save`} onClick={save} disabled={busy} className="ml-auto rounded-full bg-[#172536] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#22364d] disabled:opacity-50">{busy ? "Saving…" : "Save card"}</button>
          <button data-testid={`${t}-delete`} onClick={remove} aria-label="Delete card" className="grid h-10 w-10 place-items-center rounded-full border border-[#E2DDD6] text-[#64748B] hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
        </div>
      </div>
      <div><Lbl>Live preview</Lbl><div className="mt-2 max-w-sm"><OfferCard o={preview} /></div></div>
    </div>
  );
};

export default function SpotlightAdmin({ items, setItems }) {
  const { refresh } = useCatalog();
  const [name, setName] = useState("");
  const add = async () => {
    if (!name.trim()) return toast.error("Give the new card a name");
    try {
      const r = await api.post("/admin/spotlight", { partner: name.trim(), active: false });
      setItems([...items, r.data]); setName("");
      toast.success("Card added as hidden. Fill it in, switch Visible on and save.");
    } catch (x) { toast.error(errMsg(x)); }
  };
  const saved = (d) => { setItems(items.map((x) => (x.key === d.key ? d : x)).sort((a, b) => a.order - b.order)); refresh(); };
  const deleted = (k) => { setItems(items.filter((x) => x.key !== k)); refresh(); };
  return (
    <div data-testid="admin-spotlight-tab" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-3xl border border-dashed border-[#F7B282] bg-white p-4">
        <input data-testid="admin-spotlight-new-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="New offer name, e.g. HDFC Millennia" className={`${inputCls} mt-0 max-w-xs`} />
        <button data-testid="admin-spotlight-add" onClick={add} className="inline-flex items-center gap-1.5 rounded-full bg-[#2E936A] px-5 py-2.5 text-sm font-semibold text-white"><Plus className="h-4 w-4" />Add card</button>
      </div>
      {items.map((it) => <SpotlightEditor key={it.key} item={it} onSaved={saved} onDeleted={deleted} />)}
    </div>
  );
}

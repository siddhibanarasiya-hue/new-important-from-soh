import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { BRANDS as STATIC_BRANDS } from "@/data/brands";

const CatalogCtx = createContext(null);

// Older CMS copy replaced by the current site copy; any other admin-entered text is shown as-is.
const RENAMED = {
  "Find the best savings path. Every rupee matters.": "We do the math; You keep the savings.",
  "YuktiCart compares gift card discounts and cashback, then calculates the path that gives you the highest saving, before you pay.": "YuktiCart stacks gift card discounts and cashback to find your smartest savings combination before checkout.",
  "Shop by category": "Categories to Shop",
  "Brands you already shop": "Your Go-To Brands",
  "Pay less upfront, get more back later": "Save Before You Shop. Earn After You Shop.",
  "In Our Shoppers' Words": "Don't Just Take Our Word for It.",
  "One loop, five steps. Hover the orbit, tap a step, or let it play. The receipt on the right builds up as you go.": "Five steps from finding a store to tracking your savings. Tap any step to read it.",
};
const fresh = (v) => RENAMED[v] ?? v;
export const useCatalog = () => useContext(CatalogCtx);

const initials = (name) => name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

const toBrand = (d) => {
  const base = STATIC_BRANDS.find((s) => s.slug === d.slug);
  return {
    slug: d.slug, name: d.name, category: d.category,
    gc: d.gift_card_discount_pct, cb: d.cashback_pct, stackable: d.stackable,
    color: d.color || base?.color || "#172536",
    denoms: d.denoms?.length ? d.denoms : base?.denoms || [500, 1000, 2000, 5000],
    initials: initials(d.name), logo: d.logo_url || "", art: d.gift_card_art_url || "", featured: !!d.featured, fit: d.image_fit || "cover",
    validity: d.validity || "", expiry_date: d.expiry_date || "", region: d.region || "", redemption_instructions: d.redemption_instructions || "", refund_status: d.refund_status || "", usage_restrictions: d.usage_restrictions || "",
    show_howto: !!d.show_howto, redemption_steps: d.redemption_steps || "", example_order_value: d.example_order_value || "", tracking_time: d.tracking_time || "", confirmation_days: d.confirmation_days || "", partial_use: d.partial_use || "", trackier_url: d.trackier_url || "", redirect_tips: d.redirect_tips || "",
    saves: d.saves || 0, added_at: d.added_at || null,
  };
};

export function CatalogProvider({ children }) {
  const [brands, setBrands] = useState(STATIC_BRANDS);
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState({});
  const [spotlight, setSpotlight] = useState(null);

  const refresh = useCallback(() => {
    api.get("/catalog").then((r) => {
      if (r.data?.brands?.length) setBrands(r.data.brands.map(toBrand));
      setCategories(r.data?.categories || []);
    }).catch(() => {});
    api.get("/banners").then((r) => setBanners(r.data || {})).catch(() => {});
    api.get("/spotlight").then((r) => setSpotlight(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const value = useMemo(() => ({
    brands, categories, banners, refresh,
    brandBySlug: (slug) => brands.find((b) => b.slug === slug),
    spotlight,
    banner: (key) => { const b = banners[key] || {}; return { ...b, title: fresh(b.title), subtitle: fresh(b.subtitle) }; },
    shown: (key) => banners[key]?.active !== false,
    section: (key, defaults) => Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, fresh(banners[key]?.[k]) || v])),
  }), [brands, categories, banners, spotlight, refresh]);

  return <CatalogCtx.Provider value={value}>{children}</CatalogCtx.Provider>;
}

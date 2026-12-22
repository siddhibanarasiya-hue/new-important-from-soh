import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { BRANDS as STATIC_BRANDS } from "@/data/brands";

const CatalogCtx = createContext(null);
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
    banner: (key) => banners[key] || {},
    shown: (key) => banners[key]?.active !== false,
    section: (key, defaults) => Object.fromEntries(Object.entries(defaults).map(([k, v]) => [k, banners[key]?.[k] || v])),
  }), [brands, categories, banners, spotlight, refresh]);

  return <CatalogCtx.Provider value={value}>{children}</CatalogCtx.Provider>;
}

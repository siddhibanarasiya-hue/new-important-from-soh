import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState } from "react";
import { api } from "@/lib/api";

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [signInOpen, setSignInOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [buy, setBuy] = useState(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const [catalog, setCatalog] = useState({ open: false, query: "" });
  const [regionMode, setRegionMode] = useState(false);
  const [region, setRegion] = useState(null);
  const [walletVersion, bumpWallet] = useReducer((x) => x + 1, 0);
  const [reviewsVersion, bumpReviews] = useReducer((x) => x + 1, 0);
  const afterSignIn = useRef(null);

  useEffect(() => {
    if (!localStorage.getItem("yc_token")) return;
    api.get("/auth/me").then((r) => (r.data.profile_complete ? setUser(r.data) : localStorage.removeItem("yc_token"))).catch(() => localStorage.removeItem("yc_token"));
  }, []);

  const requireAuth = useCallback((fn) => {
    if (user) return fn();
    afterSignIn.current = fn;
    setSignInOpen(true);
  }, [user]);

  const completeSignIn = (token, u) => {
    localStorage.setItem("yc_token", token);
    setUser(u);
    setSignInOpen(false);
    bumpWallet();
    const fn = afterSignIn.current;
    afterSignIn.current = null;
    if (fn) setTimeout(fn, 200);
  };

  const closeSignIn = () => { afterSignIn.current = null; setSignInOpen(false); };

  const signOut = async () => {
    await api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("yc_token");
    setUser(null);
  };

  const openReview = () => { setBuy(null); requireAuth(() => setReviewOpen(true)); };
  const openBuy = (brand, face) => setBuy({ brand, face: face || brand.denoms[1] || brand.denoms[0] });

  const focusRegion = (key) => {
    setRegion(key);
    document.getElementById(`region-${key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const toggleRegionMode = () => {
    setRegionMode((m) => { if (m) setRegion(null); return !m; });
  };

  const value = {
    user, setUser, signInOpen, closeSignIn, completeSignIn, signOut, requireAuth,
    reviewOpen, setReviewOpen, openReview,
    buy, setBuy, openBuy,
    walletOpen, setWalletOpen, walletVersion, bumpWallet,
    reviewsVersion, bumpReviews,
    catalog, setCatalog,
    regionMode, toggleRegionMode, region, focusRegion,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export const regionClass = (region, key) =>
  `relative scroll-mt-28 rounded-[2rem] transition-[box-shadow] duration-300 ${
    region === key ? "shadow-[0_0_0_4px_#FAF6F1,0_0_0_7px_#F7B282]" : ""
  }`;

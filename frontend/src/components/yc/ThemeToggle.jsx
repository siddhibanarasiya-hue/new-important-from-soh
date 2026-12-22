import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const html = document.documentElement;

export const toggleTheme = () => localStorage.setItem("yc_theme", html.classList.toggle("dark") ? "dark" : "light");

export function useIsDark() {
  const [dark, setDark] = useState(() => html.classList.contains("dark"));
  useEffect(() => {
    const o = new MutationObserver(() => setDark(html.classList.contains("dark")));
    o.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => o.disconnect();
  }, []);
  return dark;
}

export default function ThemeToggle() {
  const dark = useIsDark();
  return (
    <button data-testid="theme-toggle-btn" onClick={toggleTheme} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-[#E2DDD6] text-[#172536] transition-[transform,background-color] duration-300 hover:rotate-12 hover:bg-[#FAF6F1] sm:grid">
      {dark ? <Sun className="h-4 w-4 text-[#F7B282]" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

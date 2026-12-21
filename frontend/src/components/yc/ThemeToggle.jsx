import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(() => localStorage.getItem("yc_theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("yc_theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <button data-testid="theme-toggle-btn" onClick={() => setDark((d) => !d)} aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full sm:h-10 sm:w-10 sm:border sm:border-[#E2DDD6] text-[#172536] transition-[transform,background-color] duration-300 hover:rotate-12 hover:bg-[#FAF6F1]">
      {dark ? <Sun className="h-4 w-4 text-[#F7B282]" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

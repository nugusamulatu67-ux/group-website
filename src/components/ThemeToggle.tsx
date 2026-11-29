"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "campus-theme";

export function ThemeToggle() {
  useEffect(() => {
    const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#111914" : "#1d2b24");
  }, []);

  function toggle() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#111914" : "#1d2b24");
    try { localStorage.setItem(THEME_KEY, next); } catch { /* Storage can be unavailable in private browsing. */ }
  }

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label="Switch color theme" title="Switch color theme">
      <Sun className="theme-icon-sun" /><Moon className="theme-icon-moon" />
    </button>
  );
}

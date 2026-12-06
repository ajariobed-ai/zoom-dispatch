"use client";

import { useCallback, useEffect, useState } from "react";

type Theme = "light" | "dark";
const preferenceKey = "zoom-dispatch-theme";

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

function savedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(preferenceKey);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function setDocumentTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.themeEnabled = "true";
}

function beginThemeWave() {
  for (const id of ["theme-wave-frequency", "theme-wave-scale"]) {
    const animation = document.getElementById(id) as SVGAnimationElement | null;
    try {
      animation?.beginElement();
    } catch {
      // The circular reveal still works if SVG filter animation is unavailable.
    }
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  const syncTheme = useCallback(() => {
    const next = savedTheme() ?? systemTheme();
    setDocumentTheme(next);
    setTheme(next);
  }, []);

  useEffect(() => {
    syncTheme();
    const onStorage = (event: StorageEvent) => {
      if (event.key === preferenceKey || event.key === null) syncTheme();
    };
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (savedTheme() === null) syncTheme();
    };
    window.addEventListener("storage", onStorage);
    media.addEventListener("change", onSystemChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      media.removeEventListener("change", onSystemChange);
      const root = document.documentElement;
      delete root.dataset.themeAnimation;
      root.style.removeProperty("--theme-origin-x");
      root.style.removeProperty("--theme-origin-y");
    };
  }, [syncTheme]);

  const toggleTheme = (origin: HTMLElement) => {
    const current = theme ?? (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    const next: Theme = current === "dark" ? "light" : "dark";
    const root = document.documentElement;
    try {
      window.localStorage.setItem(preferenceKey, next);
    } catch {
      // The current tab can still change themes when browser storage is unavailable.
    }

    const apply = () => {
      if (root.dataset.themeAnimation === "wave") beginThemeWave();
      setDocumentTheme(next);
      setTheme(next);
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startViewTransition = (document as Document & {
      startViewTransition?: (update: () => void) => { finished: Promise<void> };
    }).startViewTransition;

    if (reduceMotion) {
      apply();
      return;
    }

    const bounds = origin.getBoundingClientRect();
    root.style.setProperty("--theme-origin-x", String(bounds.left + bounds.width / 2) + "px");
    root.style.setProperty("--theme-origin-y", String(bounds.top + bounds.height / 2) + "px");

    const clearAnimation = () => {
      delete root.dataset.themeAnimation;
      root.style.removeProperty("--theme-origin-x");
      root.style.removeProperty("--theme-origin-y");
    };

    if (startViewTransition && CSS.supports("view-transition-name: root") && CSS.supports("clip-path: circle(1px at 0 0)")) {
      root.dataset.themeAnimation = "wave";
      try {
        const transition = startViewTransition.call(document, apply);
        transition.finished.then(clearAnimation, clearAnimation);
        return;
      } catch {
        clearAnimation();
      }
    }

    root.dataset.themeAnimation = "fade";
    apply();
    window.setTimeout(clearAnimation, 750);
  };

  const isDark = theme === "dark";
  const label = theme === null ? "Change color theme" : isDark ? "Switch to light mode" : "Switch to dark mode";

  return <button type="button" className="theme-toggle" aria-label={label} aria-pressed={isDark}
    title={label} onClick={event => toggleTheme(event.currentTarget)}>
    {isDark ? (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
    ) : (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.7 8.7 0 1 0 20.9 13Z" />
      </svg>
    )}
  </button>;
}

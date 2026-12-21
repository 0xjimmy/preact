import { signal } from "@preact/signals";

export type ThemeMode = "system" | "dark" | "light";

const key = "preact-shad:theme-mode";

function storedTheme(): ThemeMode {
  try {
    const value = window.localStorage.getItem(key);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

export const theme = signal<ThemeMode>(storedTheme());

if (typeof window !== "undefined") {
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    const mode = theme.peek();
    const dark = mode === "dark" || (mode === "system" && system.matches);
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
  }

  theme.subscribe((mode) => {
    applyTheme();
    try {
      const storage = window.localStorage;
      const value = mode === "system" ? null : mode;
      if (storage.getItem(key) === value) return;
      if (value === null) storage.removeItem(key);
      else storage.setItem(key, value);
    } catch {
      // The mode still works if storage is unavailable.
    }
  });
  system.addEventListener("change", applyTheme);
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) theme.value = storedTheme();
  });
}

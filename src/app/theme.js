// Three-way theme like tailwindcss.com: "light" | "dark" | "system".
// Light by default; the choice is remembered per browser.
const KEY = "practice-theme";
const media = window.matchMedia("(prefers-color-scheme: dark)");

export function getTheme() {
  try {
    const v = localStorage.getItem(KEY);
    return v === "dark" || v === "system" ? v : "light";
  } catch {
    return "light";
  }
}

const resolve = (pref) => (pref === "system" ? (media.matches ? "dark" : "light") : pref);

export function applyTheme(pref) {
  document.documentElement.dataset.theme = resolve(pref);
  try {
    localStorage.setItem(KEY, pref);
  } catch {
    /* storage blocked: theme still applies for this visit */
  }
}

// keep "system" in sync when the OS theme changes
media.addEventListener("change", () => {
  if (getTheme() === "system") applyTheme("system");
});

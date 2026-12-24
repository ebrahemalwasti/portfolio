export type Theme = "dark" | "light";
export function resolveTheme(saved: string | null, prefersLight: boolean): Theme {
  return saved === "dark" || saved === "light" ? saved : prefersLight ? "light" : "dark";
}
export function nextTheme(theme: string | undefined): Theme {
  return theme === "dark" ? "light" : "dark";
}
export function initTheme(): void {
  const button = document.getElementById("theme");
  const label = document.getElementById("theme-label");
  if (!button || !label) return;
  const root = document.documentElement;
  const update = () => {
    const next = nextTheme(root.dataset.theme);
    label.textContent = next === "light" ? "Switch to light theme" : "Switch to dark theme";
  };
  update();
  button.addEventListener("click", () => {
    root.dataset.theme = nextTheme(root.dataset.theme);
    try {
      localStorage.setItem("ea-theme", root.dataset.theme);
    } catch {
      /* Private browsing may deny persistence. */
    }
    update();
  });
}

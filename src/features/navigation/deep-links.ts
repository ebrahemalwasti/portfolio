const aliases = new Map([
  ["top", "home"],
  ["profile", "about"],
  ["stack", "expertise"],
  ["credentials", "education"],
  ["project-pharmamind-x", "pharmamind-x"],
  ["project-surgiguard", "surgiguard"],
  ["project-pharmamind-platform", "pharmamind-platform"],
]);
export function resolveHash(hash: string): string {
  try {
    const key = decodeURIComponent(hash.startsWith("#") ? hash.slice(1) : hash);
    return aliases.get(key) ?? key;
  } catch {
    return "";
  }
}
export function initDeepLinks(clearProjects: () => void): void {
  const openHash = () => {
    const key = resolveHash(location.hash);
    if (!key) return;
    const target = document.getElementById(key);
    if (!target) return;
    if (target.classList.contains("project")) {
      if (target.hidden) clearProjects();
      const details = target.querySelector("details");
      if (details) details.open = true;
      requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    } else if (aliases.has(location.hash.slice(1))) {
      requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
  };
  window.addEventListener("hashchange", openHash);
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
    if (link && link.hash === location.hash) openHash();
  });
  openHash();
}

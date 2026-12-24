export function initNavigation(): void {
  const nav = document.getElementById("nav"),
    menu = document.getElementById("menu");
  if (!nav || !menu) return;
  const mobile = matchMedia("(max-width:900px)");
  const close = () => {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Menu: Open navigation");
  };
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Menu: Close navigation" : "Menu: Open navigation");
  });
  document.addEventListener("click", (event) => {
    if (
      nav.classList.contains("open") &&
      event.target instanceof Node &&
      !menu.contains(event.target) &&
      !nav.contains(event.target)
    )
      close();
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Tab" && !event.shiftKey && nav.classList.contains("open")) {
      event.preventDefault();
      nav.querySelector("a")?.focus();
    }
  });
  nav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      close();
      menu.focus();
    }
  });
  mobile.addEventListener("change", close);
  const sections = [...document.querySelectorAll<HTMLElement>("main>section[id]")];
  const links = [...nav.querySelectorAll<HTMLAnchorElement>("a")];
  let ticking = false;
  const active = () => {
    let chosen = sections[0];
    const offset = mobile.matches ? 105 : 150;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= offset) chosen = section;
      else break;
    }
    for (const link of links) {
      if (chosen && link.hash === "#" + (chosen.id === "selected" ? "projects" : chosen.id))
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(active);
      }
    },
    { passive: true },
  );
  active();
}

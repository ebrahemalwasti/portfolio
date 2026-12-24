import { initForms } from "./forms";
import { initTheme } from "./theme/theme";
import { initNavigation } from "./navigation/navigation";
import { initProjects } from "./explorer/projects";
import { initSkills } from "./explorer/skills";
import { initDeepLinks } from "./navigation/deep-links";
export function initialize(): void {
  if (document.documentElement.classList.contains("js")) return;
  document.documentElement.classList.add("js");
  initTheme();
  initNavigation();
  const clear = initProjects();
  initSkills();
  initDeepLinks(clear);
  initForms();
}

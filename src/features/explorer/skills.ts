import { matchesSkill } from "./matching";
export function initSkills(): void {
  const query = document.querySelector<HTMLInputElement>("#skill-search");
  const domain = document.querySelector<HTMLSelectElement>("#skill-domain");
  const tools = document.getElementById("skill-tools");
  const count = document.getElementById("skill-count");
  const empty = document.getElementById("no-skills");
  const reset = document.getElementById("reset-skills");
  if (!query || !domain || !tools || !count || !empty || !reset) return;
  const groups = [...document.querySelectorAll<HTMLElement>(".skill-group")];
  const apply = () => {
    let visible = 0;
    for (const group of groups) {
      const show = matchesSkill(
        group.textContent ?? "",
        group.dataset.domain ?? "",
        query.value,
        domain.value,
      );
      group.hidden = !show;
      const details = group.querySelector("details");
      if (details) details.open = show && Boolean(query.value.trim() || domain.value);
      if (show) visible++;
    }
    count.textContent = `${visible} of ${groups.length} skill domains`;
    empty.hidden = visible !== 0;
  };
  query.addEventListener("input", apply);
  domain.addEventListener("change", apply);
  reset.addEventListener("click", () => {
    query.value = "";
    domain.value = "";
    apply();
  });
  tools.hidden = false;
  count.hidden = false;
  apply();
}

import { matchesProject, type ProjectIndex } from "./matching";
export function initProjects(): () => void {
  const query = document.querySelector<HTMLInputElement>("#project-search");
  const category = document.querySelector<HTMLSelectElement>("#category");
  const technology = document.querySelector<HTMLSelectElement>("#tech");
  const maturity = document.querySelector<HTMLSelectElement>("#maturity");
  const filters = document.getElementById("project-filters");
  const tools = document.getElementById("project-tools");
  const count = document.getElementById("project-count");
  const empty = document.getElementById("no-projects");
  const reset = document.getElementById("reset-projects");
  if (
    !query ||
    !category ||
    !technology ||
    !maturity ||
    !filters ||
    !tools ||
    !count ||
    !empty ||
    !reset
  )
    return () => {};
  const controls = { query, category, technology, maturity };
  const cards = [...document.querySelectorAll<HTMLElement>(".project")].map((card) => {
    const data: ProjectIndex = {
      text: [
        card.textContent,
        card.dataset.category,
        card.dataset.tech,
        card.dataset.maturity,
      ].join(" "),
      categories: (card.dataset.category ?? "").split("|"),
      technologies: (card.dataset.tech ?? "").split("|"),
      maturity: card.dataset.maturity ?? "",
      featured: card.dataset.featured === "true",
    };
    return { card, data };
  });
  function apply() {
    let visible = 0;
    for (const { card, data } of cards) {
      const show = matchesProject(data, {
        query: controls.query.value,
        category: controls.category.value,
        technology: controls.technology.value,
        maturity: controls.maturity.value,
      });
      card.hidden = !show;
      if (show) visible++;
    }
    if (count) count.textContent = `${visible} of ${cards.length} projects`;
    if (empty) empty.hidden = visible !== 0;
  }
  const fields = [query, category, technology, maturity];
  const clear = () => {
    fields.forEach((field) => {
      field.value = "";
    });
    apply();
  };
  query.addEventListener("input", apply);
  [category, technology, maturity].forEach((field) => field.addEventListener("change", apply));
  reset.addEventListener("click", clear);
  filters.hidden = false;
  tools.hidden = false;
  apply();
  return clear;
}

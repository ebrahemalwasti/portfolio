export interface ProjectIndex {
  text: string;
  categories: string[];
  technologies: string[];
  maturity: string;
  featured: boolean;
}
export interface ProjectFilters {
  query: string;
  category: string;
  technology: string;
  maturity: string;
}
export function normalize(value: string): string {
  return value.trim().toLowerCase();
}
export function matchesQuery(text: string, query: string): boolean {
  const needle = normalize(query);
  return needle === "" || needle.split(/\s+/).every((term) => normalize(text).includes(term));
}
export function matchesProject(project: ProjectIndex, filters: ProjectFilters): boolean {
  const category = normalize(filters.category);
  const technology = normalize(filters.technology);
  const maturity = normalize(filters.maturity);
  return (
    matchesQuery(project.text, filters.query) &&
    (!category ||
      (category === "featured"
        ? project.featured
        : project.categories.some((v) => normalize(v) === category))) &&
    (!technology || project.technologies.some((v) => normalize(v) === technology)) &&
    (!maturity || normalize(project.maturity) === maturity)
  );
}
export function matchesSkill(
  text: string,
  domain: string,
  query: string,
  selectedDomain: string,
): boolean {
  return (
    matchesQuery(text, query) &&
    (!normalize(selectedDomain) || normalize(domain) === normalize(selectedDomain))
  );
}

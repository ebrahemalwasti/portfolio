export interface OrderedEntry {
  id: string;
  data: { order: number; related: string[] };
}
export function ordered<T extends OrderedEntry>(entries: readonly T[]): T[] {
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}
export function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
}
export function validateRelationships(
  projects: readonly OrderedEntry[],
  sources: readonly OrderedEntry[],
): void {
  const projectIds = new Set(projects.map((p) => p.id));
  if (projectIds.size !== projects.length) throw new Error("Duplicate project identifier");
  for (const entry of sources) {
    for (const link of entry.data.related) {
      if (!projectIds.has(link))
        throw new Error(`Invalid project relationship: ${entry.id} → ${link}`);
    }
  }
}

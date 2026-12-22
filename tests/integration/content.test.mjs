import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const load = (name) =>
  JSON.parse(readFileSync(new URL(`../../src/content/${name}.json`, import.meta.url), "utf8"));
const projects = load("projects"),
  skills = load("skills"),
  experience = load("experience"),
  nav = load("navigation");
test("production baseline inventory, unique stable IDs and orders", () => {
  assert.equal(projects.length, 14);
  assert.equal(skills.length, 13);
  assert.equal(experience.length, 5);
  assert.equal(nav.length, 11);
  for (const items of [projects, skills, experience, nav])
    assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  for (const items of [projects, skills, experience])
    assert.equal(new Set(items.map((i) => i.order)).size, items.length);
  assert.equal(projects.filter((x) => x.featured).length, 6);
});
test("every case study has a diagram, substantive sections and valid related references", () => {
  const ids = new Set(projects.map((p) => p.id));
  for (const p of projects) {
    assert.ok(p.sections.length >= 3, p.id);
    assert.ok(p.diagram.length >= 2, p.id);
    assert.ok(p.technologies.length > 0, p.id);
    assert.ok(p.categories.includes(p.category), p.id);
    assert.ok(!p.related.includes(p.id), p.id);
  }
  for (const p of [...projects, ...skills, ...experience])
    for (const ref of p.related) assert.ok(ids.has(ref), `${p.id} → ${ref}`);
});

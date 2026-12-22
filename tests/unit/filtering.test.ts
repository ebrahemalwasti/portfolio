import assert from "node:assert/strict";
import test from "node:test";
import {
  matchesProject,
  matchesQuery,
  matchesSkill,
  normalize,
} from "../../src/features/explorer/matching.ts";
import { resolveHash } from "../../src/features/navigation/deep-links.ts";
import { resolveTheme, nextTheme } from "../../src/features/theme/theme.ts";
import { ordered, uniqueSorted, validateRelationships } from "../../src/lib/content.ts";

test("normalization and multi-word search are case-insensitive", () => {
  assert.equal(normalize("  Vision  "), "vision");
  assert.equal(matchesQuery("Automatic License Plate Recognition using YOLO", "plate YOLO"), true);
  assert.equal(matchesQuery("Automatic License Plate Recognition", "plate espresso"), false);
  assert.equal(matchesQuery("text", "   "), true);
});
const project = {
  text: "YOLO vision production",
  categories: ["Computer Vision", "Production AI"],
  technologies: ["YOLO", "OpenCV"],
  maturity: "Production",
  featured: true,
};
const blank = { query: "", category: "", technology: "", maturity: "" };
test("project facets combine with AND and match explicit featured field", () => {
  assert.equal(
    matchesProject(project, {
      ...blank,
      category: "featured",
      technology: "yolo",
      maturity: "Production",
      query: "vision",
    }),
    true,
  );
  assert.equal(
    matchesProject({ ...project, featured: false }, { ...blank, category: "featured" }),
    false,
  );
  assert.equal(matchesProject(project, { ...blank, category: "Research" }), false);
  assert.equal(matchesProject(project, { ...blank, technology: "Whisper" }), false);
  assert.equal(matchesProject(project, { ...blank, maturity: "Prototype" }), false);
});
test("skill filter respects selected domain and search terms", () => {
  assert.equal(matchesSkill("Graph learning · PyTorch", "ML", "graph pytorch", "ML"), true);
  assert.equal(matchesSkill("Graph learning", "ML", "graph", "Programming"), false);
});
test("legacy fragments and invalid encodings resolve safely", () => {
  assert.equal(resolveHash("#project-pharmamind-x"), "pharmamind-x");
  assert.equal(resolveHash("#profile"), "about");
  assert.equal(resolveHash("#%E0%A4%A"), "");
  assert.equal(resolveHash("#__proto__"), "__proto__");
});
test("theme preferences reject invalid persisted state", () => {
  assert.equal(resolveTheme("invalid", true), "light");
  assert.equal(resolveTheme("dark", true), "dark");
  assert.equal(resolveTheme(null, false), "dark");
  assert.equal(nextTheme("dark"), "light");
});
test("typed content ordering and missing references", () => {
  const a = { id: "a", data: { order: 2, related: ["b"] } },
    b = { id: "b", data: { order: 1, related: [] } };
  assert.deepEqual(
    ordered([a, b]).map((x) => x.id),
    ["b", "a"],
  );
  assert.deepEqual(uniqueSorted(["z", "A", "z"]), ["A", "z"]);
  assert.doesNotThrow(() => validateRelationships([a, b], [a, b]));
  assert.throws(() => validateRelationships([a], [a]), /Invalid project relationship/);
  assert.throws(() => validateRelationships([a, a], [a]), /Duplicate/);
});

import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { file } from "astro/loaders";

const order = z.number().int().positive();
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const nonempty = z.string().min(1);
const related = z.array(slug);
const projects = defineCollection({
  loader: file("src/content/projects.json"),
  schema: z
    .object({
      id: slug,
      order,
      featured: z.boolean(),
      title: nonempty,
      category: nonempty,
      categories: z.array(nonempty).min(1),
      maturity: nonempty,
      context: nonempty,
      summary: nonempty,
      technologies: z.array(nonempty).min(1),
      diagram: z.array(nonempty).min(2).max(6),
      caption: nonempty,
      sections: z.array(z.object({ title: nonempty, body: nonempty })).min(1),
      related,
    })
    .strict(),
});
const experience = defineCollection({
  loader: file("src/content/experience.json"),
  schema: z
    .object({
      id: slug,
      order,
      title: nonempty,
      date: nonempty,
      organization: nonempty,
      summary: nonempty,
      contributions: z.array(nonempty).min(1),
      related,
    })
    .strict(),
});
const skills = defineCollection({
  loader: file("src/content/skills.json"),
  schema: z
    .object({ id: slug, order, domain: nonempty, core: nonempty, study: nonempty, related })
    .strict(),
});
export const collections = { projects, experience, skills };

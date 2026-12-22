# Content maintenance

## Add or update a project

Edit src/content/projects.json. Provide a unique lowercase hyphenated id, unique order, category/categorical facets, maturity, technology list, summary, context, ordered diagram step labels, caption and substantive case-study sections. Set featured to true only for a featured project. Related entries must use existing project IDs. The project explorer, filter options, diagram and featured grid derive from this data.

## Experience and skills

Edit src/content/experience.json or src/content/skills.json. Maintain stable IDs and ordering. Use related project IDs; link titles are derived automatically. Shared profile links and site identity are maintained in source, not in build output.

## Editorial sections and metadata

Update the corresponding focused section in src/components/sections (About, Research, Leadership, Education, EngineeringApproach, Contact). Use semantic heading levels and existing design tokens. Preserve the public section IDs. Navigation order is in src/content/navigation.json. Metadata is in src/layouts/BaseLayout.astro; favicon, sitemap and robots are under public/.

## Resume

Replace the explicitly approved PDF in public/assets/documents and its accurately rendered preview in public/assets/images. Keep the stable public filename whenever compatible; update the Resume component metadata if the version changes. Do not publish a master CV or private verification report. Do not substitute an old resume.

## Validate and publish

Run npm run validate, npm run test:e2e, npm run release and npm run release:check. Review source and generated diffs together. Commit relevant source and release artifacts; do not commit dist/, node_modules/, screenshots, test reports or credentials. Open a PR, inspect CI, then merge to main and verify the actual Pages deployment.

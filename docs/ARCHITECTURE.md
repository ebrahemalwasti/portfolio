# Architecture

## Goals and constraints

Retain the public site at /portfolio/, existing content and one-page navigation, while turning a single HTML document into a reproducible static application. Build-time dependencies are permitted; client runtime dependencies are not.

## Boundaries and data flow

```mermaid
flowchart LR
  A[Typed content collections] --> B[Schema and relationship validation]
  B --> C[Astro section and case-study components]
  D[Design tokens and CSS families] --> C
  E[Native TypeScript features] --> F[Static HTML and browser assets]
  C --> F
  F --> G[Pages release artifacts]
  G --> H[Existing GitHub Pages deployment]
```

Projects have ordered, stable identifiers, maturity and technologies, architecture steps, detailed case-study entries and cross-project relationships. Experience and skills refer to the same project identifiers rather than duplicating link labels. Astro validates schemas as it loads data; relationship validation fails the build on an unknown reference. Rich editorial prose lives in focused section components where a generic schema would offer little benefit. Components render HTML at build time without shipping a framework runtime.

The diagram component derives desktop and vertical SVG representations from the same step list. SVG identifiers incorporate each project's slug and layout, preventing collisions. Descriptive text and relationships are visible in static HTML.

## Interaction boundaries

Search normalization and facet matching are pure functions. Project and skill explorers own the DOM controls and visible counts. Navigation manages scrolling and the mobile menu; deep linking resolves legacy fragments and delegates clearing project filters only when necessary. Theme uses a constrained local preference. A short guarded inline bootstrap avoids a theme flash; the compiled initialization module is deferred and idempotent. The PDF is a separate static asset with native view and download links, also usable with JavaScript disabled.

The selected work gallery links directly to six case studies. Its cover illustrations share a WebP sprite. The hero projects mathematical curves onto a canvas. It pauses when offscreen and honors reduced motion. Visitors without JavaScript see a static rendering of the initial form.

## Styles and routes

Styles follow the existing cascade in semantic modules: tokens, base, layout, editorial, explorer, other content and responsive rules. No CSS framework or component-scoped resets are needed. The only content route is the original portfolio root. Existing fragment links continue to resolve; a static 404 points back to the site. Astro's base path ensures assets resolve beneath /portfolio/.

## Release and testing

GitHub Pages currently publishes the root of main. The release script mirrors build files only, leaving history and unrelated artifacts untouched. This keeps Pages settings unchanged; the generated static files are unavoidable artifacts of branch-based hosting. The root output is not editable source. CI checks lockfile installation, types, lint, formatting, relations, build/link integrity, artifact freshness and browser tests. Browser tests compare the rendered canvas across form changes and check every project against the source collection. Dedicated browser tests cover desktop/mobile, themes, navigation and expanded disclosures, plus axe scans in selected states. Automated checks are not a guarantee of WCAG conformance or independent clinical/research validation.

No server, database, framework hydration, deployment credentials, external fonts or state library are needed.

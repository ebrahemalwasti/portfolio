# Ebrahem Alwasti — Engineering Portfolio

[Live website](https://ebrahemalwasti.github.io/portfolio/) · [Professional resume (PDF)](https://ebrahemalwasti.github.io/portfolio/assets/documents/Ebrahem_Alwasti_CV_V4.pdf)

A content-driven, progressively enhanced technical portfolio for AI/ML engineering, computer vision, agentic systems, software engineering research and technical leadership. This repository is the maintainable successor to the single-file portfolio; its existing public content, visual design and hash navigation are preserved.

## Architecture

Astro generates static HTML at build time. Structured project, experience and skill collections have validated schemas and stable relationships. Small native TypeScript modules implement search, filters, theme preference and compatible deep linking. Native CSS tokens and responsive layout rules preserve both themes. There is no client-side framework or backend.

    src/
      components/      Layout, sections, case studies, diagrams
      content/         Validated records and navigation
      features/        Browser interactions, pure matching logic
      layouts/         Shared HTML shell and assets
      lib/             Content validation and ordering
      pages/           Portfolio and static 404
      styles/          Tokens, base, layout and component families
    public/            Public resume, preview, favicon, crawling metadata
    tests/             Unit, integration, browser, axe and visual parity tests
    scripts/           Build/release integrity and test server
    docs/              Architecture, content guide, decisions

## Local development

Use Node.js 22.23.4 or newer (CI uses Node 22) and npm. From a fresh checkout:

    npm ci
    npm run dev

Open the URL printed by Astro, including the /portfolio/ base path. The repository deliberately maintains a single public page and historical hash links instead of imposing a new routing model.

## Quality gates

    npm run validate
    npx playwright install --with-deps chromium
    npm run test:e2e

Validation runs Astro strict checking, ESLint, Prettier, unit and integration tests, the static build, and generated asset/anchor checks. Browser tests exercise navigation, search, disclosure controls, theme persistence, responsive widths, deep links, resume access, JavaScript-disabled rendering and accessibility. Visual comparisons load the historical V2 commit directly from Git history; shallow clones may need a full fetch. A local Chromium executable can be supplied using PLAYWRIGHT_CHROMIUM_EXECUTABLE. See [Architecture](docs/ARCHITECTURE.md) and [Content guide](docs/CONTENT_GUIDE.md).

## Publishing

GitHub Pages already serves main from the repository root. That deployment configuration is intentionally preserved. Astro builds to dist/ (ignored), and `npm run release` mirrors only the static deployment artifacts to the root. The root index.html, 404.html, generated assets and public documents are release outputs; edit source instead. `npm run release:check` checks that committed artifacts match a fresh build. CI validates changes, while the existing Pages workflow publishes main. The old public resume URL remains available for compatibility; the site links only the approved V4 resume.

## Public-content boundary

All source and deployment artifacts are public. Include only approved professional content; exclude private employer information and unapproved documents. No private master CV, credentials or internal evaluation data belongs in this repository. See [Security](SECURITY.md). No license is asserted or added by this refactoring.

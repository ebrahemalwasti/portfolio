# ADR 001 — Static Astro architecture

**Decision:** Use Astro with validated JSON content collections, strict TypeScript and native CSS/DOM. Keep the single-page navigation and anchors.

**Alternatives:** A client SPA would add a runtime and change rendering/routing unnecessarily. Manually splitting HTML/CSS/JS would not provide reusable case-study rendering, schema validation or reproducible content generation.

**Consequences:** Build-time tooling and a lockfile are necessary; visitors receive static content with small feature modules. Rich editorial sections remain semantic Astro markup where generic fields would make editing more difficult.

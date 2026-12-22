# ADR 002 — Existing branch-based GitHub Pages

**Decision:** Keep the repository's existing main/root Pages deployment, generating index.html, 404.html and assets from the source. CI independently builds and checks committed release artifacts. No repository settings are changed.

**Alternatives:** Deploying dist directly through a custom Pages workflow would eliminate the release mirror but requires changing the existing Pages publishing source. A dedicated generated branch also changes publishing settings.

**Consequences:** A small set of production artifacts must be committed, reviewed and kept synchronized; this is the explicit compatibility cost of the current hosting arrangement. Build output elsewhere and temporary artifacts are ignored.

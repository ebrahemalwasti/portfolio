# Contributing

Use a focused branch and meaningful commits. Update source files, not generated HTML. Preserve the current public content and visual behavior unless a change is explicitly authorized. Add tests for new behavior and stable references for new content.

Run npm ci, npm run validate, npm run test:e2e, npm run release, and npm run release:check before proposing changes. Run npm run format when formatting checks fail. Review the complete diff for accidental private information or unrelated changes.

Do not include reports, screenshots, local configuration or credentials. CI is a necessary quality gate, not a reason to omit manual visual review.

# Security and public-content policy

Report suspected vulnerabilities privately to the portfolio owner via the professional contact address on the live website. Include only the minimum information needed to reproduce a defect. Do not publish secrets or exploit private systems.

This static site has no backend, authentication or form submission service. Keep dependencies locked and review updates. Browser interactions should use safe DOM APIs and locally stored display preferences only. Treat every repository file and generated artifact as public: do not commit private resumes, employer data, internal screenshots, access tokens, or unpublished restricted research material. External project performance and medical claims must remain within the approved public content.

Dependency advisories should be assessed against the actual build and publishing model. Astro, image processing and YAML tooling execute during local development or CI; they are not deployed as server endpoints. Do not expose the development server publicly or process untrusted documents, SVGs or image inputs in the build. Review `npm audit` reports and Dependabot alerts regularly.

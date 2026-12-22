import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";
export default [
  {
    ignores: [
      "dist/**",
      "assets/**",
      "public/**",
      "node_modules/**",
      ".astro/**",
      "test-results/**",
      "playwright-report/**",
      "index.html",
      "404.html",
    ],
  },
  ...tseslint.configs.recommended,
  ...astro.configs["flat/recommended"],
  { files: ["**/*.astro"], rules: { "@typescript-eslint/no-unused-vars": "off" } },
  {
    files: ["**/*.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
    },
  },
];

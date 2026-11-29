import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export const nextEslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@bakinfy/database",
                "@bakinfy/database/*",
                "@bakinfy/api",
                "@bakinfy/api/*",
                "@bakinfy/corporate",
                "@bakinfy/admin",
                "@bakinfy/locations",
                "**/apps/*",
                "**/services/*",
              ],
              message:
                "Apps must never import other apps, @bakinfy/database, or @bakinfy/api (ADR-001, ADR-002).",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default nextEslintConfig;

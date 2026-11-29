import baseEslintConfig from "@bakinfy/config/eslint/base";
import tseslint from "typescript-eslint";

export default tseslint.config(...baseEslintConfig, {
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: [
              "@bakinfy/database",
              "@bakinfy/auth",
              "@bakinfy/auth/*",
              "@bakinfy/api-client",
              "@bakinfy/api-client/*",
              "@bakinfy/contracts",
              "@bakinfy/api",
            ],
            message:
              "@bakinfy/ui must remain pure and browser-safe without server/database/business imports (docs/29).",
          },
        ],
      },
    ],
  },
});

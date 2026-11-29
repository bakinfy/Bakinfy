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
              "@bakinfy/ui",
              "@bakinfy/design-tokens",
              "@bakinfy/corporate",
              "@bakinfy/commerce",
              "@bakinfy/admin",
              "@bakinfy/locations",
              "**/apps/*",
            ],
            message:
              "Backend core (@bakinfy/backend) must never import frontend apps or UI/design-token packages.",
          },
        ],
      },
    ],
  },
});

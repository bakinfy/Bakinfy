import tseslint from "typescript-eslint";

export const baseEslintConfig = tseslint.config(
  {
    ignores: ["dist/**", "node_modules/**"],
  },
  ...tseslint.configs.recommended,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
);

export default baseEslintConfig;

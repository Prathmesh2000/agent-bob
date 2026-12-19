import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";

const forbidFrom = (names, message) => ({
  patterns: names.map((name) => ({ group: [name], message })),
});

const awsSdk = ["@aws-sdk/*", "aws-cdk-lib", "aws-cdk-lib/*", "aws-lambda", "@types/aws-lambda"];
const iface = ["@atm/api", "@atm/cli", "@atm/mcp", "@atm/workers", "@atm/action"];

export default tseslint.config(
  { ignores: ["**/dist/**", "**/node_modules/**", "**/cdk.out/**", "coverage/**"] },
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      // Convention: no `any` without a reason. Disable per line with `-- reason`.
      "@typescript-eslint/no-explicit-any": "error",
      "no-console": "error",
      "no-restricted-syntax": [
        "error",
        { selector: "ExportDefaultDeclaration", message: "No default exports; use named exports." },
      ],
    },
  },
  {
    // packages/core: pure domain logic. No interfaces, no AWS/HTTP SDKs (INV-I6, REPO-RULES 6).
    files: ["packages/core/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        forbidFrom([...iface, ...awsSdk], "core must not import interfaces or AWS SDKs."),
      ],
    },
  },
  {
    // Interfaces depend on sdk/core, never on each other.
    files: ["packages/api/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        forbidFrom(
          iface.filter((n) => n !== "@atm/api"),
          "Interfaces must not import each other.",
        ),
      ],
    },
  },
  {
    files: ["packages/cli/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        forbidFrom(
          [...iface.filter((n) => n !== "@atm/cli"), "@atm/core", ...awsSdk],
          "CLI is thin: use @atm/sdk only.",
        ),
      ],
    },
  },
  {
    files: ["packages/mcp/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        forbidFrom(
          [...iface.filter((n) => n !== "@atm/mcp"), "@atm/core", ...awsSdk],
          "MCP adapter is thin: use @atm/sdk only.",
        ),
      ],
    },
  },
  {
    files: ["packages/sdk/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        forbidFrom(
          [...iface, "@atm/core", ...awsSdk],
          "sdk must not import core, interfaces, or AWS SDKs.",
        ),
      ],
    },
  },
  {
    files: ["**/*.config.{js,mjs,ts}"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: ["**/*.js", "**/*.mjs"],
    ...tseslint.configs.disableTypeChecked,
  },
);

/*
 * eslint.config.mjs · regras de JavaScript, React, hooks e acessibilidade.
 * Roda no CI e antes de cada commit; um aviso já barra, como no react-scripts.
 */
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default [
  js.configs.recommended,
  /* catch sem uso do erro é escolha do projeto, como já era no react-scripts */
  { rules: { "no-unused-vars": ["error", { caughtErrors: "none" }] } },
  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      sourceType: "module",
      globals: { ...globals.browser },
    },
    settings: { react: { version: "detect" } },
    plugins: { react, "react-hooks": reactHooks, "jsx-a11y": jsxA11y },
    rules: {
      ...react.configs.flat.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      "react/prop-types": "off",
      "react/react-in-jsx-scope": "off",
      /* O React 18 só aceita o atributo em minúsculas. */
      "react/no-unknown-property": ["error", { ignore: ["fetchpriority"] }],
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    files: ["src/**/*.test.{js,jsx}", "src/setupTests.js"],
    languageOptions: { globals: { ...globals.browser, ...globals.vitest, global: "readonly" } },
  },
  {
    files: ["scripts/**/*.js"],
    languageOptions: { sourceType: "commonjs", globals: { ...globals.node } },
  },
];
/* fim de eslint.config.mjs */

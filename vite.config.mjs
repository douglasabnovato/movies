/*
 * vite.config.mjs · servidor local, build do site e testes (Vitest).
 * Caminhos relativos: o mesmo build serve no GitHub Pages (/movies/) e na raiz, usada nos testes de navegador.
 * O servidor local só atende este computador: é o padrão do Vite.
 */
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "./",
  /* A chave da TMDB mantém o nome antigo; só variáveis com este começo chegam ao código. */
  envPrefix: "REACT_APP_",
  plugins: [react()],
  server: { port: 3000 },
  build: { outDir: "build", assetsDir: "static", sourcemap: true },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
    include: ["src/**/*.test.{js,jsx}"],
    coverage: {
      include: ["src/**/*.{js,jsx}"],
      exclude: ["src/index.jsx", "src/setupTests.js", "src/**/*.test.{js,jsx}"],
      thresholds: { statements: 85, branches: 80, functions: 80, lines: 85 },
    },
  },
});
/* fim de vite.config.mjs */

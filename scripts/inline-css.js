/*
 * Depois do build, leva o CSS para dentro do index.html, para ele não bloquear a primeira pintura.
 * Também baixa a prioridade do JavaScript: a página já traz conteúdo pronto, e ele não deve disputar a rede com ela.
 */
const fs = require("fs");
const path = require("path");

const build = path.join(__dirname, "..", "build");
const page = path.join(build, "index.html");
const html = fs.readFileSync(page, "utf8");
const inlined = html.replace(/<link rel="stylesheet"[^>]*href="[^"]*?(static\/[^"]+\.css)">/, (_, file) => {
  const css = fs.readFileSync(path.join(build, file), "utf8").replace(/\/\*# sourceMappingURL=.*?\*\//, "");
  return `<style>${css}</style>`;
});
if (inlined === html) throw new Error("CSS do build não encontrado em index.html");
const light = inlined.replace('<script type="module"', '<script type="module" fetchpriority="low"');
if (light === inlined) throw new Error("JavaScript do build não encontrado em index.html");
fs.writeFileSync(page, light);
/* fim de inline-css.js */

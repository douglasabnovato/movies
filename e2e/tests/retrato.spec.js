/* Retrato da Home no build (#89): o servidor de teste não grava retrato, então o teste o injeta no HTML. */
const { test, expect } = require("@playwright/test");
const { mockTmdb } = require("./tmdb");
const { injetarRetrato } = require("../../scripts/home-snapshot-lib");

/* PNG de 1 × 1 px: basta para o navegador carregar o pôster. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);
const HORA = 60 * 60 * 1000;
const filme = (id, title, poster_path) => ({ id, title, original_title: title, poster_path, release_date: "2020-01-02" });
const RETRATO = { page: 1, total_pages: 3, total_results: 60, results: [filme(10, "Filme do Retrato", "/velho.jpg")] };

async function prepararRetrato(page, { idadeMs, popular, posterNoSite }) {
  await mockTmdb(page);
  if (popular !== undefined) {
    await page.route("https://api.themoviedb.org/3/movie/popular**", (route) =>
      popular ? route.fulfill({ json: popular }) : route.fulfill({ status: 500, json: {} }),
    );
  }
  await page.route("https://image.tmdb.org/**", (route) => route.fulfill({ body: PNG, contentType: "image/png" }));
  if (posterNoSite) {
    await page.route(`**/${posterNoSite}`, (route) => route.fulfill({ body: PNG, contentType: "image/png" }));
  }
  /* Só o documento da Home, no servidor local do teste. */
  await page.route((url) => url.hostname === "127.0.0.1" && url.pathname === "/", async (route) => {
    const resposta = await route.fetch();
    const html = injetarRetrato(await resposta.text(), RETRATO, new Date(Date.now() - idadeMs).toISOString(), posterNoSite);
    return route.fulfill({ response: resposta, body: html });
  });
  /* Guarda cada pôster que passou pelo esqueleto, antes de o React trocá-lo. */
  await page.addInitScript(() => {
    window.__posteres = [];
    window.__blocoCinza = false;
    window.__velhoVisivel = false;
    new MutationObserver(() => {
      const img = document.querySelector("#shell-first img");
      if (img && window.__posteres[window.__posteres.length - 1] !== img.src) window.__posteres.push(img.src);
      if (img && /velho\.jpg$/.test(img.src) && getComputedStyle(img).visibility !== "hidden") window.__velhoVisivel = true;
      if (document.querySelector("#shell-first .skeleton-poster")) window.__blocoCinza = true;
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
  });
}

test("com retrato vencido, o esqueleto troca o pôster pelo da lista nova", async ({ page }) => {
  const popular = { page: 1, total_pages: 3, results: [filme(20, "Filme Novo", "/novo.jpg")] };
  await prepararRetrato(page, { idadeMs: 72 * HORA, popular });
  await page.goto("/");
  await expect(page.getByText("Filme Novo")).toBeVisible();
  const posteres = await page.evaluate(() => window.__posteres);
  expect(posteres[posteres.length - 1]).toMatch(/\/novo\.jpg$/);
  expect(await page.evaluate(() => window.__velhoVisivel)).toBe(false);
  await expect(page.getByText("Filme do Retrato")).toHaveCount(0);
});

test("com retrato vencido e a API fora, o esqueleto volta ao bloco cinza", async ({ page }) => {
  await prepararRetrato(page, { idadeMs: 72 * HORA, popular: null });
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => window.__blocoCinza)).toBe(true);
  await expect(page.locator("#app-shell")).toHaveCount(0);
});

test("com retrato válido, o esqueleto mantém o pôster gravado e a lista não vem da API", async ({ page }) => {
  const popular = { page: 1, total_pages: 3, results: [filme(20, "Filme Novo", "/novo.jpg")] };
  const chamadas = [];
  page.on("request", (pedido) => {
    if (new URL(pedido.url()).pathname === "/3/movie/popular") chamadas.push(pedido.url());
  });
  await prepararRetrato(page, { idadeMs: 47 * HORA, popular });
  await page.goto("/");
  await expect(page.getByText("Filme do Retrato")).toBeVisible();
  /* O React já montou a lista: o esqueleto saiu, e nenhum outro pôster passou por ele. */
  await expect(page.locator("#app-shell")).toHaveCount(0);
  const posteres = await page.evaluate(() => window.__posteres);
  expect(posteres).toHaveLength(1);
  expect(posteres[0]).toMatch(/\/velho\.jpg$/);
  expect(await page.evaluate(() => window.__velhoVisivel)).toBe(true);
  expect(await page.evaluate(() => window.__blocoCinza)).toBe(false);
  await expect(page.getByText("Filme Novo")).toHaveCount(0);
  expect(chamadas).toEqual([]);
});

/* Pedidos do primeiro pôster, no site e na TMDB. */
function anotarPosteres(page) {
  const pedidos = [];
  page.on("request", (pedido) => {
    if (/velho/.test(pedido.url())) pedidos.push(pedido.url());
  });
  return pedidos;
}

for (const [caso, idadeMs] of [
  ["válido", 1 * HORA],
  ["vencido e o mesmo filme em primeiro", 72 * HORA],
]) {
  test(`com o pôster guardado no site e o retrato ${caso}, a Home não o pede à TMDB`, async ({ page }) => {
    const pedidos = anotarPosteres(page);
    await prepararRetrato(page, { idadeMs, popular: RETRATO, posterNoSite: "static/poster-velho.webp" });
    await page.goto("/");
    await expect(page.locator("#app-shell")).toHaveCount(0);
    const cartao = page.locator(".film img").first();
    await expect(cartao).toHaveAttribute("src", "./static/poster-velho.webp");
    await expect.poll(() => cartao.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    expect(pedidos.length).toBeGreaterThan(0);
    expect(pedidos.filter((url) => url.includes("image.tmdb.org"))).toEqual([]);
  });
}

for (const [caso, tmdbNoAr, esperado] of [
  ["o cartão tenta a TMDB", true, /image\.tmdb\.org\/t\/p\/w342\/velho\.jpg$/],
  ["e a TMDB também, o cartão mostra a imagem de reserva", false, /placeholder\.svg$/],
]) {
  test(`com a cópia do pôster quebrada no site, ${caso}`, async ({ page }) => {
    await prepararRetrato(page, { idadeMs: HORA, popular: RETRATO, posterNoSite: "static/poster-velho.webp" });
    await page.route("**/static/poster-velho.webp", (route) => route.fulfill({ status: 404, body: "" }));
    if (!tmdbNoAr) await page.route("https://image.tmdb.org/**", (route) => route.abort());
    await page.goto("/");
    const cartao = page.locator(".film img").first();
    await expect(cartao).toHaveAttribute("src", esperado);
    await expect.poll(() => cartao.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  });
}

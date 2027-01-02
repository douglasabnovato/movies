/* O foco do teclado entre a lista e a ficha (#147): vai ao título ao abrir, volta ao filme de origem e não é movido na primeira abertura */
const { test, expect } = require("@playwright/test");
const { detail, mockTmdb } = require("./tmdb");

const FILMES = Array.from({ length: 20 }, (_, i) => ({ id: i + 1, title: `Filme ${i + 1}`, poster_path: null, release_date: "2020-01-02" }));
const filme = (page, n) => page.getByRole("link", { name: new RegExp(`^Filme ${n} `) });
const ficha = (page, n) => page.getByRole("heading", { name: `Detalhe ${n}`, exact: true });
const rolagem = (page) => page.evaluate(() => Math.round(window.scrollY));

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await mockTmdb(page);
  await page.route("https://api.themoviedb.org/3/movie/popular**", (route) => route.fulfill({ json: { results: FILMES, total_pages: 3 } }));
});

/* Abre um filme do meio da lista pelo teclado, e devolve a rolagem de antes */
async function abrirPeloTeclado(page, n) {
  await filme(page, n).focus();
  const antes = await rolagem(page);
  expect(antes).toBeGreaterThan(300);
  await page.keyboard.press("Enter");
  await expect(ficha(page, n)).toBeFocused();
  return antes;
}

for (const [como, voltar] of [
  ["pelo link da ficha", (page) => page.getByRole("link", { name: "Voltar aos filmes", exact: true }).press("Enter")],
  ["pelo Voltar do navegador", (page) => page.goBack()],
]) {
  test(`abre com o foco no título e volta ${como} ao mesmo filme, na mesma altura`, async ({ page }) => {
    await page.goto("/#/?page=2");
    const antes = await abrirPeloTeclado(page, 12);
    await voltar(page);
    await expect(page).toHaveURL(/page=2/);
    await expect(filme(page, 12)).toBeFocused();
    await expect.poll(() => rolagem(page)).toBe(antes);
  });
}

test("na primeira abertura, na lista ou direto na ficha, o foco não é movido", async ({ page }) => {
  const foco = () => page.evaluate(() => document.activeElement.tagName);
  await page.goto("/");
  await expect(filme(page, 1)).toBeVisible();
  expect(await foco()).toBe("BODY");

  await page.goto("about:blank");
  await page.goto("/#/movie/7");
  await expect(ficha(page, 7)).toBeVisible();
  await expect(page).toHaveTitle(/^Detalhe 7/);
  expect(await foco()).toBe("BODY");
});

test("depois da volta, mudar a lista não leva o foco ao filme", async ({ page }) => {
  await page.goto("/");
  await abrirPeloTeclado(page, 12);
  await page.goBack();
  await expect(filme(page, 12)).toBeFocused();
  /* Pelo endereço, com o foco já fora da lista: vai à página 2 e volta à lista de origem */
  await page.evaluate(() => document.activeElement.blur());
  for (const [endereco, n] of [["#/?page=2", 2], ["#/", 1]]) {
    await page.evaluate((e) => (window.location.hash = e), endereco);
    await expect(page.getByRole("button", { name: `Página ${n}`, exact: true })).toHaveAttribute("aria-current", "page");
    await expect(filme(page, 12)).toBeVisible();
  }
  /* A lista da página 1 vem da memória, sem pedido para esperar */
  await page.waitForTimeout(500);
  await expect(page.locator("body")).toBeFocused();
});

test("de uma recomendação para outra ficha, e na volta a um filme já visto, o foco vai ao título", async ({ page }) => {
  await page.route("https://api.themoviedb.org/3/movie/5?**", (route) => route.fulfill({ json: { ...detail(5), recommendations: { results: [FILMES[7]] } } }));
  await page.goto("/");
  await filme(page, 5).press("Enter");
  await expect(ficha(page, 5)).toBeFocused();
  await filme(page, 8).press("Enter");
  await expect(ficha(page, 8)).toBeFocused();
  await page.goBack();
  await expect(ficha(page, 5)).toBeFocused();
  await page.goForward();
  await expect(ficha(page, 8)).toBeFocused();
});

test("quem já foi para outro lugar enquanto a ficha carrega fica lá", async ({ page }) => {
  let soltar;
  const espera = new Promise((pronto) => (soltar = pronto));
  await page.route("https://api.themoviedb.org/3/movie/5?**", async (route) => {
    await espera;
    await route.fallback();
  });
  await page.goto("/");
  await filme(page, 5).click();
  const marca = page.getByRole("link", { name: "Movies, voltar para a lista de filmes" });
  await marca.focus();
  soltar();
  await expect(ficha(page, 5)).toBeVisible();
  await expect(marca).toBeFocused();
});
/* fim de foco.spec.js */

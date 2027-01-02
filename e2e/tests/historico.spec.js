/* Voltar e Avançar do navegador desfazem e refazem a troca de página, de gênero e a busca (#144) */
const { test, expect } = require("@playwright/test");
const { mockTmdb } = require("./tmdb");

test.beforeEach(async ({ page }) => {
  await mockTmdb(page);
  await page.goto("/");
  await expect(page.getByText("Filme Popular")).toBeVisible();
});

const pagina = (page, n) => expect(page.getByRole("button", { name: `Página ${n}`, exact: true })).toHaveAttribute("aria-current", "page");

test("da página 3, Voltar leva à 2, à 1, e Avançar refaz", async ({ page }) => {
  for (const n of [2, 3]) {
    await page.getByRole("button", { name: "Próxima página" }).click();
    await pagina(page, n);
  }
  await page.goBack();
  await pagina(page, 2);
  await expect(page).toHaveURL(/page=2/);
  await page.goBack();
  await pagina(page, 1);
  await page.goForward();
  await pagina(page, 2);
});

test("Voltar desfaz o gênero", async ({ page }) => {
  const genero = page.getByRole("button", { name: "Ação" });
  await genero.click();
  await expect(page.getByText("Filme de Ação")).toBeVisible();
  await page.goBack();
  await expect(genero).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Filme Popular")).toBeVisible();
  await page.goForward();
  await expect(genero).toHaveAttribute("aria-pressed", "true");
});

test("a busca digitada aos poucos cria uma entrada só, e Voltar limpa o campo", async ({ page }) => {
  const campo = page.getByLabel("Buscar filme pelo nome");
  const entradas = () => page.evaluate(() => window.history.length);
  const antes = await entradas();
  /* Uma pausa maior que a espera da busca depois de cada pedaço: cada um vira uma busca */
  for (const [pedaco, endereco] of [["bus", /search=bus$/], ["ca", /search=busca$/], ["do", /search=buscado$/]]) {
    await campo.pressSequentially(pedaco);
    await expect(page).toHaveURL(endereco);
  }
  await expect(page.getByText("Filme Buscado")).toBeVisible();
  expect(await entradas()).toBe(antes + 1);

  await page.goBack();
  await expect(campo).toHaveValue("");
  await expect(page.getByText("Filme Popular")).toBeVisible();
  await page.goForward();
  await expect(campo).toHaveValue("buscado");
  await expect(page.getByText("Filme Buscado")).toBeVisible();
});
/* Diz em que elemento está o foco */
const foco = (page) => page.evaluate(() => document.activeElement.closest(".film")?.querySelector("h3").textContent ?? document.activeElement.tagName);

test("com o foco num filme, Voltar e Avançar o levam ao primeiro da lista nova", async ({ page }) => {
  const avisos = page.locator('p.sr-only[role="status"]');
  await page.getByRole("button", { name: "Próxima página" }).click();
  await expect(avisos).toContainText("Página 2 de 3");
  await page.locator(".film a").last().focus();
  await page.goBack();
  await expect(avisos).toContainText("Página 1 de 3");
  await expect.poll(() => foco(page)).toBe("Filme Popular");
  await page.goForward();
  await expect(avisos).toContainText("Página 2 de 3");
  await expect.poll(() => foco(page)).toBe("Filme Popular");
});

test("sem o foco na lista, Voltar não o move", async ({ page }) => {
  const avisos = page.locator('p.sr-only[role="status"]');
  await page.getByRole("button", { name: "Próxima página" }).click();
  await expect(avisos).toContainText("Página 2 de 3");
  /* Passou por um filme e saiu: o foco não está mais na lista */
  await page.locator(".film a").first().focus();
  await page.evaluate(() => document.activeElement.blur());
  await page.goBack();
  await expect(avisos).toContainText("Página 1 de 3");
  await page.waitForTimeout(300);
  expect(await foco(page)).toBe("BODY");
});
/* fim de historico.spec.js */

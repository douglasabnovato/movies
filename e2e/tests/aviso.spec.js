/*
 * aviso.spec.js · aviso para quem usa um navegador que não consegue abrir o site.
 * O navegador antigo é simulado trocando o JavaScript do site por um código com erro de sintaxe.
 */
const { test, expect } = require("@playwright/test");
const { mockTmdb } = require("./tmdb");

const aviso = (page) => page.locator("#aviso-navegador");

test.beforeEach(({ page }) => mockTmdb(page));

for (const endereco of ["/", "/#/movie/1"]) {
  test(`JavaScript que o navegador não entende: o aviso aparece em ${endereco}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.route("**/static/*.js", (route) =>
      route.fulfill({ contentType: "text/javascript", body: "sintaxe que o navegador não entende" }),
    );
    await page.goto(endereco);
    await expect(aviso(page)).toBeVisible({ timeout: 10000 });
    await expect(aviso(page)).toContainText("atualize o navegador");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("navegador atual: o aviso não aparece", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Filme Popular").first()).toBeVisible();
  await page.waitForTimeout(5500);
  await expect(aviso(page)).toBeHidden();
});
test("montagem atrasada: o aviso sai quando a página abre", async ({ page }) => {
  await page.route("**/static/*.js", (route) => route.fulfill({ contentType: "text/javascript", body: "" }));
  await page.goto("/");
  await expect(aviso(page)).toBeVisible({ timeout: 10000 });
  await page.evaluate(() => {
    document.getElementById("app-shell").remove();
  });
  await expect(aviso(page)).toBeHidden();
});
/* fim de aviso.spec.js */

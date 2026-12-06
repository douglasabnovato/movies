/* Textos legíveis no celular (#113): nenhum texto visível abaixo de 12 px (o mínimo do audit font-size do Lighthouse),
   e o nome acessível de cada card começa pelo texto que aparece (WCAG 2.5.3, Label in Name) */
const { test, expect } = require("@playwright/test");
const { mockTmdb } = require("./tmdb");

const MINIMO = 12;

/* Cada elemento visível com texto próprio (nó de texto direto, sem contar o dos filhos) e o tamanho da fonte calculado */
const textosPequenos = (page) =>
  page.evaluate((minimo) => {
    const pequenos = [];
    for (const el of document.body.querySelectorAll("*")) {
      const proprio = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent.trim()).join(" ").trim();
      if (!proprio) continue;
      const estilo = getComputedStyle(el);
      const caixa = el.getBoundingClientRect();
      if (estilo.visibility === "hidden" || estilo.display === "none" || caixa.width === 0 || caixa.height === 0) continue;
      if (el.closest("[aria-hidden='true']") || el.closest(".sr-only, .visually-hidden")) continue;
      const tamanho = parseFloat(estilo.fontSize);
      if (tamanho < minimo) pequenos.push(`${el.tagName.toLowerCase()}.${[...el.classList].join(".")} ${tamanho}px "${proprio.slice(0, 30)}"`);
    }
    return [...new Set(pequenos)];
  }, MINIMO);

test.beforeEach(async ({ page }) => {
  await mockTmdb(page);
});

for (const width of [320, 375, 768]) {
  test(`em ${width} px nenhum texto da página inicial fica abaixo de ${MINIMO} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await expect(page.getByText("Filme Popular")).toBeVisible();
    await page.getByRole("button", { name: "Ação" }).click();
    await expect(page.getByText("Filme de Ação")).toBeVisible();
    await page.locator("footer").scrollIntoViewIfNeeded();
    expect(await textosPequenos(page)).toEqual([]);
  });
}

test("o nome acessível de cada card começa pelo título que aparece", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByText("Filme Popular")).toBeVisible();
  const cards = page.locator("article.film a");
  expect(await cards.count()).toBeGreaterThan(0);
  for (const card of await cards.all()) {
    const titulo = (await card.locator(".title-movie").innerText()).trim();
    expect(await card.getAttribute("aria-label")).toBeNull();
    const literal = [...titulo].map((c) => (/[\p{L}\p{N}\s]/u.test(c) ? c : `\\${c}`)).join("");
    await expect(card).toHaveAccessibleName(new RegExp(`^${literal}`));
  }
});

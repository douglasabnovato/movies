/* O aviso com o total e a página, só para o leitor de tela (#148) */
const { test, expect } = require("@playwright/test");
const { mockTmdb } = require("./tmdb");

/* Guarda cada texto que o aviso mostra, na ordem: o leitor de tela lê um por mudança */
async function ouvir(page) {
  await page.evaluate(() => {
    window.lidos = [];
    const aviso = document.querySelector('p.sr-only[role="status"]');
    new MutationObserver(() => aviso.textContent && window.lidos.push(aviso.textContent)).observe(aviso, { childList: true, characterData: true, subtree: true });
  });
  return () => page.evaluate(() => window.lidos);
}

test.beforeEach(async ({ page }) => {
  await mockTmdb(page);
  await page.goto("/");
  await expect(page.getByText("Filme Popular")).toBeVisible();
});

test("a primeira carga fica em silêncio", async ({ page }) => {
  await expect(page.locator('p.sr-only[role="status"]')).toHaveText("");
});

test("cada busca, gênero ou página é anunciado uma vez, com o total e a página", async ({ page }) => {
  const lidos = await ouvir(page);
  const esperados = [];
  const conferir = async (texto) => {
    esperados.push(texto);
    await expect.poll(lidos).toEqual(esperados);
  };

  await page.getByLabel("Buscar filme pelo nome").pressSequentially("buscado", { delay: 30 });
  await expect(page.getByText("Filme Buscado")).toBeVisible();
  await conferir("1.234 filmes encontrados. Página 1 de 3.");

  /* O total é o mesmo, e o aviso sai de novo */
  await page.getByRole("button", { name: "Ação" }).click();
  await expect(page.getByText("Filme de Ação")).toBeVisible();
  await conferir("1.234 filmes encontrados. Página 1 de 3.");

  await page.getByRole("button", { name: "Próxima página" }).click();
  await conferir("1.234 filmes encontrados. Página 2 de 3.");

  /* A página 1 já foi vista e vem da memória */
  await page.getByRole("button", { name: "Página anterior" }).click();
  await conferir("1.234 filmes encontrados. Página 1 de 3.");
});
/* fim de total.spec.js */

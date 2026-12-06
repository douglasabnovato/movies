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

/* A reserva de altura dos gêneros (R19 do #122): com as etiquetas a 12 px, a caixa não pode crescer quando os gêneros chegam,
   senão a lista de filmes desce (CLS). Usa os 19 gêneros da TMDB em português e segura a resposta para medir antes e depois. */
const GENEROS_TMDB = ["Ação", "Aventura", "Animação", "Comédia", "Crime", "Documentário", "Drama", "Família", "Fantasia", "História",
  "Terror", "Música", "Mistério", "Romance", "Ficção científica", "Cinema TV", "Thriller", "Guerra", "Faroeste"];

for (const width of [320, 360, 375, 390, 400, 412, 430, 480, 540, 560, 600, 680, 768]) {
  test(`em ${width} px a caixa dos gêneros não cresce quando eles chegam`, async ({ page }) => {
    let soltar;
    const chegou = new Promise((r) => (soltar = r));
    await page.route("https://api.themoviedb.org/3/genre/movie/list**", async (route) => {
      await chegou;
      await route.fulfill({ json: { genres: GENEROS_TMDB.map((name, i) => ({ id: 100 + i, name })) } });
    });
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await expect(page.getByText("Filme Popular")).toBeVisible();
    const caixa = page.locator(".filter-box");
    const antes = await caixa.evaluate((el) => el.getBoundingClientRect().height);
    soltar();
    await expect(page.getByRole("button", { name: "Faroeste" })).toBeVisible();
    const depois = await caixa.evaluate((el) => {
      const topo = el.getBoundingClientRect().top;
      const fim = Math.max(...[...el.children].map((c) => c.getBoundingClientRect().bottom));
      return { altura: el.getBoundingClientRect().height, conteudo: fim - topo };
    });
    expect(depois.altura).toBe(antes);
    // As etiquetas não esticam para ocupar a folga: a altura de cada uma é a da própria linha de texto com o padding e a borda
    const esticadas = await caixa.locator(".filter-tag").evaluateAll((els) =>
      els
        .map((e) => {
          const s = getComputedStyle(e);
          const linha = s.lineHeight === "normal" ? parseFloat(s.fontSize) * 1.25 : parseFloat(s.lineHeight);
          const propria = linha + ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce((t, k) => t + parseFloat(s[k]), 0);
          return { nome: e.textContent.trim(), altura: e.getBoundingClientRect().height, propria };
        })
        .filter((m) => m.altura > m.propria + 4)
        .map((m) => `${m.nome}: ${m.altura} px, a própria ${m.propria} px`)
    );
    expect(esticadas).toEqual([]);
    // A folga fica em até 1 linha (36 px): a reserva não vira um buraco grande
    expect(antes - depois.conteudo).toBeLessThanOrEqual(36);
  });
}

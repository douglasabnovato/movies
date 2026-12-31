/* Textos legíveis no celular (#113): nenhum texto visível abaixo de 12 px (o mínimo do audit font-size do Lighthouse),
   e o nome acessível de cada card começa pelo texto que aparece (WCAG 2.5.3, Label in Name) */
const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const { detail, mockTmdb } = require("./tmdb");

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

/* Leitura confortável e alvos da casa no celular (#123): título do card com 16 px, apoio com 14 px ou mais e controles com 44 px */
for (const width of [320, 375, 768]) {
  test(`em ${width} px o texto é confortável e os controles têm 44 px de altura`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await expect(page.getByText("Filme Popular")).toBeVisible();
    const fontes = (seletor) => page.locator(seletor).evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
    const menor = async (seletor) => {
      const tamanhos = await fontes(seletor);
      expect(tamanhos.length, seletor).toBeGreaterThan(0);
      return Math.min(...tamanhos);
    };
    expect(await menor(".title-movie")).toBe(16);
    for (const apoio of [".title-date", ".filter-text", ".filter-tag", ".footer-description", ".footer-credits"]) {
      expect(await menor(apoio), apoio).toBeGreaterThanOrEqual(14);
    }
    const alturas = await page.locator(".filter-tag, .page-btn").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    expect(alturas.length).toBeGreaterThan(2);
    expect(Math.min(...alturas)).toBeGreaterThanOrEqual(44);
  });
}

for (const width of [320, 375, 768, 1280]) {
  test(`em ${width} px a página inicial não rola para o lado e não tem violações do axe`, async ({ page }) => {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await expect(page.getByText("Filme Popular")).toBeVisible();
    const [conteudo, tela] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(conteudo).toBe(tela);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

/* O botão de voltar da ficha não pode ficar por cima de texto nem de outro controle, em nenhum ponto da rolagem */
for (const width of [320, 360, 375, 768, 1280]) {
  test(`em ${width} px o botão de voltar da ficha não cobre texto`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    // Sinopse comprida, como as da TMDB: é ela que passa por baixo do botão durante a rolagem
    await page.route("https://api.themoviedb.org/3/movie/1?**", (route) => route.fulfill({ json: { ...detail(1), overview: "Uma frase comprida da sinopse. ".repeat(40) } }));
    await page.goto("/#/movie/1");
    const botao = page.locator(".back-to");
    await expect(botao).toHaveAccessibleName("Voltar aos filmes");
    await expect(page.locator(".sinopse-text")).toBeVisible();
    const cobertos = await page.evaluate(async () => {
      const achados = new Set();
      const voltar = document.querySelector(".back-to");
      const alvos = [...document.querySelectorAll("main *, footer *")].filter((el) => !voltar.contains(el) && [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()));
      for (let y = 0; y <= document.documentElement.scrollHeight; y += 100) {
        window.scrollTo(0, y);
        const b = voltar.getBoundingClientRect();
        for (const el of alvos) {
          const faixa = document.createRange();
          faixa.selectNodeContents(el);
          if ([...faixa.getClientRects()].some((r) => r.width > 0 && r.right > b.left && r.left < b.right && r.bottom > b.top && r.top < b.bottom)) achados.add(el.className || el.tagName);
        }
      }
      return [...achados];
    });
    expect(cobertos).toEqual([]);
    const caixa = await botao.boundingBox();
    expect(Math.min(caixa.width, caixa.height)).toBeGreaterThanOrEqual(44);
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

/* A reserva de altura dos gêneros (R19 do #122 e #123): a caixa não pode crescer quando os gêneros chegam,
   senão a lista de filmes desce (CLS). Usa os 19 gêneros da TMDB em português e segura a resposta para medir antes e depois. */
const GENEROS_TMDB = ["Ação", "Aventura", "Animação", "Comédia", "Crime", "Documentário", "Drama", "Família", "Fantasia", "História",
  "Terror", "Música", "Mistério", "Romance", "Ficção científica", "Cinema TV", "Thriller", "Guerra", "Faroeste"];

for (const width of [320, 360, 375, 390, 400, 412, 430, 480, 540, 560, 600, 680, 768, 800, 1024, 1198, 1280, 1440, 1920]) {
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
    // No celular as etiquetas não esticam para ocupar a folga: a altura é a do texto com o padding e a borda, ou o mínimo de 44 px.
    // Acima de 768 px a caixa é uma grade de linhas fixas, e a etiqueta ocupa a linha
    const esticadas = width > 768 ? [] : await caixa.locator(".filter-tag").evaluateAll((els) =>
      els
        .map((e) => {
          const s = getComputedStyle(e);
          const linha = s.lineHeight === "normal" ? parseFloat(s.fontSize) * 1.25 : parseFloat(s.lineHeight);
          const propria = linha + ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce((t, k) => t + parseFloat(s[k]), 0);
          return { nome: e.textContent.trim(), altura: e.getBoundingClientRect().height, propria: Math.max(propria, parseFloat(s.minHeight) || 0) };
        })
        .filter((m) => m.altura > m.propria + 4)
        .map((m) => `${m.nome}: ${m.altura} px, a própria ${m.propria} px`)
    );
    expect(esticadas).toEqual([]);
    // A folga fica em até 1 linha (52 px): a reserva não vira um buraco grande
    expect(antes - depois.conteudo).toBeLessThanOrEqual(52);
  });
}

/* Os filmes aparecem sem rolar: antes a lista começava em 727 px a 1280 x 800 */
for (const [width, height] of [[1280, 800], [375, 812]]) {
  test(`em ${width} x ${height} a primeira fileira de pôsteres cabe na tela, com os 19 gêneros`, async ({ page }) => {
    await page.route("https://api.themoviedb.org/3/genre/movie/list**", (route) =>
      route.fulfill({ json: { genres: GENEROS_TMDB.map((name, i) => ({ id: 100 + i, name })) } }),
    );
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.getByText("Filme Popular")).toBeVisible();
    await expect(page.locator(".filter-tag")).toHaveCount(19);
    const fim = await page.locator(".film").first().evaluate((el) => el.getBoundingClientRect().bottom);
    expect(fim).toBeLessThanOrEqual(height);
    /* Nenhum gênero se perde: o último é alcançado pelo teclado e pelo toque */
    const ultimo = page.getByRole("button", { name: "Faroeste" });
    await ultimo.focus();
    await expect(ultimo).toBeInViewport({ ratio: 1 });
    await ultimo.click();
    await expect(page).toHaveURL(/genres=118/);
    await page.reload();
    await expect(ultimo).toHaveAttribute("aria-pressed", "true");
    await expect(ultimo).toBeInViewport({ ratio: 1 });
  });
}

test("os links do rodapé têm pelo menos 24 px de altura", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Filme Popular")).toBeVisible();
  const alturas = await page.locator("footer a").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
  expect(alturas).toHaveLength(2);
  expect(Math.min(...alturas)).toBeGreaterThanOrEqual(24);
});

/* Um título de várias linhas não desce os vizinhos: os cards da mesma linha começam na mesma altura */
for (const width of [375, 1280]) {
  test(`em ${width} px os cards da mesma linha começam na mesma altura`, async ({ page }) => {
    const filme = (id, title) => ({ id, title, original_title: title, poster_path: null, release_date: "2020-01-02" });
    const longo = "Um título bem comprido para ocupar várias linhas dentro do card da página inicial";
    await page.route("https://api.themoviedb.org/3/movie/popular**", (route) =>
      route.fulfill({ json: { results: [filme(1, "Filme curto"), filme(2, longo)], total_pages: 1, page: 1 } }),
    );
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await expect(page.locator(".film", { hasText: longo })).toBeVisible();
    const cards = await page.locator(".film").evaluateAll((els) => els.map((el) => el.getBoundingClientRect()).map(({ x, y, height }) => ({ x, y, height })));
    expect(cards).toHaveLength(2);
    expect(cards[1].x, "os 2 cards ficam lado a lado").toBeGreaterThan(cards[0].x);
    expect(cards[1].height, "o título longo deixa o card mais alto").toBeGreaterThan(cards[0].height);
    expect(cards[0].y).toBeCloseTo(cards[1].y, 0);
  });
}

test("em 320 px o texto de exemplo da busca cabe inteiro no campo", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto("/");
  const busca = page.getByRole("searchbox", { name: "Buscar filme pelo nome" });
  await expect(busca).toBeEnabled();
  const { texto, espaco } = await busca.evaluate((campo) => {
    const estilo = getComputedStyle(campo);
    const regua = document.createElement("canvas").getContext("2d");
    regua.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    /* Pela caixa do campo: no Chrome, o clientWidth de um input já vem sem o padding */
    const lados = ["paddingLeft", "paddingRight", "borderLeftWidth", "borderRightWidth"].reduce((soma, lado) => soma + parseFloat(estilo[lado]), 0);
    return {
      texto: regua.measureText(campo.placeholder).width,
      espaco: campo.getBoundingClientRect().width - lados,
    };
  });
  expect(texto).toBeGreaterThan(0);
  expect(texto).toBeLessThanOrEqual(espaco);
});

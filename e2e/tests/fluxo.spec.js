const { test, expect } = require("@playwright/test");
const { mockTmdb } = require("./tmdb");

test.beforeEach(async ({ page }) => {
  await mockTmdb(page);
});

test("filtra por gênero, abre o detalhe e volta com o filtro", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Filme Popular")).toBeVisible();

  await page.getByRole("button", { name: "Ação" }).click();
  await expect(page.getByText("Filme de Ação")).toBeVisible();
  await expect(page).toHaveURL(/genres=28/);

  await page.getByRole("link", { name: /^Filme de Ação/ }).click();
  await expect(page.getByRole("heading", { name: "Detalhe 3" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Assinatura" }).getByRole("listitem")).toHaveText([
    "Serviço Simulado",
  ]);
  await expect(page.getByRole("link", { name: "JustWatch" })).toBeVisible();

  await page.getByRole("link", { name: "Voltar aos filmes", exact: true }).click();
  await expect(page).toHaveURL(/genres=28/);
  await expect(page.getByText("Filme de Ação")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ação" })).toHaveAttribute("aria-pressed", "true");
});

test("busca pelo nome e atualiza a URL", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Buscar filme pelo nome").fill("buscado");
  await expect(page.getByText("Filme Buscado")).toBeVisible();
  await expect(page).toHaveURL(/search=buscado/);
});

test("conclui o fluxo só com o teclado, com o foco visível", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("Filme Popular")).toBeVisible();

  const outlineOf = (locator) =>
    locator.evaluate((el) => {
      const style = getComputedStyle(el);
      return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
    });

  const search = page.getByLabel("Buscar filme pelo nome");
  const genre = page.getByRole("button", { name: "Ação" });
  const card = page.getByRole("link", { name: /^Filme de Ação/ });

  await page.keyboard.press("Tab");
  await expect(search).toBeFocused();
  expect(await outlineOf(search)).toBe(true);

  await page.keyboard.press("Tab");
  await expect(genre).toBeFocused();
  expect(await outlineOf(genre)).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByText("Filme de Ação")).toBeVisible();

  await card.focus();
  expect(await outlineOf(card)).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Detalhe 3" })).toBeVisible();

  const back = page.getByRole("link", { name: "Voltar aos filmes", exact: true });
  await back.focus();
  expect(await outlineOf(back)).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/genres=28/);
});

test("não há rolagem horizontal nas larguras de referência", async ({ page }) => {
  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.getByText("Filme Popular")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow, `largura ${width}`).toBeLessThanOrEqual(0);
  }
});

test("respeita a preferência por menos movimento", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const genre = page.getByRole("button", { name: "Ação" });
  await expect(genre).toHaveCSS("transition-duration", "0s");
  const animation = await page.evaluate(() => {
    const element = document.createElement("div");
    element.className = "pulse";
    document.body.appendChild(element);
    return getComputedStyle(element).animationName;
  });
  expect(animation).toBe("none");
});

for (const [preferencia, rolagem] of [["reduce", "direta"], ["no-preference", "suave"]]) {
  test(`ao trocar de página com ${preferencia}, a rolagem é ${rolagem} (#149)`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: preferencia });
    await page.setViewportSize({ width: 375, height: 500 });
    await page.goto("/");
    const proxima = page.getByRole("button", { name: "Próxima página" });
    await proxima.scrollIntoViewIfNeeded();
    /* Mede a altura logo depois do clique: a direta já chegou ao topo, e a suave ainda está no caminho */
    const [antes, logoDepois] = await proxima.evaluate((botao) => {
      const inicio = window.scrollY;
      botao.click();
      return [inicio, window.scrollY];
    });
    expect(antes).toBeGreaterThan(100);
    if (rolagem === "direta") expect(logoDepois).toBe(0);
    else expect(logoDepois).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test("o GoatCounter não carrega nos testes nem em localhost", async ({ page }) => {
  const pedidos = [];
  page.on("request", (r) => pedidos.push(r.url()));
  await page.goto("/");
  await page.getByRole("link", { name: /^Filme Popular/ }).click();
  await expect(page.getByRole("heading", { name: "Detalhe 1" })).toBeVisible();
  await expect(page.locator("script[data-goatcounter]")).toHaveCount(0);
  expect(pedidos.filter((u) => /goatcounter|gc\.zgo\.at/.test(u))).toEqual([]);
});

test("no site publicado, abrir um filme conta a rota e o evento abriu-filme", async ({ page }) => {
  // Simula o navegador de um visitante: sem a marca de automação e fora de localhost.
  await page.addInitScript(() => Object.defineProperty(navigator, "webdriver", { get: () => false }));
  await page.route("https://douglasabnovato.github.io/**", async (route) => {
    const caminho = new URL(route.request().url()).pathname.replace(/^\/movies/, "") || "/";
    const local = await page.request.get(caminho);
    await route.fulfill({ response: local });
  });
  // Um GoatCounter falso guarda as contagens para o teste conferir.
  await page.route("https://gc.zgo.at/**", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: "window.contagens = []; window.goatcounter = { count: (v) => window.contagens.push(v) };",
    })
  );
  await page.goto("https://douglasabnovato.github.io/movies/");
  await expect(page.locator("script[data-goatcounter]")).toHaveAttribute(
    "data-goatcounter",
    "https://douglasabnovato.goatcounter.com/count"
  );
  await page.getByRole("link", { name: /^Filme Popular/ }).click();
  await expect(page.getByRole("heading", { name: "Detalhe 1" })).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => window.contagens || []))
    .toContainEqual({ path: "abriu-filme", title: "abriu-filme", event: true });
  const contagens = await page.evaluate(() => window.contagens);
  expect(contagens).toContainEqual({ path: "/movies/" });
  expect(contagens.filter((c) => !c.event).every((c) => c.path.startsWith("/movies/"))).toBe(true);
});

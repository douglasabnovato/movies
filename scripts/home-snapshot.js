/*
 * Depois do build, grava no index.html a primeira página de populares e o primeiro pôster.
 * Assim o navegador acha a imagem principal (LCP) no próprio HTML, sem esperar a chamada à API.
 * O pôster fica guardado no site: buscar em outro endereço custava quase 1 s de conexão no celular.
 * Os termos da TMDB permitem guardar por até 6 meses; cada deploy renova a cópia.
 * Sem chave real ou com a TMDB fora do ar, o build segue sem retrato, e a Home busca a lista ao abrir.
 */
const fs = require("fs");
const path = require("path");
const { injetarRetrato, nomeDoPosterNoSite, posterDaTmdb } = require("./home-snapshot-lib");

const CHAVE_DE_TESTE = "e2e-sem-api-real";

const BUILD = path.join(__dirname, "..", "build");
const LIMITE_MS = 15000;

/* Guarda o primeiro pôster no build e devolve o caminho dele; se não der, null, e a imagem vem da TMDB. */
async function guardarPoster(data) {
  const url = posterDaTmdb(data);
  if (!url) return null;
  try {
    const response = await fetch(url, {
      headers: { Accept: "image/webp,image/jpeg" },
      signal: AbortSignal.timeout(LIMITE_MS),
    });
    if (!response.ok) throw new Error(`a TMDB respondeu ${response.status}`);
    const nome = nomeDoPosterNoSite(data.results[0].poster_path, response.headers.get("content-type"));
    if (!nome) throw new Error("a resposta não é uma imagem conhecida");
    const imagem = Buffer.from(await response.arrayBuffer());
    if (imagem.length === 0) throw new Error("a imagem veio vazia");
    fs.writeFileSync(path.join(BUILD, nome), imagem);
    return nome;
  } catch (error) {
    console.warn(`home-snapshot: pôster não guardado (${error.message}); a imagem vem da TMDB`);
    return null;
  }
}

async function main() {
  const key = process.env.REACT_APP_TMDB_KEY;
  if (!key || key === CHAVE_DE_TESTE) {
    console.log("home-snapshot: sem chave real, build sem retrato da Home");
    return;
  }
  const page = path.join(BUILD, "index.html");
  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/movie/popular?api_key=${key}&language=pt-BR&page=1`,
    );
    if (!response.ok) throw new Error(`TMDB respondeu ${response.status}`);
    const data = await response.json();
    const poster = await guardarPoster(data);
    const html = fs.readFileSync(page, "utf8");
    fs.writeFileSync(page, injetarRetrato(html, data, new Date().toISOString(), poster));
    console.log(`home-snapshot: retrato gravado com ${data.results.length} filmes; pôster: ${poster || "da TMDB"}`);
  } catch (error) {
    console.warn(`home-snapshot: retrato não gravado (${error.message}); a Home busca ao abrir`);
  }
}

main();
/* fim de home-snapshot.js */

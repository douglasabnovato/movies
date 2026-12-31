# ADR-010 — Vite no lugar do Create React App

- **Data:** 27/12/2026
- **Situação:** proposta; passa a valer quando chegar à `main`
- **Substitui:** a ADR-009 fica como registro: os alertas dela saem com o `react-scripts`.

## Contexto

O time do React descontinuou o Create React App em fevereiro de 2025. Dos 28 alertas do Dependabot abertos em 27/12/2026, 24 vinham do `react-scripts`, e 11 deles não tinham correção enquanto ele ficasse.

## Decisão

| Antes | Agora |
|---|---|
| `react-scripts` 5 | Vite 8, em `vite.config.mjs` |
| Jest | Vitest 5, com os mesmos 82 testes e as mesmas metas de cobertura |
| Lint do `react-app` | ESLint 9, em `eslint.config.mjs` |
| `overrides` no `package.json` | Saiu: não é mais preciso |
| `scripts/iniciar.js` | Saiu: o Vite já atende só este computador |

- O site continua em `build/`. O `ci.yml` não muda.
- Os caminhos passam a ser relativos: o mesmo build serve em `/movies/` e na raiz, usada nos testes de navegador.
- A chave da TMDB mantém o nome `REACT_APP_TMDB_KEY`, no `.env` e no segredo do GitHub.
- O CSS e o retrato da Home continuam dentro do `index.html`.
- O `scripts/inline-css.js` também baixa a prioridade do JavaScript, para ele não disputar a rede com o primeiro pôster. Sem isso, o FCP subia de 0,64 para 1,05 s.
- Arquivos com tela usam `.jsx`, porque o Vite só lê JSX nessa extensão.

## O que foi medido (27/12/2026, no computador)

| Medida | Antes | Depois |
|---|---|---|
| Pacotes no `package-lock.json` | 1.519 | 493 |
| JavaScript da Home, com gzip | 67,8 kB | 64,0 kB |
| LCP, mediana de 5 no Lighthouse 12.8.2, perfil móvel | 2,50 s | 2,50 s |
| FCP no mesmo teste | 0,64 s | 0,63 s |

- As duas versões foram medidas com o mesmo retrato da Home, servidas deste computador. O número do site no ar é outro: 2,35 s em 18/11/2026.
- **21 telas iguais, pixel a pixel:** Home, filtro, busca, ficha, endereço que não existe, erro da TMDB e sem JavaScript, em 3 larguras.

## Consequências

- **Node:** passa a pedir 22.22.2 ou mais novo, por causa do `jsdom` 31.
- **Navegadores:** o site passa a ser montado para Chrome 111, Edge 111, Firefox 114 e Safari 16.4 ou mais novos, o [alvo padrão do Vite 8](https://vite.dev/guide/build.html#browser-compatibility). Versões anteriores podem funcionar, mas não foram testadas. Se o site não montar, um aviso aparece no alto da página, cinco segundos depois de ela carregar.
- **Endereço local:** o `npm start` abre em `http://localhost:3000/`, sem o `/movies`.
- **Testes:** `npm test` roda uma vez e termina. O `--watchAll=false` saiu.

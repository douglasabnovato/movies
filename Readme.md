<h1 align="center">
  🎬 Movies App — TMDB Explorer
</h1>

<p align="center">
  <b>Aplicação Web para exploração e consulta do catálogo de filmes da API The Movie Database (TMDB).</b>
</p>

<p align="center">
  <b>No ar:</b> <a href="https://douglasabnovato.github.io/movies/#/">douglasabnovato.github.io/movies</a>. Veja os filmes populares, busque um título e abra o detalhe com elenco e trailer.
</p>

<p align="center" style="display: flex; align-items: center; justify-content: center; gap: 10px;">
  <img alt="Página inicial do Movies, com a busca por nome e os filtros por gênero" src="./.github/tela-2026-12-25.png" width="700">
</p>

---

## 📌 Sumário
- [Sobre o Projeto](#-sobre-o-projeto)
- [Como executar](#-como-executar)
- [Estado e próximos passos (ciclo de 18/11/2026)](#estado-e-próximos-passos-ciclo-de-18112026)
- [Estado do MVP & Documentação](#-estado-do-mvp--documentação)
- [Próximos passos que dependem do responsável](#-próximos-passos-que-dependem-do-responsável)
- [Estrutura de Branches & Git Workflow](#-estrutura-de-branches--git-workflow)
- [Especificação de Requisitos & Desafio](#-especificação-de-requisitos--desafio)
  - [Requisitos da Aplicação](#requisitos-da-aplicação)
  - [Requisitos Funcionais](#requisitos-funcionais)
  - [Requisitos Não-Funcionais](#requisitos-não-funcionais)
  - [Requisitos Extras (Filtros & Navegação)](#requisitos-extras-filtros--navegação)
- [Critérios de Avaliação & Boas Práticas](#-critérios-de-avaliação--boas-práticas)
- [Histórico de Tarefas & Entregas Recentes](#-histórico-de-tarefas--entregas-recentes)
- [Métricas de Performance & Produtividade](#-métricas-de-performance--produtividade)
- [Layout da Aplicação](#-layout-da-aplicação)
- [🗺️ Plano Mestre de Evolução (70 Issues)](#️-plano-mestre-de-evolução-70-issues)
- [💡 Referências & Links Úteis](#-referências--links-úteis)
- [👨‍💻 Autor](#-autor)

---

## 💻 Sobre o Projeto

O **Movies App** é uma plataforma frontend moderna desenvolvida em **React**, cujo objetivo principal é consumir a API pública do [The Movie Database (TMDB v3)](https://developers.themoviedb.org/3/getting-started/introduction) para apresentar listagens de filmes populares, detalhar informações técnicas, elenco, trailers oficiais e permitir navegação fluida com busca global via debounce, sincronização de estado na URL e filtros dinâmicos por gêneros.

O projeto foi originalmente concebido como um desafio técnico da **Promobit**, evoluindo para um estudo de caso prático de **Product Management (PM)**, **DevOps** e **Engenharia Frontend**.

---

## ▶️ Como executar

Pré-requisitos: Node.js 22.12 ou superior (a mesma faixa do CI e do `engines` no `package.json`) e uma chave v3 gratuita da TMDB ([criar chave](https://www.themoviedb.org/settings/api)).

```bash
npm ci
cp .env.example .env        # o arquivo .env fica na RAIZ do projeto (não em src/)
# edite .env e preencha REACT_APP_TMDB_KEY
npm start                   # http://localhost:3000
npm test -- --watchAll=false
npm run build
```

Sem a chave, a aplicação abre e mostra uma mensagem explicando como configurá-la. Nenhuma chave fica no código-fonte. No GitHub Actions, a chave vem do *secret* `REACT_APP_TMDB_KEY`.

---

## 🌐 Em produção

**Demonstração:** https://douglasabnovato.github.io/movies/

- GitHub Pages servindo a branch `gh-pages`, gerada pelo workflow `.github/workflows/ci.yml` a cada push na `main` (testes → build → publicação). Em 09/12/2026, o site servia o build de 07/12/2026 (`main.e38bae20.js`, deploy do run 47833238614, PR #124).
- A chave da TMDB entra no build pelo segredo `REACT_APP_TMDB_KEY` do repositório; nunca pelo código.
- `HashRouter` mantém as rotas funcionando no Pages (endereços como `/#/movie/123`).
- Passo a passo completo: [docs/DEPLOY.md](docs/DEPLOY.md).

## Estado e próximos passos (ciclo de 18/11/2026)

Nível: Vitrine (N2). **10 de 12** critérios do MVP atendidos; **Finalizado: não** (09/12/2026). O critério 9 tem 12 alertas do Dependabot sem decisão em 25/12/2026, de 33 abertos: entraram o #98 (`css-what`), o #101 e o #102 (`domutils`), de desenvolvimento, e o GitHub retirou o #82. Em 12/12/2026 eram 10 (os 8 da #126, de 02 a 09/12/2026, 7 no corpo da issue e o #90 num comentário, e o #95 `webpack-dev-middleware` e o #96 `cross-spawn`, ambos altos e de desenvolvimento, criados em 12/12/2026 UTC, o #95 às 22h27 de 11/12 em Brasília; triagem geral na #117), 2 deles de runtime no `react-router`, e a conta do GoatCounter (critério 5, #58) depende do responsável. O critério 7 passou a "Atende" em 18/11/2026: LCP móvel no site publicado com mediana de 2,49 s (3 execuções; 2,35 s em 5), com o pôster do esqueleto como LCP (#102). Em 18/11/2026, os 23 alertas abertos tinham risco aceito, 2 do `react-router` na [ADR-008](docs/adr/ADR-008-react-router-6-risco-aceito.md) e 21, só de desenvolvimento e presos ao Create React App, na [ADR-009](docs/adr/ADR-009-alertas-de-desenvolvimento-aceitos.md). Site publicado respondendo com HTTP 200: https://douglasabnovato.github.io/movies/

**O que foi feito no ciclo de 18/11/2026**
- LCP medido no ar com o build de 16/11/2026: 2,49, 2,34, 2,53, 2,35 e 2,32 s (#102), mesmo com o retrato da Home vencido.
- Versão do Node alinhada: `engines` `>=22.12`, como o CI e este README (#101).

**Alertas do Dependabot, 16/11/2026 (PR #108)**
- 38 dos 61 alertas corrigidos só no `package-lock.json` e no `e2e/package-lock.json`, sem troca de versão maior (`npm audit fix` e `npm update express`).
- Os 21 que restam só saem com versão maior ou trocando o Create React App. Nenhum vai para o site (`npm ls --omit=dev` vazio); pela regra geral do responsável, ficam aceitos na [ADR-009](docs/adr/ADR-009-alertas-de-desenvolvimento-aceitos.md) até a migração para o Vite.

**O que foi feito no ciclo de 16/11/2026 (PR #103)**
- Onde assistir no Brasil no detalhe do filme (assinatura, aluguel e compra), com crédito à JustWatch, na mesma requisição do detalhe (#84). O axe achou um link sem sublinhado no crédito, corrigido.
- LCP medido no site: mediana de 3,22 s (3 execuções, 16/11/2026), ainda com o build de 06/11. O código que baixa o LCP está na `main`, mas o deploy falhou com 403 (#98).
- `docs/MVP.md` revisto: critério 9 em "Parcial" (Dependabot desligado), hipótese com o "saberemos quando"; `docs/DEPLOY.md` com o diagnóstico da #98 e dois caminhos para o responsável.
- O e2e aceita `E2E_PORT` para rodar local numa porta própria.

**O que foi feito no ciclo de 10/11/2026 (PRs #93 e #94; na `main` pelo PR #91, em 16/11/2026)**
- Medição com GoatCounter pronta no código, sem cookie e só no site publicado: conta cada rota e o evento `abriu-filme`; falta a conta.
- Critério 3 em "Atende" pelo e2e do fluxo no CI e pelo site no ar com a TMDB respondendo (decisão D2); o teste com pessoas segue na #59.

**O que foi feito no ciclo de 09/11/2026 (PR #92)**
- LCP local com gzip, como no Pages: mediana de 2,38 s (5 execuções), com o pôster do esqueleto como LCP em todas. O 3,02 s anterior foi medido sem compressão.
- A espera do esqueleto conta a folga depois de decodificar o pôster: com a CPU ocupada, o esqueleto não sai antes de o pôster pintar.
- Retrato vencido: o pôster antigo fica oculto e é trocado pelo da lista nova, ou volta o bloco cinza (#89), com teste no Playwright.

**O que foi feito no ciclo de 07/11/2026 (PR #88)**
- Causa do atraso de renderização do LCP achada no navegador: o React apagava o esqueleto antes de o pôster dele pintar.
- O React agora espera o pôster do esqueleto virar LCP (até 2,5 s, ou 400 ms depois do load), com 10 testes.
- LCP local com o build de produção: mediana de 3,93 s antes e 3,02 s depois. O número no ar muda depois do merge na `main`.
- `docs/MVP.md` com uma tabela só e histórico; plano do ciclo em `docs/PLANO-DE-ACAO.md`.

**Ciclo de 03/11/2026:** retrato da Home no build, com `preload` e prioridade alta (PR #81); CI nos PRs para `developer/**`; integração com CI e deploy verdes (PR #82).

**O que queremos fazer**
- [#126](https://github.com/douglasabnovato/movies/issues/126) Decidir os alertas novos do Dependabot: 8 na issue, 7 no corpo e o #90 num comentário (2 de runtime no `react-router`, #78 e #79, e 1 crítico, #85) e mais 2 criados em 12/12/2026 UTC (#95 e #96, de desenvolvimento): corrigir ou registrar numa ADR (responsável). [#117](https://github.com/douglasabnovato/movies/issues/117) fica como a triagem geral.
- [#102](https://github.com/douglasabnovato/movies/issues/102) LCP no ar registrado no `docs/MVP.md` (fechada em 19/11/2026); [#57](https://github.com/douglasabnovato/movies/issues/57) fica com o responsável, para o celular real.
- [#101](https://github.com/douglasabnovato/movies/issues/101) Node alinhado ao CI (fechada em 19/11/2026).
- [#89](https://github.com/douglasabnovato/movies/issues/89) Pôster do retrato vencido, conferido no ar em 18/11/2026 (segue aberta em 09/12/2026, já com o código na `main`).
- [#58](https://github.com/douglasabnovato/movies/issues/58) Criar a conta do GoatCounter com o código `douglasabnovato` (responsável; o código já está pronto).
- [#59](https://github.com/douglasabnovato/movies/issues/59) Validar com pessoas de fora (responsável).
- [#83](https://github.com/douglasabnovato/movies/issues/83) Renovar o retrato da Home todos os dias (responsável).
- [#100](https://github.com/douglasabnovato/movies/issues/100) Atualizar o react-router para a versão 7 (alerta moderado do `npm audit`).
- [#96](https://github.com/douglasabnovato/movies/issues/96) Navegação por setas na grade (fica para a gravação do vídeo 10).

**Onde está a documentação**
- Estado e critérios: [`docs/MVP.md`](docs/MVP.md).
- Plano do ciclo, pesquisa e backlog: [`docs/PLANO-DE-ACAO.md`](docs/PLANO-DE-ACAO.md).

---

## 📊 Estado do MVP & Documentação

| Documento | Conteúdo |
|---|---|
| [docs/ANALISE.md](./docs/ANALISE.md) | Requisitos (RF/RNF/RN), diagnóstico, rubrica de MVP e critérios de aceite em BDD |
| [docs/ARQUITETURA.md](./docs/ARQUITETURA.md) | C4, estrutura de pastas, contratos da TMDB, tratamento de erros e ADRs |
| [docs/PLANO-DE-ACAO.md](./docs/PLANO-DE-ACAO.md) | Plano de cada ciclo, de 27/09/2026 a 16/11/2026, com pesquisa e backlog |
| [docs/AVALIACAO.md](./docs/AVALIACAO.md) | Avaliação de arquitetura e engenharia |
| [docs/PLANO-ESTRATEGICO.md](./docs/PLANO-ESTRATEGICO.md) | Plano vigente, resultados e próximos passos |
| [docs/MVP.md](./docs/MVP.md) | Critérios de um bom MVP e tarefas que faltam |
| [docs/DEPLOY.md](./docs/DEPLOY.md) | Publicação no Pages e o diagnóstico do deploy negado (#98) |

| Momento | Nota MVP | Situação |
|---|---|---|
| Antes (27/09/2026) | 5,62 | Reprovado — chave no código e erros de rede exibidos como "nenhum resultado" |
| Depois (27/09/2026) | 8,00 | Aprovado — `src/.env` removido depois; a chave atual foi mantida por decisão (ADR-006) |

Principais mudanças deste ciclo: chave só por variável de ambiente, erros tipados (`TmdbError`) com "Tentar novamente", cancelamento de requisições obsoletas (`AbortController`), cache TTL de 5 minutos, detalhe em uma requisição (`append_to_response`), placeholder local, correção da data exibida um dia antes, acessibilidade da paginação e testes automatizados.

---
 
 
## 🧭 Próximos passos que dependem do responsável

| Ação | Como fazer | Issue |
|---|---|---|
| Fechar a issue dos alertas | Os alertas estão ligados (23 abertos em 18/11/2026, todos com ADR) | #99 |
| Fechar a issue do ciclo de 07/11 | PRs #88 e #91 mesclados; o deploy publicou o build de 16/11/2026 | #90 |
| Fechar a issue da proteção | O ruleset já exige `build-and-test` e `e2e` (conferido em 18/11/2026) | #73 |
| Medir o uso | Criar a conta do GoatCounter com o código `douglasabnovato` | #58 |
| Testar com 5 pessoas | Aplicar [`docs/TESTE-USUARIOS.md`](docs/TESTE-USUARIOS.md) | #59 |
| Conferir a largura de 768 px | Abrir o site em um aparelho real | #57 |
| Renovar o retrato da Home | Decidir se o workflow publica de novo todo dia | #83 |
| Ajustar a visão "Gestão Entrega" do Project #1 | Na visão de roadmap, escolher os campos `Início` e `Fim` em Date fields | - |

## 🌿 Estrutura de Branches & Git Workflow

Para manter o versionamento organizado e seguro, adotamos o seguinte fluxo de trabalho no Git:

- **`main`**: Branch de código estável em produção.
- **`feature/AAAA-MM-DD`**: reúne as tarefas do dia e vai por Pull Request para a `developer/sprint-AAAA-MM-DD`.
- **`developer/sprint-AAAA-MM-DD`**: junta o trabalho da sprint e vai por Pull Request para a `main`, que roda o CI. Verificação vermelha bloqueia o merge.
- **`developer-mvp`** e **`feature/tarefas`**: branches antigas, fora do fluxo atual. Só a `main` publica o site.
 

---

## 📋 Especificação de Requisitos & Desafio

### Requisitos da Aplicação
- [x] Usar a API gratuita do [TMDB v3](https://developers.themoviedb.org/3/getting-started/introduction) para criar a listagem dos filmes populares do dia via endpoint `GET /movie/popular`.
- [x] Exibir uma página de detalhes ao clicar em qualquer filme da listagem usando o endpoint `GET /movie/{movie_id}`.
- [ ] Seguir a composição visual, cores e fontes definidas no [Layout do Figma](https://www.figma.com/file/rM7WPqhLY9ObnGzSCeWLxB/Teste-Front-End). *(Comparação medida pendente: issue #14.)*
- [x] Garantir a navegação entre páginas através de um componente funcional de **paginação**.

### Requisitos Funcionais
- [x] O usuário deve ter acesso à listagem dos filmes mais populares do dia.
- [x] O usuário deve ter acesso à página de detalhes ao selecionar um item da lista.
- [x] O usuário deve conseguir paginar a lista para descobrir novos títulos.
- [x] A página com detalhes de um filme deve possuir rota própria (`/movie/:id`).
- [ ] A página com detalhes de um filme deve estar preparada para indexação (SEO). *(Limitada pelo `HashRouter`: issue #38.)*
- [x] Pesquisa de filmes pelo nome em tempo real com técnica de debounce (delay de 500ms).
- [x] Sincronização automática dos filtros, paginação e termo de busca nos parâmetros de Query String da URL (`useSearchParams`).

### Requisitos Não-Funcionais
- [x] Desenvolvido utilizando a biblioteca **React.js**.
- [x] Arquivo `README.md` completo na raiz do repositório com instruções e decisões de arquitetura.
- [x] Compatibilidade garantida na última versão estável dos navegadores: Chrome, Firefox e Edge.
- [x] Layout totalmente responsivo para desktop, tablet e dispositivos móveis (Mobile First UX).

### Requisitos Extras (Filtros & Navegação)
- [x] Consultar a lista oficial de gêneros através do endpoint `GET /genre/movie/list`.
- [x] Permitir que o usuário filtre os filmes listados selecionando **um ou múltiplos gêneros** simultaneamente (`GET /discover/movie`).
- [x] Permitir a remoção individual de filtros de gênero atualizando a listagem em tempo real.
- [x] Manter os filtros ativos ao retornar da tela de detalhes para a listagem principal através da URL.

---

## 🛠️ Critérios de Avaliação & Boas Práticas

- **Boas Práticas de Desenvolvimento:**
  - [x] HTML5 Semântico (`<main>`, `<header>`, `<nav>`, `<section>`, `<article>`) e acessibilidade (WCAG / ARIA Labels / `.sr-only`).
  - [x] Componentização modular (`pages`, `components`, `services`, `utils`).
  - [x] Clean Code e desacoplamento das chamadas à API via camada dedicada (`src/services/tmdbApi.js`).
- **Domínio de Ferramentas Modernas:**
  - [x] VS Code, Git Bash e GitHub.
  - [x] Google Chrome Developer Tools (Network, Console, Application).
- **Tecnologias & Integrações:**
  - [x] React 18, React Router v6 (compatível com `v7` future flags), CSS3 Responsivo, Fetch API / Async-Await.
- **Governança & Documentação:**
  - [x] GitHub Wiki, Issues, Project Boards e Pull Requests estruturados.
  - [x] Pipeline de Integração Contínua (CI) via **GitHub Actions** (`Node v22`, `actions@v4`).
  - [x] Documentação de análise, arquitetura e plano de ação em [`docs/`](./docs).

---

## 📝 Histórico de Tarefas & Entregas Recentes

- [x] Inicialização do projeto com Create React App (`npx create-react-app`).
- [x] Limpeza e estruturação do projeto (favicon, assets, estilos globais).
- [x] Implementação dos componentes de navegação (`Navbar` e `Slogan`).
- [x] Construção da interface da Home (painel de filtros e grid de cards de filmes).
- [x] Consumo inicial da API com Fetch API / Promises e posterior refatoração para `async/await`.
- [x] Criação da rota e página de detalhes (`/movie/:id`).
- [x] Desenvolvimento do componente circular de carregamento de avaliação (Score do Usuário).
- [x] Refatoração declarativa das telas de detalhes para consumo dinâmico do elenco, equipe técnica, trailers no YouTube e recomendações (`Promise.all`).
- [x] Tratamento e formatação de datas em formato brasileiro (`DD/MM/YYYY`) e cálculo de duração em horas e minutos (`Xh Ym`) desacoplados em `src/utils/formatters.js` com testes unitários no Jest (`Issue #05`).
- [x] Desenvolvimento do componente modular de **Paginação** reutilizável (`<Pagination />`).
- [x] Centralização de requisições HTTP na camada de serviços `src/services/tmdbApi.js` (`Issue #14`).
- [x] Configuração e correção do pipeline de CI automatizada com **GitHub Actions** (`.github/workflows/ci.yml`).
- [x] Implementação de componentes de **Loading Skeleton** animado (`<MovieCardSkeleton/>` e `<DetailsSkeleton/>`) e tratamento para filmes sem poster (`Issues #15, #16, #17`).
- [x] Reformulação da **Responsividade Mobile** na Home e Details com escala base e carrossel de rolagem horizontal para elenco (`Issues #31, #32`).
- [x] Resolução de warnings de deprecação do React Router v6 habilitando `future` flags para a v7.
- [x] Implementação de **Busca Global de Filmes** por nome com técnica de **Debounce** (`Issue #26`).
- [x] Sincronização do estado de busca, gêneros e página com a **URL** (`Query String`) usando `useSearchParams` (`Issue #52`).
- [x] Refatoração para **HTML5 Semântico** (`main`, `header`, `nav`, `section`, `article`) e inclusão de rótulos de acessibilidade ARIA (`Issue #35`).

---

## ⏱️ Métricas de Performance & Produtividade

Acompanhamento dos ciclos de desenvolvimento dedicados à construção do MVP:
- **08/02:** 07:00 – 11:44
- **07/02:** 07:00 – 12:40 | 13:40 – 18:05
- **06/02:** 07:30 – 12:35 | 13:20 – 19:40
- **03/02:** 10:50 – 17:30

---

## 🎨 Layout da Aplicação

### Computador e celular
<p align="center" style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
  <img alt="Movies no computador, com a busca e os filtros por gênero" src="./.github/tela-2026-12-25.png" width="500">
  <img alt="Movies no celular, com a busca e os filtros por gênero" src="./.github/tela-celular-2026-12-25.png" width="220">
</p>

---

## 🗺️ Plano Mestre de Evolução (70 Issues)

> Os números deste plano são internos e não correspondem às issues do GitHub. O plano vigente está em [docs/PLANO-ESTRATEGICO.md](./docs/PLANO-ESTRATEGICO.md).

Para guiar a reativação, escalabilidade e qualidade do ecossistema do **Movies**, o roadmap foi fatiado em **70 Issues estruturadas** divididas em 7 Fases estratégicas:

### 🚀 Fase 1: Governança, CI/CD e Qualidade (Issues 01–10)
- [x] **Issue #01 — `[DevOps] Setup do GitHub Actions para Pipeline de CI`**: Configuração do workflow automatizado de validação de PRs.
- [ ] **Issue #02 — `[DevOps] Integração de Linter e Formatador (ESLint & Prettier)`**: Padronização de estilo de código com Husky e `lint-staged`.
- [x] **Issue #03 — `[QA] Configuração do Ambiente de Testes (Jest + React Testing Library)`**: Mocks globais e scripts de testes unitários.
- [x] **Issue #04 — `[DevOps] Variáveis de Ambiente e Segurança (.env)`**: Isolamento de chaves secretas e credenciais de API. *(Código concluído em 27/09/2026; `src/.env` fora do versionamento, chave mantida por decisão registrada no ADR-006.)*
- [x] **Issue #05 — `[QA] Teste Unitário dos Utilitários de Data e Duração`**: Garantia de cobertura para `formatDate` e `formatRuntime`.
- [ ] **Issue #06 — `[DevOps] Deploy Automatizado com Vercel/GitHub Pages`**: Pipeline de entrega contínua (CD) disparada na `main`.
- [ ] **Issue #07 — `[QA] Teste do Componente de Avaliação`**: Validação declarativa do gráfico circular de pontuação.
- [ ] **Issue #08 — `[Governance] Padronização de Issue Templates (User Stories)`**: Modelos para cadastro de bugs e novas funcionalidades.
- [ ] **Issue #09 — `[Governance] Criação do CONTRIBUTING.md e Guia do Git`**: Documentação de fluxo de branches e regras de contribuição.
- [ ] **Issue #10 — `[QA] Setup de Testes End-to-End com Cypress/Playwright`**: Automação de testes E2E dos fluxos principais.

### ⚙️ Fase 2: Refatoração do Core & Assincronismo (Issues 11–20)
- [x] **Issue #11 — `[Tech] Migração de Fetch/Then para Async/Await`**: Refatoração global de chamadas HTTP para padrão moderno.
- [x] **Issue #12 — `[Tech] Tratamento de Erros com Try/Catch e Fallbacks`**: Telas de erro amigáveis para falhas de rede na API.
- [x] **Issue #13 — `[Tech] Remoção de Manipulação Direta do DOM em Details`**: Substituição do `querySelector` por estado nativo React.
- [x] **Issue #14 — `[Tech] Camada de Serviço Centralizada (Service Layer)`**: Módulo desacoplado de chamadas à TMDB API.
- [x] **Issue #15 — `[Tech] Loading Skeletons na Home`**: Esqueletos animados de carregamento para os cards da grid.
- [x] **Issue #16 — `[Tech] Loading Skeletons em Details`**: Feedback visual enquanto carrega banner e elenco.
- [x] **Issue #17 — `[Tech] Tratamento para Filmes Sem Poster`**: Imagem placeholder quando o item não tiver imagem na API.
- [x] **Issue #18 — `[Tech] Normalização do Objeto Movie`**: Padronização da estrutura de dados antes do consumo da UI.
- [x] **Issue #19 — `[Tech] Scroll Automático ao Alternar Rotas`**: Garantia de rolagem para o topo ao trocar de tela.
- [x] **Issue #20 — `[Tech] Hook Customizado useFetch`**: Abstração para chamadas HTTP reutilizáveis.

### 🎨 Fase 3: Refinamento de UX/UI, Filtros e Paginação (Issues 21–30)
- [x] **Issue #21 — `[Feature] Consumo Dinâmico de Gêneros (GET /genre/movie/list)`**: Integração oficial dos gêneros da TMDB.
- [x] **Issue #22 — `[Feature] Filtro Múltiplo de Gêneros na Home`**: Filtro combinado ativando o endpoint `/discover/movie`.
- [x] **Issue #23 — `[Feature] Desseleção e Limpeza de Filtros`**: Remoção de gêneros ativos em tempo real.
- [x] **Issue #24 — `[Feature] Componente de Paginação Dinâmica`**: Substituição de números estáticos por controles inteligentes.
- [x] **Issue #25 — `[Feature] Limite de Páginas e Navegação Seguro`**: Proteção contra extrapolação do limite da API (500 páginas).
- [x] **Issue #26 — `[Feature] Busca Global com Debounce`**: Barra de pesquisa inteligente com delay programado.
- [x] **Issue #27 — `[UX] Destaque Visual para Gêneros Selecionados`**: Feedback visual destacado nos botões ativos.
- [x] **Issue #28 — `[UX] Mensagem de Nenhum Resultado Encontrado`**: Estado vazio para buscas sem retorno.
- [x] **Issue #29 — `[UX] Correção de Tipografia e Unidades do CSS (rem)`**: Ajuste do reset e escala de fontes globais.
- [ ] **Issue #30 — `[UX] Transições Suaves entre Páginas`**: Animações suaves de transição na interface.

### 📱 Fase 4: Responsividade e Acessibilidade (Issues 31–40)
- [x] **Issue #31 — `[UI] Adaptação Responsive-First da Home`**: Grid fluida para telas de celulares e tablets.
- [x] **Issue #32 — `[UI] Adaptação Responsive da Tela de Details`**: Reorganização vertical dos elementos em mobile.
- [x] **Issue #33 — `[UI] Carrossel Horizontal para Elenco`**: Scroll de elenco otimizado para navegação por toque.
- [x] **Issue #34 — `[UI] Player de Trailer Responsivo (16:9)`**: Container adaptável para o iframe do YouTube.
- [x] **Issue #35 — `[A11y] Atributos Alt Descritivos em Imagens`**: Acessibilidade para leitores de tela em posters e fotos.
- [x] **Issue #36 — `[A11y] Navegação por Teclado nos Filtros e Botoes`**: Foco e acessibilidade por tecla Tab.
- [x] **Issue #37 — `[A11y] Contraste de Cores WCAG`**: Validação e ajuste de contraste nos textos e botões.
- [x] **Issue #38 — `[UI] Botão Flutuante de Retorno`**: Ajuste no posicionamento do botão de voltar à lista.
- [x] **Issue #39 — `[UI] Componentes Navbar e Slogan Responsivos`**: Alinhamento do cabeçalho institucional.
- [x] **Issue #40 — `[UI] Testes Cross-Browser`**: Garantia de compatibilidade em navegadores diversos.

### 🍿 Fase 5: Integração Dinâmica e Mídia em Details (Issues 41–50)
- [x] **Issue #41 — `[Feature] Elenco Dinâmico (GET /movie/{id}/credits)`**: Substituição de atores estáticos pelos dados reais.
- [x] **Issue #42 — `[Feature] Equipe Técnica e Direção Dinâmica`**: Exibição dos diretores e roteiristas na ficha técnica.
- [x] **Issue #43 — `[Feature] Trailer Oficial Dinâmico (GET /movie/{id}/videos)`**: Player com vídeo oficial do filme.
- [x] **Issue #44 — `[Feature] Recomendações Dinâmicas`**: Exibição de filmes similares com links de navegação.
- [x] **Issue #45 — `[Feature] Navegação Encadeada entre Recomendações`**: Troca contínua de detalhes entre filmes recomendados.
- [ ] **Issue #46 — `[Feature] Formatação de Orçamento e Receita`**: Exibição financeira formatada em dólares.
- [ ] **Issue #47 — `[Feature] Produtoras e Países de Origem`**: Informações institucionais do filme.
- [ ] **Issue #48 — `[Feature] Slogan do Filme (Tagline)`**: Exibição da frase de impacto oficial do filme.
- [ ] **Issue #49 — `[Feature] Modal de Zoom para o Poster`**: Visualização ampliada do poster em alta definição.
- [ ] **Issue #50 — `[Feature] Classificação Indicativa`**: Certificação de faixa etária recomendada por país.

### 🧠 Fase 6: Estado Avançado, SEO e Cache (Issues 51–60)
- [ ] **Issue #51 — `[Tech] Integração com TanStack Query (React Query)`**: Cache automatizado de requisições.
- [x] **Issue #52 — `[Tech] Persistência de Filtros na URL`**: Sincronização do estado de busca e página na Query String.
- [ ] **Issue #53 — `[SEO] Metadados Dinâmicos com React Helmet`**: Títulos e Open Graph para redes sociais por filme.
- [ ] **Issue #54 — `[Tech] Favoritar Filmes em LocalStorage`**: Gerenciamento de filmes favoritados pelo usuário.
- [ ] **Issue #55 — `[Feature] Tela Dedicada aos Meus Favoritos`**: Rota `/favorites` para exibição de itens salvos.
- [ ] **Issue #56 — `[Tech] Suporte Offline/PWA com Service Workers`**: Acesso básico e cache em situações offline.
- [ ] **Issue #57 — `[Tech] Otimização de Imagens (SrcSet)`**: Download adaptável de posters de acordo com a tela.
- [ ] **Issue #58 — `[Tech] Monitoramento com Web Vitals`**: Otimização de métricas de performance (LCP, FID, CLS).
- [ ] **Issue #59 — `[SEO] Geração de Sitemap e Robots.txt`**: Estratégias de indexação em buscadores.
- [x] **Issue #60 — `[Tech] Controle de Rate Limit e Cache Local`**: Mitigação de requisições excessivas à API.

### 🏆 Fase 7: Recursos Especiais, Analytics e Encerramento (Issues 61–70)
- [ ] **Issue #61 — `[UX/Content] Feature Especial: Timeline 007`**: Trilha temática da franquia James Bond.
- [ ] **Issue #62 — `[Analytics] Métricas de Uso e Comportamento`**: Monitoramento de cliques e buscas mais populares.
- [ ] **Issue #63 — `[Feature] Sistema de Avaliação do Usuário`**: Possibilidade do usuário atribuir sua própria nota ao filme.
- [ ] **Issue #64 — `[Feature] Compartilhamento em Redes Sociais`**: Botões rápidos para envio via WhatsApp e Twitter.
- [ ] **Issue #65 — `[Feature] Toggle de Dark/Light Mode`**: Suporte a temas claro e escuro.
- [ ] **Issue #66 — `[Feature] Filtro por Ano de Lançamento`**: Seleção de filmes por décadas e anos.
- [x] **Issue #67 — `[Documentation] Atualização Geral do README Profissional`**: Documentação executiva do repositório.
- [ ] **Issue #68 — `[Governance] Consolidação da GitHub Wiki`**: Documentação técnica e arquitetural completa.
- [ ] **Issue #69 — `[QA] Auditoria do Lighthouse (Nota ≥90)`**: Validação final de performance, acessibilidade e SEO.
- [ ] **Issue #70 — `[Product] Release Oficial v2.0.0 & Retrospectiva`**: Encerramento do ciclo e publicação da versão final.

---

## 💡 Referências & Links Úteis

- [Documentation — Create React App](https://pt-br.reactjs.org/docs/create-a-new-react-app.html)
- [API Documentation — The Movie Database (TMDB v3)](https://developers.themoviedb.org/3/getting-started/introduction)
- [Figma Layout oficial do desafio](https://www.figma.com/file/rM7WPqhLY9ObnGzSCeWLxB/Teste-Front-End)
- [Artigo — Guia de Paginação Customizada em React](https://www.freecodecamp.org/portuguese/news/como-criar-uma-paginacao-personalizada-em-react/)
- [CSS Tricks — A Complete Guide to Grid](https://css-tricks.com/snippets/css/complete-guide-grid/)

---

## 👨‍💻 Autor

Feito com ❤️ por **Douglas A B Novato**.  
👋🏽 Entre em contato e acompanhe outros projetos:

- **LinkedIn:** [linkedin.com/in/douglasabnovato](https://www.linkedin.com/in/douglasabnovato/)
- **GitHub:** [@douglasabnovato](https://github.com/douglasabnovato)
- **Website:** [douglasabnovato.dev](https://douglasabnovato.dev)

---
*Fonte e inspiração do desafio original fornecidos pela equipe de engenharia da **Promobit**.* 👋
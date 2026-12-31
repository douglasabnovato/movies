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
  <img alt="Início no computador: a chamada, a busca pelo nome, os filtros por gênero e o começo dos pôsteres" src="./.github/inicio-computador-2026-12-26.jpg" width="400px">
  <img alt="Detalhe de Duna: Parte Três no computador: pôster, data, gêneros, avaliação de 74%, sinopse e equipe" src="./.github/detalhe-computador-2026-12-26.jpg" width="400px">
  <img alt="Início no celular, a 375 px: a busca, os filtros e os primeiros pôsteres" src="./.github/inicio-celular-2026-12-26.jpg" width="150px">
</p>

<p align="center"><em>Telas do site em 26/12/2026, antes de o topo ficar menor e a primeira fileira de filmes subir. Filmes, pôsteres e notas vêm da API do TMDB.</em></p>

---

## 📌 Sumário
- [Sobre o Projeto](#-sobre-o-projeto)
- [Como executar](#-como-executar)
- [Estado do MVP & Documentação](#-estado-do-mvp--documentação)
- [Próximos passos que dependem do responsável](#-próximos-passos-que-dependem-do-responsável)
- [Estrutura de Branches & Git Workflow](#-estrutura-de-branches--git-workflow)
- [Especificação de Requisitos & Desafio](#-especificação-de-requisitos--desafio)
  - [Requisitos da Aplicação](#requisitos-da-aplicação)
  - [Requisitos Funcionais](#requisitos-funcionais)
  - [Requisitos Não-Funcionais](#requisitos-não-funcionais)
  - [Requisitos Extras (Filtros & Navegação)](#requisitos-extras-filtros--navegação)
- [Critérios de Avaliação & Boas Práticas](#-critérios-de-avaliação--boas-práticas)
- [Layout da Aplicação](#-layout-da-aplicação)
- [💡 Referências & Links Úteis](#-referências--links-úteis)
- [👨‍💻 Autor](#-autor)

---

## 💻 Sobre o Projeto

O **Movies App** é uma plataforma frontend moderna desenvolvida em **React**, cujo objetivo principal é consumir a API pública do [The Movie Database (TMDB v3)](https://developers.themoviedb.org/3/getting-started/introduction) para apresentar listagens de filmes populares, detalhar informações técnicas, elenco, trailers oficiais e permitir navegação fluida com busca global via debounce, sincronização de estado na URL e filtros dinâmicos por gêneros.

O projeto foi originalmente concebido como um desafio técnico da **Promobit**, evoluindo para um estudo de caso prático de **Product Management (PM)**, **DevOps** e **Engenharia Frontend**.

---

## ▶️ Como executar

Pré-requisitos: Node.js 22.22.2 ou superior (a faixa do `engines` no `package.json`; o CI usa a versão 22 mais nova) e uma chave v3 gratuita da TMDB ([criar chave](https://www.themoviedb.org/settings/api)).

```bash
npm ci
cp .env.example .env        # o arquivo .env fica na RAIZ do projeto (não em src/)
# edite .env e preencha REACT_APP_TMDB_KEY
npm start                   # http://localhost:3000
npm test
npm run build
```

O `npm start` só atende este computador; quem está na mesma rede não o vê. Enquanto ele estiver ligado, evite abrir sites desconhecidos.

O site funciona a partir do Chrome 111, do Edge 111, do Firefox 114 e do Safari 16.4, todos de 2023, o [alvo padrão do Vite 8](https://vite.dev/guide/build.html#browser-compatibility). Num navegador que não consegue abrir o site, aparece um aviso para recarregar a página ou atualizar o navegador.

Sem a chave, a aplicação abre e mostra uma mensagem explicando como configurá-la. Nenhuma chave fica no código-fonte. No GitHub Actions, a chave vem do *secret* `REACT_APP_TMDB_KEY`.

---

## 🌐 Em produção

**Demonstração:** https://douglasabnovato.github.io/movies/

- GitHub Pages servindo a branch `gh-pages`, gerada pelo workflow `.github/workflows/ci.yml` a cada push na `main` (testes → build → publicação).
- A chave da TMDB entra no build pelo segredo `REACT_APP_TMDB_KEY` do repositório; nunca pelo código.
- `HashRouter` mantém as rotas funcionando no Pages (endereços como `/#/movie/123`).
- Passo a passo completo: [docs/DEPLOY.md](docs/DEPLOY.md).

## 📊 Estado do MVP & Documentação

Critérios, testes e medições: [docs/MVP.md](docs/MVP.md). O que falta: [issues abertas](https://github.com/douglasabnovato/movies/issues). Ciclos anteriores: [docs/HISTORICO.md](docs/HISTORICO.md).

Medido no site no ar em 31/12/2026, com o Lighthouse simulando um celular, 2 rodadas de 5 medidas, com o retrato da Home renovado; medianas: nota de desempenho 100, LCP 1,50 s, TBT 0 ms, CLS 0 e 65 KB de JavaScript.

| Documento | Conteúdo |
|---|---|
| [docs/ANALISE.md](./docs/ANALISE.md) | Requisitos (RF/RNF/RN), diagnóstico, rubrica de MVP e critérios de aceite em BDD |
| [docs/ARQUITETURA.md](./docs/ARQUITETURA.md) | C4, estrutura de pastas, contratos da TMDB, tratamento de erros e ADRs |
| [docs/PLANO-DE-ACAO.md](./docs/PLANO-DE-ACAO.md) | Plano de cada ciclo, de 27/09/2026 a 16/11/2026, com pesquisa e backlog |
| [docs/AVALIACAO.md](./docs/AVALIACAO.md) | Avaliação de arquitetura e engenharia |
| [docs/PLANO-ESTRATEGICO.md](./docs/PLANO-ESTRATEGICO.md) | Plano vigente, resultados e próximos passos |
| [docs/HISTORICO.md](./docs/HISTORICO.md) | Ciclos anteriores, tarefas entregues e o plano de 70 itens |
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
| Medir o uso | Conferir as visitas no painel do GoatCounter (a conta responde desde 25/12) | #58 |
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
- [ ] Seguir a composição visual, cores e fontes definidas no [Layout do Figma](https://www.figma.com/file/rM7WPqhLY9ObnGzSCeWLxB/Teste-Front-End). *(Sem comparação medida; a issue #14 foi fechada sem ela.)*
- [x] Garantir a navegação entre páginas através de um componente funcional de **paginação**.

### Requisitos Funcionais
- [x] O usuário deve ter acesso à listagem dos filmes mais populares do dia.
- [x] O usuário deve ter acesso à página de detalhes ao selecionar um item da lista.
- [x] O usuário deve conseguir paginar a lista para descobrir novos títulos.
- [x] A página com detalhes de um filme deve possuir rota própria (`/movie/:id`).
- [ ] A página com detalhes de um filme deve estar preparada para indexação (SEO). *(Limitada pelo `HashRouter`.)*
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
  - [x] React 18, React Router 7, CSS3 Responsivo, Fetch API / Async-Await.
- **Governança & Documentação:**
  - [x] GitHub Wiki, Issues, Project Boards e Pull Requests estruturados.
  - [x] Pipeline de Integração Contínua (CI) via **GitHub Actions** (`Node v22`, `actions@v4`).
  - [x] Documentação de análise, arquitetura e plano de ação em [`docs/`](./docs).

---

## 🎨 Layout da Aplicação

### Celular

A tela no computador está no começo deste README.

<p align="center" style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: center;">
  <img alt="Movies no celular, com a busca e os filtros por gênero" src="./.github/tela-celular-2026-12-25.png" width="220">
</p>

---

## 💡 Referências & Links Úteis

- [Vite](https://vite.dev/guide/), a ferramenta de build, e [Vitest](https://vitest.dev/guide/), a de testes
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

# ADR-008 — Manter o react-router 6 até a migração para a 7

- **Situação:** resolvida. A subida para o `react-router` 7.18.5 (#100) chegou à `main` em 31/12/2026, no [PR #141](https://github.com/douglasabnovato/movies/pull/141), e os alertas fecharam. O texto abaixo fica como registro; ver a nota no fim.
- **Aceite do responsável:** em 16/11/2026, ele aceitou o risco com as palavras "aceito o risco.", no chat da sessão DG líder. A migração para o react-router 7 segue na #100, no próximo ciclo.
- **Numeração:** continua a série ADR-001 a ADR-007 de [`ARQUITETURA.md`](../ARQUITETURA.md), seção 5.

## Contexto

`npm audit --omit=dev` (16/11/2026) aponta 2 alertas moderados no `react-router` 6.0.0 a 7.17.0, que o `react-router-dom` 6.30.6 do projeto usa:

- [GHSA-wrjc-x8rr-h8h6](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6): redirecionamento aberto quando um caminho com barra invertida chega a `<Link>` ou `useNavigate`.
- [GHSA-337j-9hxr-rhxg](https://github.com/advisories/GHSA-337j-9hxr-rhxg): injeção de construtor na hidratação de erros do SSR.

`npm view react-router-dom@6 version` (16/11/2026): a última versão da linha 6 é a 6.30.6, a que já usamos. Não há patch nem versão menor que corrija. A correção está na 7.18.5, troca de versão maior com mudanças descritas no [guia oficial de atualização da v6](https://reactrouter.com/upgrading/v6).

## Quem é afetado

- **SSR:** ninguém. O app é uma SPA do Create React App com `HashRouter`, publicada como arquivos estáticos. Não há hidratação de servidor.
- **Redirecionamento aberto:** risco baixo. Todo `to` de `<Link>` é montado pelo próprio app: `/movie/<id numérico da TMDB>` e `/` mais a busca da lista, que vem de `URLSearchParams.toString()` (barra invertida sai codificada como `%5C`). O app não usa `useNavigate` com texto vindo da URL nem de quem visita.

## Decisão

Manter o `react-router-dom` 6.30.6 e aceitar os 2 alertas até a migração para a 7, que segue na #100.

## Consequências

- O `npm audit --omit=dev` continua com 2 alertas moderados; quem rodar o comando acha esta ADR pelo critério 9 do [`MVP.md`](../MVP.md).
- Um `<Link>` ou `navigate()` novo que use texto da URL ou de quem visita precisa de revisão antes do merge, ou a migração passa a ser urgente.

## Como desfazer

Concluir a #100: atualizar para o `react-router-dom` 7.18.5 ou superior, rever o `HashRouter` e as `future flags`, rodar Jest, `test:scripts`, e2e e build, e conferir `npm audit --omit=dev` sem alertas do `react-router`. Depois, marcar esta ADR como substituída.

## Nota de 27/12/2026

O `react-router-dom` 6.30.6 saiu, e entrou o `react-router` 7.18.5, que na versão 7 reúne os dois pacotes. Ele corrige os 4 alertas de produção: #18 e #19, aceitos nesta ADR, e #78 e #79, de dezembro.

| Alerta | Gravidade | O projeto usava a parte atingida? |
|---|---|---|
| #79, GHSA-x8j4-g9rr-8j87 | alta | **Sim.** O `HashRouter` e o `Routes` de `src/index.js` comparam o endereço com as rotas. Um link com milhares de barras prende a aba de quem o abre; não atinge outras pessoas nem vaza dado |
| #78, GHSA-7m2v-44vx-v55w | média | Não. Atinge o `redirect()` do modo de dados, que o projeto não usa |
| #19, GHSA-wrjc-x8rr-h8h6 | média | Não. Todo `<Link>` é montado pelo próprio app |
| #18, GHSA-337j-9hxr-rhxg | média | Não. Não há renderização no servidor |

O código mudou pouco: a origem dos imports, as `future flags`, que viraram padrão, e o `TextEncoder` nos testes, porque o jsdom do Jest 27 não o traz.

/* Details.test.jsx · mapeamento da resposta única e estados da página. */
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router";
import Details, { mapMovieResponse } from "./index";
import { tmdbService, TmdbError } from "../../services/tmdbApi";

vi.mock("../../services/tmdbApi", async () => {
  const actual = await vi.importActual("../../services/tmdbApi");
  return { ...actual, tmdbService: { getMovieFull: vi.fn() } };
});

/* Renderiza a página na rota /movie/:id. */
function renderAt(path, state) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: path, state }]}>
      <Routes>
        <Route path="/movie/:id" element={<Details />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Pages / Details", () => {
  beforeEach(() => {
    window.scrollTo = vi.fn();
  });

  it("separa elenco, equipe, trailer e recomendações", () => {
    const mapped = mapMovieResponse({
      id: 1,
      credits: { cast: Array.from({ length: 12 }, (_, i) => ({ id: i })), crew: [{ id: 1 }] },
      videos: {
        results: [
          { type: "Teaser", site: "YouTube", key: "x" },
          { type: "Trailer", site: "YouTube", key: "abc" },
        ],
      },
      recommendations: { results: [{ id: 9 }] },
    });
    expect(mapped.cast).toHaveLength(10);
    expect(mapped.trailerKey).toBe("abc");
    expect(mapped.recommendations).toEqual([{ id: 9 }]);
  });

  it("mostra o filme e atualiza o título da aba", async () => {
    tmdbService.getMovieFull.mockResolvedValue({
      id: 5,
      title: "Filme C",
      vote_average: 7.5,
      vote_count: 12,
      release_date: "2020-01-02",
    });
    renderAt("/movie/5");
    expect(await screen.findByRole("heading", { name: "Filme C" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Avaliação dos usuários: 75%" })).toBeInTheDocument();
    /* O título muda em um efeito, que pode rodar depois de o texto aparecer. */
    await waitFor(() => expect(document.title).toBe("Filme C · Movie's"));
  });

  it("sem votos, diz que ainda não há avaliações, sem porcentagem", async () => {
    tmdbService.getMovieFull.mockResolvedValue({ id: 5, title: "Filme C", vote_average: 0, vote_count: 0 });
    renderAt("/movie/5");
    expect(await screen.findByText("Ainda sem avaliações")).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /Avaliação/ })).not.toBeInTheDocument();
  });

  it("com votos, mostra a porcentagem também quando a nota é 0%", async () => {
    tmdbService.getMovieFull.mockResolvedValue({ id: 5, title: "Filme C", vote_average: 0, vote_count: 3 });
    renderAt("/movie/5");
    expect(await screen.findByRole("img", { name: "Avaliação dos usuários: 0%" })).toBeInTheDocument();
    expect(screen.queryByText("Ainda sem avaliações")).not.toBeInTheDocument();
  });

  it("volta para a listagem mantendo os filtros de origem", async () => {
    tmdbService.getMovieFull.mockResolvedValue({
      id: 5,
      title: "Filme C",
      release_date: "2020-01-02",
    });
    renderAt("/movie/5", { listSearch: "?genres=28,12&page=2" });
    await screen.findByRole("heading", { name: "Filme C" });
    expect(screen.getByRole("link", { name: "Voltar aos filmes" })).toHaveAttribute(
      "href",
      "/?genres=28,12&page=2",
    );
  });

  it("sem origem conhecida, volta para a listagem inicial", async () => {
    tmdbService.getMovieFull.mockResolvedValue({
      id: 5,
      title: "Filme C",
      release_date: "2020-01-02",
    });
    renderAt("/movie/5");
    await screen.findByRole("heading", { name: "Filme C" });
    expect(screen.getByRole("link", { name: "Voltar aos filmes" })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("mostra onde assistir no Brasil, vindo da mesma resposta", async () => {
    tmdbService.getMovieFull.mockResolvedValue({
      id: 5,
      title: "Filme C",
      release_date: "2020-01-02",
      "watch/providers": {
        results: { BR: { flatrate: [{ provider_id: 8, provider_name: "Serviço X" }] } },
      },
    });
    renderAt("/movie/5");
    expect(await screen.findByRole("list", { name: "Assinatura" })).toHaveTextContent("Serviço X");
    expect(screen.getByRole("link", { name: "JustWatch" })).toBeInTheDocument();
  });

  it("sem dados de onde assistir, a página abre com o aviso", async () => {
    tmdbService.getMovieFull.mockResolvedValue({
      id: 5,
      title: "Filme C",
      release_date: "2020-01-02",
    });
    renderAt("/movie/5");
    await screen.findByRole("heading", { name: "Filme C" });
    expect(
      screen.getByText("Ainda não há informação de onde assistir este filme no Brasil."),
    ).toBeInTheDocument();
  });

  it("com a API fora, mostra o erro com Tentar novamente", async () => {
    tmdbService.getMovieFull.mockRejectedValue(new TmdbError("network", "Sem conexão com a TMDB."));
    renderAt("/movie/5");
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar o filme");
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
  });

  it("diferencia filme inexistente de falha de rede", async () => {
    tmdbService.getMovieFull.mockRejectedValue(
      new TmdbError("not_found", "Conteúdo não encontrado.", 404),
    );
    renderAt("/movie/0");
    expect(await screen.findByRole("alert")).toHaveTextContent("Filme não encontrado");
    expect(screen.queryByRole("button", { name: "Tentar novamente" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar para a lista" })).toBeInTheDocument();
  });
});
/* fim de Details.test.jsx */

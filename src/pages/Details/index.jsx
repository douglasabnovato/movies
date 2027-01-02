/*
 * Details · página do filme com ficha, avaliação, onde assistir, elenco, trailer e recomendações.
 * Carrega tudo em uma requisição (append_to_response) e trata 404, erro e carregando.
 */
import React, { useEffect, useRef } from "react";
import { Link, useLocation, useParams } from "react-router";
import { tmdbService } from "../../services/tmdbApi";
import { useFetch } from "../../hooks/useFetch";
import { DetailsSkeleton } from "../../components/Skeleton";
import ErrorState from "../../components/ErrorState";
import WatchProviders, { mapWatchProviders } from "../../components/WatchProviders";
import { formatDate, formatRuntime } from "../../utils/formatters";
import { imageUrl, handleImageError } from "../../utils/images";
import { focoPerdido, useTrocaDePagina } from "../../utils/voltaDaFicha";
import "../../components/Skeleton/styles.css";
import "../../components/ErrorState/styles.css";
import "./styles.css";

/* Separa a resposta única da TMDB nos blocos usados pela tela. */
export function mapMovieResponse(data) {
  const trailer = data.videos?.results?.find(
    (video) => video.type === "Trailer" && video.site === "YouTube",
  );
  return {
    movie: data,
    cast: data.credits?.cast?.slice(0, 10) || [],
    crew: data.credits?.crew?.slice(0, 5) || [],
    trailerKey: trailer ? trailer.key : null,
    recommendations: data.recommendations?.results?.slice(0, 6) || [],
    watchProviders: mapWatchProviders(data["watch/providers"]),
  };
}

/* Cabeçalho com a marca, que leva de volta à listagem. */
function Brand({ listPath }) {
  return (
    <div className="navbar">
      <div className="title-site">
        <Link
          to={listPath}
          className="title-text"
          aria-label="Movies, voltar para a lista de filmes"
        >
          Movies
          <span className="title-obj" aria-hidden="true"></span>
        </Link>
      </div>
    </div>
  );
}

/* Página de detalhes. */
function Details() {
  const { id } = useParams();
  const location = useLocation();
  /* Volta para a listagem com os filtros e a página de onde o usuário veio. */
  const listPath = `/${location.state?.listSearch || ""}`;
  const { data, loading, error, retry } = useFetch(
    (options) => tmdbService.getMovieFull(id, options).then(mapMovieResponse),
    [id],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  /* Com a ficha na tela, o foco vai ao título, e o leitor de tela o anuncia (#147) */
  const titulo = useRef(null);
  const jaTrocou = useTrocaDePagina();
  useEffect(() => {
    if (!loading && jaTrocou() && focoPerdido()) titulo.current?.focus({ preventScroll: true });
  }, [loading, jaTrocou]);

  useEffect(() => {
    document.title = data?.movie?.title ? `${data.movie.title} · Movie's` : "Movie's";
  }, [data]);

  if (loading) {
    return (
      <main className="main" aria-busy="true">
        <div className="top-details">
          <Brand listPath={listPath} />
          <DetailsSkeleton />
        </div>
      </main>
    );
  }

  if (error) {
    const notFound = error.kind === "not_found";
    return (
      <main className="main">
        <div className="top-details">
          <Brand listPath={listPath} />
        </div>
        <ErrorState
          title={notFound ? "Filme não encontrado" : "Não foi possível carregar o filme"}
          message={
            notFound ? "O endereço pode estar errado ou o filme foi removido." : error.message
          }
          onRetry={notFound || error.kind === "config" ? undefined : retry}
        >
          <Link to={listPath} className="error-state-link">
            Voltar para a lista
          </Link>
        </ErrorState>
      </main>
    );
  }

  const { movie, cast, crew, trailerKey, recommendations, watchProviders } = data;
  /* A TMDB manda nota 0 para quem ainda não tem votos: sem olhar os votos, parecia nota ruim (#150) */
  const hasVotes = movie.vote_count > 0;
  const ratingPercentage = Math.round((movie.vote_average || 0) * 10);

  return (
    <main className="main">
      <div className="top-details">
        <Brand listPath={listPath} />

        <div className="film-detail">
          <div className="film-banner">
            <img
              src={imageUrl(movie.poster_path, "w500")}
              alt={`Pôster de ${movie.title}`}
              width="383"
              height="574"
              onError={handleImageError}
            />
          </div>

          <div className="film-infos">
            <div className="info-title">
              <h1 className="title-name" ref={titulo} tabIndex={-1}>
                {movie.title}
              </h1>
              <p className="title-head">
                {formatDate(movie.release_date)} (BR) •{" "}
                {movie.genres?.map((genre) => genre.name).join(", ")} •{" "}
                {formatRuntime(movie.runtime)}
              </p>
            </div>

            <div className="info-evaluation">
              {hasVotes && (
                <div className="evaluation-loading">
                  <div
                    className="circular-progress"
                    role="img"
                    aria-label={`Avaliação dos usuários: ${ratingPercentage}%`}
                    style={{
                      background: `conic-gradient(#14ff00 ${ratingPercentage * 3.6}deg, rgba(255, 255, 255, 0.1) 0deg)`,
                    }}
                  >
                    <span className="progress-value" aria-hidden="true">
                      {ratingPercentage}%
                    </span>
                  </div>
                </div>
              )}
              <p className="evaluation-evaluation">
                {hasVotes ? "Avaliação dos usuários" : "Ainda sem avaliações"}
              </p>
            </div>

            <div className="info-sinopse">
              <h2 className="sinopse-title">Sinopse</h2>
              <p className="sinopse-text">
                {movie.overview || "Nenhuma sinopse disponível para este filme."}
              </p>
            </div>

            {crew.length > 0 && (
              <div className="info-datasheet">
                {crew.map((member) => (
                  <div key={`${member.id}-${member.job}`} className="datasheet-1">
                    <p className="datasheet-title">{member.name}</p>
                    <p className="datasheet-text">{member.job}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <WatchProviders groups={watchProviders} />

      {cast.length > 0 && (
        <section className="casts" aria-labelledby="cast-title">
          <h2 className="title-casts" id="cast-title">
            Elenco principal
          </h2>
          <div className="list-casts">
            {cast.map((actor) => (
              <div key={actor.id} className="item-cast">
                <img
                  src={imageUrl(actor.profile_path, "w185")}
                  alt=""
                  width="165"
                  height="212"
                  loading="lazy"
                  onError={handleImageError}
                />
                <div className="details-cast">
                  <div className="name-cast">{actor.name}</div>
                  <div className="paper-cast">{actor.character}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {trailerKey && (
        <section className="trailer" aria-labelledby="trailer-title">
          <h2 className="title-trailer" id="trailer-title">
            Trailer oficial
          </h2>
          <div className="trailer-container">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${trailerKey}`}
              title={`Trailer de ${movie.title}`}
              loading="lazy"
              frameBorder="0"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </section>
      )}

      {recommendations.length > 0 && (
        <section className="recommendations" aria-labelledby="recommendations-title">
          <h2 className="title-recommendations" id="recommendations-title">
            Recomendações
          </h2>
          <div className="list-recommendations">
            {recommendations.map((item) => (
              <div key={item.id} className="item-recommendation">
                <Link to={`/movie/${item.id}`} state={location.state}>
                  <img
                    src={imageUrl(item.poster_path, "w185")}
                    alt=""
                    width="165"
                    height="212"
                    loading="lazy"
                    onError={handleImageError}
                  />
                  <div className="details-recommendation">
                    <div className="name-recommendation">{item.title}</div>
                    <div className="paper-recommendation">{formatDate(item.release_date)}</div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      <Link to={listPath} className="back-to">
        <span aria-hidden="true">←</span> Voltar aos filmes
      </Link>
    </main>
  );
}

export default Details;
/* fim de Details */

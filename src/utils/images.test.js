import { handleImageError, imageUrl, posterUrl, PLACEHOLDER } from "./images";

afterEach(() => {
  delete window.__moviesHomeSnapshot;
});

describe("posterUrl", () => {
  test("usa a cópia do site só para o filme que ela guarda", () => {
    window.__moviesHomeSnapshot = { poster: { caminho: "/a.jpg", url: "./static/poster-a.webp" } };
    expect(posterUrl("/a.jpg")).toBe("./static/poster-a.webp");
    expect(posterUrl("/b.jpg")).toBe(imageUrl("/b.jpg", "w342"));
  });

  test("sem cópia ou sem pôster, segue como antes", () => {
    expect(posterUrl("/a.jpg")).toBe("https://image.tmdb.org/t/p/w342/a.jpg");
    window.__moviesHomeSnapshot = { poster: { url: "./static/poster-a.webp" } };
    expect(posterUrl(undefined)).toBe(PLACEHOLDER);
  });
});

describe("handleImageError", () => {
  const falhar = (img) => {
    handleImageError({ currentTarget: img });
    return img.getAttribute("src");
  };
  const imagem = (src) => {
    const img = document.createElement("img");
    img.setAttribute("src", src);
    return img;
  };

  test("a cópia do site quebrou: tenta a TMDB uma vez, e só depois a imagem de reserva", () => {
    window.__moviesHomeSnapshot = { poster: { caminho: "/a.jpg", url: "./static/poster-a.webp" } };
    const img = imagem("./static/poster-a.webp");
    expect(falhar(img)).toBe("https://image.tmdb.org/t/p/w342/a.jpg");
    expect(falhar(img)).toBe(PLACEHOLDER);
  });

  test("qualquer outra imagem quebrada vai direto para a de reserva", () => {
    window.__moviesHomeSnapshot = { poster: { caminho: "/a.jpg", url: "./static/poster-a.webp" } };
    expect(falhar(imagem("https://image.tmdb.org/t/p/w342/b.jpg"))).toBe(PLACEHOLDER);
    delete window.__moviesHomeSnapshot;
    expect(falhar(imagem("https://image.tmdb.org/t/p/w342/b.jpg"))).toBe(PLACEHOLDER);
  });
});

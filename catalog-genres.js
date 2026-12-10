(function () {
  "use strict";
  const entries = [
    [32, "Acción", "action"], [17, "Drama"], [18, "Comedia", "comedy"],
    [33, "Suspenso", "suspense", "thriller"], [520, "Animación", "animation", "cartoon"],
    [96, "Terror", "horror"], [180, "Crimen", "crime"], [130, "Aventura", "adventure"],
    [398, "Familiar", "familia", "family"], [115, "Romance"], [97, "Misterio", "mystery"],
    [131, "Ciencia ficción", "science fiction", "sci-fi", "scifi"], [229, "Fantasía", "fantasy"],
    [164, "Documental", "documentary"], [165, "Historia", "history"],
    [8, "Música", "music"], [6787, "Película de TV", "tv movie"],
    [3056, "Bélica", "guerra", "war"], [674, "Cine del oeste", "western"], [703, "Infantil", "kids"],
    [12485, "Telerrealidad", "reality", "reality-tv"], [19824, "Telenovela", "soap", "novela"],
    [null, "Anime"], [null, "Biografía", "biography"], [null, "Concurso", "game show"],
    [null, "Cortometraje", "short"], [null, "Deportes", "sport", "sports"],
    [null, "Musical"], [null, "Nacional"], [null, "Noticias", "news"]
  ];
  const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\s_-]+/g, " ").trim();
  const byName = new Map();
  const byId = new Map();
  for (const [id, label, ...aliases] of entries) {
    const genre = Object.freeze({ id, label });
    if (id !== null) byId.set(id, genre);
    for (const name of [label, ...aliases]) byName.set(normalize(name), genre);
  }
  const find = name => byName.get(normalize(name));

  function labels(values) {
    const unique = new Map();
    for (const value of values) {
      if (typeof value !== "string" || !value.trim()) continue;
      const label = find(value)?.label || value.trim();
      const key = normalize(label);
      if (!unique.has(key)) unique.set(key, label);
    }
    return [...unique.values()];
  }

  const api = Object.freeze({ find, byId: id => byId.get(Number(id)), labels });
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.ZeroXGenres = api;
})();

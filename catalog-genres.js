(function () {
  "use strict";
  const entries = [
    [32, "Acción", "action"], [17, "Drama"], [18, "Comedia", "comedy"],
    [33, "Suspense", "suspenso", "thriller"], [520, "Animación", "animation", "cartoon"],
    [96, "Terror", "horror"], [180, "Crimen", "crime"], [130, "Aventura", "adventure"],
    [398, "Familia", "familiar", "family"], [115, "Romance"], [97, "Misterio", "mystery"],
    [131, "Ciencia ficción", "science fiction", "sci-fi"], [229, "Fantasía", "fantasy"],
    [164, "Documental", "documentary"], [165, "Historia", "history"],
    [8, "Música", "music"], [6787, "Película de TV", "tv movie"],
    [3056, "Bélica", "guerra", "war"], [674, "Western"], [703, "Kids", "infantil"],
    [12485, "Reality", "reality-tv"], [19824, "Soap", "telenovela"]
  ];
  const normalize = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[_-]+/g, " ");
  const byName = new Map();
  const byId = new Map();
  for (const [id, label, ...aliases] of entries) {
    const genre = Object.freeze({id, label});
    byId.set(id, genre);
    for (const name of [label, ...aliases]) byName.set(normalize(name), genre);
  }
  const api = Object.freeze({ find: name => byName.get(normalize(name)), byId: id => byId.get(Number(id)) });
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.ZeroXGenres = api;
})();

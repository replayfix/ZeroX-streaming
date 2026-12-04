(() => {
  "use strict";

  const pendingPoster = "img[data-poster-src]:not([src])";
  let activeScope = null;

  // Observe only images that have yet to load. Keep the decoded image on
  // previously visited cards so a tab change does not request it again.
  const intersection = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const image = entry.target;
      if (!entry.isIntersecting || !activeScope?.contains(image)) continue;
      intersection.unobserve(image);
      load(image);
    }
  }, { rootMargin: "240px 320px" });

  function load(image) {
    if (!image?.matches(pendingPoster)) return;
    image.decoding = "async";
    image.src = image.dataset.posterSrc;
  }

  function visit(node, selector, callback) {
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (node.matches(selector)) callback(node);
    node.querySelectorAll(selector).forEach(callback);
  }

  const cardsChanged = new MutationObserver(records => {
    for (const record of records) {
      for (const removed of record.removedNodes) {
        visit(removed, pendingPoster, image => intersection.unobserve(image));
      }
      for (const added of record.addedNodes) {
        visit(added, pendingPoster, image => {
          if (activeScope?.contains(image)) intersection.observe(image);
        });
      }
    }
  });

  window.ZeroXPosters = Object.freeze({
    load,
    setScope(scope) {
      if (scope === activeScope) return;
      intersection.disconnect();
      cardsChanged.disconnect();
      activeScope = scope;
      if (!scope) return;
      visit(scope, pendingPoster, image => intersection.observe(image));
      cardsChanged.observe(scope, { childList: true, subtree: true });
    }
  });
})();

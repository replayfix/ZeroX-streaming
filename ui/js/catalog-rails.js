(() => {
  "use strict";

  const edgeTolerance = 2;
  const dragThreshold = 6;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function makeArrow(label, glyph) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zerox-rail-arrow";
    button.setAttribute("aria-label", label);
    button.textContent = glyph;
    button.title = label;
    button.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") event.stopPropagation();
    });
    return button;
  }

  function attach(rail) {
    const controls = document.createElement("div");
    controls.className = "zerox-rail-controls";
    controls.style.top = `calc(${rail.style.top} - 51px)`;
    controls.style.left = `calc(${rail.style.left} + ${rail.style.width})`;

    const previous = makeArrow("Títulos anteriores", "‹");
    const next = makeArrow("Siguientes títulos", "›");
    controls.append(previous, next);
    rail.after(controls);

    let drag = null;
    let suppressClick = false;
    let pendingDestination = null;
    let controlsFrame = 0;
    const end = () => Math.max(0, rail.scrollWidth - rail.clientWidth);

    function updateControls() {
      controlsFrame = 0;
      const limit = end();
      const atStart = rail.scrollLeft <= edgeTolerance;
      const atEnd = rail.scrollLeft >= limit - edgeTolerance;
      controls.hidden = limit <= edgeTolerance;
      rail.classList.toggle("zerox-rail-draggable", !controls.hidden);
      if (previous.disabled !== atStart) {
        previous.disabled = atStart;
        previous.title = atStart ? "Inicio de la fila" : "Títulos anteriores";
      }
      if (next.disabled !== atEnd) {
        next.disabled = atEnd;
        next.title = atEnd ? "Fin de la fila" : "Siguientes títulos";
      }
    }

    function scheduleControls() {
      if (!controlsFrame) controlsFrame = requestAnimationFrame(updateControls);
    }

    function movePage(direction, event) {
      event.stopPropagation();
      const distance = Math.round(rail.clientWidth * .82);
      const start = pendingDestination ?? rail.scrollLeft;
      const left = Math.min(end(), Math.max(0, start + direction * distance));
      pendingDestination = left;
      rail.scrollTo({ left, behavior: reducedMotion.matches ? "instant" : "smooth" });
      if (reducedMotion.matches) pendingDestination = null;
    }
    previous.addEventListener("click", event => movePage(-1, event));
    next.addEventListener("click", event => movePage(1, event));
    rail.addEventListener("scroll", scheduleControls, { passive: true });
    rail.addEventListener("scrollend", () => { pendingDestination = null; });

    function applyDrag() {
      if (!drag) return;
      drag.frame = 0;
      rail.scrollLeft = drag.target;
    }

    function moveDrag(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      if (!event.buttons) { finishDrag(); return; }
      const distance = event.clientX - drag.startX;
      if (!drag.moved && Math.abs(distance) < dragThreshold) return;
      if (!drag.moved) {
        drag.moved = true;
        if (rail._smoothAnim) cancelAnimationFrame(rail._smoothAnim);
        rail._smoothAnim = null;
        pendingDestination = null;
        rail.setPointerCapture(event.pointerId);
        rail.classList.add("zerox-rail-dragging");
      }
      event.preventDefault();
      drag.target = drag.startScroll - distance / drag.scale;
      if (!drag.frame) drag.frame = requestAnimationFrame(applyDrag);
    }

    function finishDrag(event) {
      if (!drag || (event?.pointerId !== undefined && event.pointerId !== drag.pointerId)) return;
      if (drag.frame) {
        cancelAnimationFrame(drag.frame);
        applyDrag();
      }
      suppressClick = drag.moved;
      drag.listeners.abort();
      rail.classList.remove("zerox-rail-dragging");
      drag = null;
    }

    rail.addEventListener("pointerdown", event => {
      if (event.pointerType !== "mouse" || event.button !== 0 || drag || end() <= edgeTolerance) return;
      suppressClick = false;
      const listeners = new AbortController();
      drag = {
        listeners, pointerId: event.pointerId, startX: event.clientX,
        startScroll: rail.scrollLeft, scale: rail.getBoundingClientRect().width / rail.clientWidth || 1,
        moved: false, frame: 0, target: rail.scrollLeft
      };
      const options = { capture: true, signal: listeners.signal };
      window.addEventListener("pointermove", moveDrag, options);
      window.addEventListener("pointerup", finishDrag, options);
      window.addEventListener("pointercancel", finishDrag, options);
      window.addEventListener("blur", finishDrag, options);
    });
    rail.addEventListener("dragstart", event => event.preventDefault());
    rail.addEventListener("click", event => {
      if (!suppressClick || !event.detail) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    scheduleControls();
  }

  window.ZeroXCatalogRails = Object.freeze({ attach });
})();

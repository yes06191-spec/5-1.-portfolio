function seededRandom(seed) {
  let state = seed;

  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function initDecorations() {
  const container = document.querySelector(".decoration-circles");
  const logo = document.querySelector(".logo");

  if (!container || !logo) return;

  const isWorksPage = document.body.classList.contains("works-page");

  function getBlockedZones(size) {
    const zones = [];
    const logoEl = document.querySelector(".logo");

    if (logoEl) {
      const logoRect = logoEl.getBoundingClientRect();
      zones.push({
        x: logoRect.left - size * 0.4,
        y: logoRect.top - size * 0.3,
        width: logoRect.width + size * 0.8,
        height: logoRect.height + size * 2.2,
      });
    }

    return zones;
  }

  function overlapsBlockedZone(x, y, size, zones) {
    return zones.some((zone) => {
      const circleRight = x + size;
      const circleBottom = y + size;
      const zoneRight = zone.x + zone.width;
      const zoneBottom = zone.y + zone.height;

      return x < zoneRight && circleRight > zone.x && y < zoneBottom && circleBottom > zone.y;
    });
  }

  function applyFloatMotion(circle, random) {
    const driftX = (random() - 0.5) * 48;
    const driftY = (random() - 0.5) * 48;
    const duration = (10 + random() * 14) / 1.5;
    const delay = random() * 6;

    circle.style.setProperty("--drift-x", `${driftX.toFixed(1)}px`);
    circle.style.setProperty("--drift-y", `${driftY.toFixed(1)}px`);
    circle.style.animationDuration = `${duration.toFixed(1)}s`;
    circle.style.animationDelay = `${delay.toFixed(1)}s`;
  }

  function renderCircles() {
    const size = logo.offsetWidth * 0.6 * 1.3 / 3;
    if (!size) return;

    const count = isWorksPage ? 12 : 18;
    const margin = 24;
    const headerSpace = 96;
    const panelWidth = isWorksPage ? window.innerWidth * 0.3 : window.innerWidth;
    const minCenterDistance = isWorksPage
      ? Math.min(panelWidth, window.innerHeight) * 0.18
      : Math.min(window.innerWidth, window.innerHeight) * 0.22;
    const seed = [...window.location.pathname].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const random = seededRandom(seed);
    const placed = [];
    const blockedZones = getBlockedZones(size);

    container.innerHTML = "";

    for (let i = 0; i < count; i += 1) {
      let position = null;
      const motionRandom = seededRandom(seed + i * 991);

      for (let attempt = 0; attempt < 60; attempt += 1) {
        const x = margin + random() * (panelWidth - size - margin * 2);
        const y = headerSpace + random() * (window.innerHeight - size - headerSpace - margin);
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const compareCenterX = isWorksPage ? panelWidth / 2 : window.innerWidth / 2;
        const distanceFromCenter = Math.hypot(
          centerX - compareCenterX,
          centerY - window.innerHeight / 2
        );

        if (distanceFromCenter < minCenterDistance) continue;
        if (overlapsBlockedZone(x, y, size, blockedZones)) continue;

        const overlaps = placed.some((point) => Math.hypot(x - point.x, y - point.y) < size * 1.35);
        if (overlaps) continue;

        position = { x, y };
        break;
      }

      if (!position) continue;

      placed.push(position);

      const circle = document.createElement("span");
      circle.className = "decoration-circle";
      circle.style.width = `${size}px`;
      circle.style.height = `${size}px`;
      circle.style.left = `${position.x}px`;
      circle.style.top = `${position.y}px`;
      applyFloatMotion(circle, motionRandom);
      container.appendChild(circle);
    }
  }

  renderCircles();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderCircles, 150);
  });

  if (document.fonts) {
    document.fonts.ready.then(renderCircles);
  }
}

initDecorations();

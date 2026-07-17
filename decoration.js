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
  const menuToggle = document.querySelector(".menu-toggle");

  if (!container || !logo) return;

  function getBlockedZones(size) {
    const zones = [];
    const logo = document.querySelector(".logo");
    const menuToggle = document.querySelector(".menu-toggle");

    if (logo) {
      const logoRect = logo.getBoundingClientRect();
      zones.push({
        x: logoRect.left - size * 0.4,
        y: logoRect.top - size * 0.3,
        width: logoRect.width + size * 0.8,
        height: logoRect.height + size * 0.6,
      });
    }

    if (menuToggle) {
      const rect = menuToggle.getBoundingClientRect();
      zones.push({
        x: rect.left - size * 0.3,
        y: rect.top - size * 0.3,
        width: rect.width + size * 0.6,
        height: rect.height + size * 1.8,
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

  function renderCircles() {
    const size = logo.offsetWidth * 1.7;
    if (!size) return;

    const count = 9;
    const margin = 24;
    const headerSpace = 96;
    const minCenterDistance = Math.min(window.innerWidth, window.innerHeight) * 0.22;
    const seed = [...window.location.pathname].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    const random = seededRandom(seed);
    const placed = [];
    const blockedZones = getBlockedZones(size);

    container.innerHTML = "";

    for (let i = 0; i < count; i += 1) {
      let position = null;

      for (let attempt = 0; attempt < 60; attempt += 1) {
        const x = margin + random() * (window.innerWidth - size - margin * 2);
        const y = headerSpace + random() * (window.innerHeight - size - headerSpace - margin);
        const centerX = x + size / 2;
        const centerY = y + size / 2;
        const distanceFromCenter = Math.hypot(
          centerX - window.innerWidth / 2,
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

function connectDots(container) {
  const style = document.createElement("style");
  style.textContent = `
    .decoration-circle, .decoration-circle::after {
      touch-action: none;
    }
    .decoration-circle::after {
      content: "";
      position: absolute;
      inset: -12px;
      border-radius: 50%;
      pointer-events: auto;
      cursor: crosshair;
    }
    .decoration-circle.selected { outline: 1px solid #0866df; outline-offset: 3px; }
    .decoration-circles ~ :is(.page,.works-layout) { pointer-events: none; }
    .decoration-circles ~ :is(.page,.works-layout) :is(a,button,img,svg) { pointer-events: auto; }
    .decoration-circles ~ main:not(.intro),
    .decoration-circles ~ main details { pointer-events: none; }
    .decoration-circles ~ main :is(a,button,summary,.strip,img,h1,.details,.controls) { pointer-events: auto; }
  `;
  document.head.append(style);
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;stroke:black;stroke-width:1";
  const edges = new Map();
  let dots = [], drag, selected, frame;

  function line() {
    const el = document.createElementNS(ns, "line");
    svg.append(el);
    return el;
  }

  function center(dot) {
    const r = dot.getBoundingClientRect();
    return {x:r.left+r.width/2, y:r.top+r.height/2};
  }

  function nearest(point, radius = 24) {
    let hit;
    dots.forEach((dot,i) => {
      const p = center(dot);
      const d = Math.hypot(point.x-p.x,point.y-p.y);
      if (d < radius) { radius = d; hit = i; }
    });
    return hit;
  }

  function draw(el,a,b) {
    el.setAttribute("x1",a.x);
    el.setAttribute("y1",a.y);
    el.setAttribute("x2",b.x);
    el.setAttribute("y2",b.y);
  }

  function paint() {
    frame = null;
    if (!edges.size && !drag) return;
    const points = dots.map(center);
    for (const {el,a,b} of edges.values()) draw(el,points[a],points[b]);
    if (drag) draw(drag.el,points[drag.a],points[drag.b] || drag.point);
    frame = requestAnimationFrame(paint);
  }

  function select(i) {
    dots[selected]?.classList.remove("selected");
    selected = i;
    dots[i]?.classList.add("selected");
  }

  function cancel() {
    drag?.el.remove();
    drag = null;
    select(undefined);
  }

  function toggle(a,b) {
    const key = [Math.min(a,b),Math.max(a,b)].join("-");
    if (edges.has(key)) {
      edges.get(key).el.remove();
      edges.delete(key);
    } else {
      edges.set(key,{a,b,el:line()});
    }
  }

  container.addEventListener("pointerdown", e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    const point = {x:e.clientX,y:e.clientY};
    const a = nearest(point);
    if (a === undefined) return;
    e.preventDefault();
    container.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId,a,point,start:point,el:line()};
    if (!frame) paint();
  });
  container.addEventListener("pointermove", e => {
    if (drag?.id !== e.pointerId) return;
    drag.point = {x:e.clientX,y:e.clientY};
    drag.b = nearest(drag.point);
    if (drag.b === drag.a) drag.b = undefined;
  });
  container.addEventListener("pointerup", e => {
    if (drag?.id !== e.pointerId) return;
    const {a,start} = drag;
    const b = nearest({x:e.clientX,y:e.clientY});
    if (b !== undefined && b !== a) {
      toggle(a,b);
      select(undefined);
    } else if (Math.hypot(start.x-e.clientX,start.y-e.clientY)<8) {
      if (selected !== undefined && selected !== a) toggle(selected,a);
      select(selected === undefined ? a : undefined);
    } else select(undefined);
    drag.el.remove();
    drag = null;
  });
  container.addEventListener("lostpointercapture", e => {
    if (drag?.id === e.pointerId) cancel();
  });
  document.addEventListener("pointerdown", e => {
    if (!container.contains(e.target)) select(undefined);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") cancel();
  });
  return () => {
    cancel();
    container.prepend(svg);
    dots = Array.from(container.querySelectorAll(".decoration-circle"));
    for (const [key,edge] of edges) {
      if (!dots[edge.a] || !dots[edge.b]) {
        edge.el.remove();
        edges.delete(key);
      }
    }
  };
}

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

  const refreshDots = connectDots(container);

  function renderCircles() {
    const size = logo.offsetWidth * 0.6 * 1.3 / 3;
    if (!size) return;

    const count = isWorksPage ? 24 : 36;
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
    refreshDots();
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

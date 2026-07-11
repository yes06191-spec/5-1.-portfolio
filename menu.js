function initSiteMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".site-menu");
  const logo = document.querySelector(".logo");

  if (!toggle || !menu || !logo) return;

  function syncMenuButtonSize() {
    const size = logo.offsetWidth;
    toggle.style.width = `${size}px`;
    toggle.style.height = `${size}px`;
    document.documentElement.style.setProperty("--menu-size", `${size}px`);
  }

  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }

  function openMenu() {
    menu.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
  }

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  document.addEventListener("click", (event) => {
    if (menu.hidden) return;
    if (!event.target.closest(".menu-toggle") && !event.target.closest(".site-menu")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  syncMenuButtonSize();
  window.addEventListener("resize", syncMenuButtonSize);

  if (document.fonts) {
    document.fonts.ready.then(syncMenuButtonSize);
  }
}

initSiteMenu();

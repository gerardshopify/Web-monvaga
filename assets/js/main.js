/* MONVAGA — comportamiento común de sitio multipágina */
(function () {
  "use strict";

  // Resalta el enlace de navegación activo según data-page en <body>
  var page = document.body.getAttribute("data-page");
  if (page) {
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === page) {
        link.classList.add("nav-active");
        link.setAttribute("aria-current", "page");
      }
    });
  }

  // Menú móvil
  var menuBtn = document.querySelector("[data-menu-button]");
  var menuPanel = document.querySelector("[data-menu-panel]");
  if (menuBtn && menuPanel) {
    menuBtn.addEventListener("click", function () {
      var isOpen = menuPanel.classList.toggle("hidden");
      menuBtn.setAttribute("aria-expanded", String(!isOpen));
      var iconOpen = menuBtn.querySelector("[data-icon-open]");
      var iconClose = menuBtn.querySelector("[data-icon-close]");
      if (iconOpen && iconClose) {
        iconOpen.classList.toggle("hidden");
        iconClose.classList.toggle("hidden");
      }
    });
    menuPanel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menuPanel.classList.add("hidden");
        menuBtn.setAttribute("aria-expanded", "false");
        var iconOpen = menuBtn.querySelector("[data-icon-open]");
        var iconClose = menuBtn.querySelector("[data-icon-close]");
        if (iconOpen && iconClose) {
          iconOpen.classList.remove("hidden");
          iconClose.classList.add("hidden");
        }
      });
    });
  }

  // Año en el footer
  var yearEl = document.querySelector("[data-year]");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Formulario de contacto: feedback de envío (demo, sin backend)
  var form = document.querySelector("[data-contact-form]");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var feedback = form.querySelector("[data-form-feedback]");
      var submitBtn = form.querySelector("[data-form-submit]");
      if (submitBtn) {
        submitBtn.setAttribute("disabled", "true");
        submitBtn.textContent = "Enviando...";
      }
      setTimeout(function () {
        form.reset();
        if (submitBtn) {
          submitBtn.removeAttribute("disabled");
          submitBtn.textContent = "Enviar mensaje";
        }
        if (feedback) {
          feedback.classList.remove("hidden");
        }
      }, 600);
    });
  }

  // Filtro de proyectos (Proyectos)
  var filterGroup = document.querySelector("[data-filter-group]");
  var filterList = document.querySelector("[data-filter-list]");
  if (filterGroup && filterList) {
    filterGroup.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      filterGroup.querySelectorAll("[data-filter]").forEach(function (b) {
        b.classList.remove("is-active");
      });
      btn.classList.add("is-active");
      var value = btn.getAttribute("data-filter");
      filterList.querySelectorAll("[data-category]").forEach(function (card) {
        var show = value === "todos" || card.getAttribute("data-category") === value;
        card.classList.toggle("hidden", !show);
      });
    });
  }

  // Acordeón simple (usado en Servicios / FAQ)
  document.querySelectorAll("[data-accordion-trigger]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var panel = btn.parentElement.querySelector("[data-accordion-panel]");
      var icon = btn.querySelector("[data-accordion-icon]");
      if (!panel) return;
      var isHidden = panel.classList.toggle("hidden");
      if (icon) icon.textContent = isHidden ? "add" : "remove";
    });
  });
})();

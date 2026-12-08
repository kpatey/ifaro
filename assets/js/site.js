/* iFARO: theme toggle, phone navigation drawer, and the application email. No framework. */
(function () {
  var root = document.documentElement;
  var KEY = "ifaro-theme";

  /* Theme toggle: remembers the choice, otherwise follows the system setting. */
  var themeBtn = document.getElementById("theme-toggle");
  function paintThemeButton() {
    if (!themeBtn) return;
    var dark = root.getAttribute("data-theme") === "dark";
    themeBtn.querySelector(".icon").textContent = dark ? "\ue518" : "\ue51c";
    themeBtn.setAttribute("aria-label", dark ? themeBtn.dataset.labelLight : themeBtn.dataset.labelDark);
    themeBtn.setAttribute("title", themeBtn.getAttribute("aria-label"));
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      paintThemeButton();
    });
    paintThemeButton();
  }
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function (e) {
      var saved = null;
      try { saved = localStorage.getItem(KEY); } catch (err) {}
      if (!saved) { root.setAttribute("data-theme", e.matches ? "dark" : "light"); paintThemeButton(); }
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
  }

  /* Navigation drawer below 600 pixels. */
  var menuBtn = document.getElementById("menu-button");
  var nav = document.getElementById("site-nav");
  var scrim = document.getElementById("scrim");
  var closeBtn = document.getElementById("drawer-close");
  var phone = window.matchMedia("(max-width: 599.98px)");
  function focusables() { return nav.querySelectorAll("a[href], button:not([disabled])"); }
  function openDrawer() {
    nav.classList.add("is-open"); scrim.classList.add("is-open"); document.body.classList.add("drawer-open");
    menuBtn.setAttribute("aria-expanded", "true");
    nav.setAttribute("role", "dialog"); nav.setAttribute("aria-modal", "true");
    var f = focusables(); if (f.length) f[0].focus();
  }
  function closeDrawer(returnFocus) {
    if (!nav.classList.contains("is-open")) return;
    nav.classList.remove("is-open"); scrim.classList.remove("is-open"); document.body.classList.remove("drawer-open");
    menuBtn.setAttribute("aria-expanded", "false");
    nav.removeAttribute("role"); nav.removeAttribute("aria-modal");
    if (returnFocus !== false) menuBtn.focus();
  }
  if (menuBtn && nav && scrim) {
    menuBtn.addEventListener("click", function () {
      nav.classList.contains("is-open") ? closeDrawer() : openDrawer();
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { closeDrawer(); });
    scrim.addEventListener("click", function () { closeDrawer(); });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && phone.matches) closeDrawer(false);
    });
    document.addEventListener("keydown", function (e) {
      if (!nav.classList.contains("is-open")) return;
      if (e.key === "Escape") { e.preventDefault(); closeDrawer(); return; }
      if (e.key === "Tab") {
        var f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var onWidth = function () { if (!phone.matches) closeDrawer(false); };
    if (phone.addEventListener) phone.addEventListener("change", onWidth);
  }

  /* Membership application: build a mailto: link with the answers in the body. */
  var form = document.getElementById("application-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var lines = [];
      form.querySelectorAll("[data-label]").forEach(function (el) {
        var v = el.type === "checkbox" ? (el.checked ? form.dataset.yes : form.dataset.no) : el.value.trim();
        lines.push(el.dataset.label + ": " + (v || "-"));
      });
      var shop = form.elements["shop_name"].value.trim();
      var subject = form.dataset.subject + (shop ? " - " + shop : "");
      var href = "mailto:" + form.dataset.to +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(lines.join("\r\n"));
      var status = document.getElementById("form-status");
      if (status) status.textContent = form.dataset.sent;
      window.location.href = href;
    });
  }
})();

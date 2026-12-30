/* Nova Studio — shared interactions
   Theme toggle, mobile menu, scroll reveal, counters,
   accordion, portfolio filters, contact form (localStorage demo). */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.body.classList.add("js");

  /* ---------- Theme (light / dark) ---------- */
  var themeBtn = $("#themeBtn");
  function syncThemeBtn() {
    if (!themeBtn) return;
    var dark = document.documentElement.dataset.theme === "dark";
    themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
  }
  syncThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = document.documentElement.dataset.theme === "dark";
      document.documentElement.dataset.theme = dark ? "light" : "dark";
      try { localStorage.setItem("theme", document.documentElement.dataset.theme); } catch (e) { /* private mode */ }
      syncThemeBtn();
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuBtn = $("#menuBtn");
  var navLinks = $("#navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("a", navLinks).forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* ---------- Active nav link ---------- */
  var page = location.pathname.split("/").pop() || "index.html";
  $$(".nav-links a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("revealed"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduceMotion) { el.textContent = String(target); return; }
    var duration = 1200;
    var start = performance.now();
    function tick(now) {
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); /* ease-out cubic */
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(animateCount.bind(null, el) && tickRef(el, target, start, duration));
    }
    requestAnimationFrame(function (now) { tickRef(el, target, start, duration, now); });
  }
  function tickRef(el, target, start, duration, now) {
    var p = Math.min((now - start) / duration, 1);
    var eased = 1 - Math.pow(1 - p, 3);
    el.textContent = String(Math.round(target * eased));
    if (p < 1) requestAnimationFrame(function (n) { tickRef(el, target, start, duration, n); });
  }
  var counters = $$("[data-count]");
  if (counters.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach(function (c) { c.textContent = c.getAttribute("data-count"); });
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (c) { cio.observe(c); });
    }
  }

  /* ---------- Accordion (FAQ) ---------- */
  $$(".accordion-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".accordion-item");
      if (!item) return;
      var open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  /* ---------- Portfolio filter ---------- */
  var chips = $$(".chip[data-filter]");
  if (chips.length) {
    var items = $$(".work-item");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) {
          var active = c === chip;
          c.classList.toggle("active", active);
          c.setAttribute("aria-pressed", active ? "true" : "false");
        });
        var filter = chip.getAttribute("data-filter");
        items.forEach(function (item) {
          var show = filter === "all" || item.getAttribute("data-category") === filter;
          item.classList.toggle("hidden", !show);
        });
      });
    });
  }

  /* ---------- Contact form (demo: localStorage) ---------- */
  var form = $("#contactForm");
  var formStatus = $("#formStatus");
  if (form && formStatus) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var valid = true;

      $$(".error", form).forEach(function (el) { el.textContent = ""; });
      formStatus.style.color = "";

      var fields = [
        { id: "name", message: "Please enter your name." },
        { id: "email", message: "Please enter a valid email address." },
        { id: "message", message: "Please enter a message." }
      ];

      fields.forEach(function (f) {
        var input = document.getElementById(f.id);
        var errorEl = form.querySelector('[data-error-for="' + f.id + '"]');
        var value = input ? input.value.trim() : "";
        if (!value) {
          if (errorEl) errorEl.textContent = f.message;
          valid = false;
        } else if (f.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
          if (errorEl) errorEl.textContent = f.message;
          valid = false;
        }
      });

      if (!valid) {
        formStatus.textContent = "";
        return;
      }

      try {
        var stored = JSON.parse(localStorage.getItem("messages") || "[]");
        stored.push({
          name: document.getElementById("name").value.trim(),
          email: document.getElementById("email").value.trim(),
          company: (document.getElementById("company") || {}).value || "",
          message: document.getElementById("message").value.trim(),
          date: new Date().toISOString()
        });
        localStorage.setItem("messages", JSON.stringify(stored));
        formStatus.textContent = "Thank you! Your message has been saved.";
        form.reset();
      } catch (err) {
        formStatus.style.color = "#dc2626";
        formStatus.textContent = "Could not save the message. Please try again.";
      }
    });
  }

  /* ---------- Footer year ---------- */
  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
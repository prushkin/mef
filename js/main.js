/* Общие функции: тема, меню, автор, кнопка «Наверх», модальное окно, запасные картинки */
(function () {
  var root = document.documentElement;

  /* --- Тема (функция 1) --- */
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {}
  root.setAttribute("data-theme", saved || "dark");

  document.addEventListener("DOMContentLoaded", function () {
    var themeBtn = document.getElementById("themeBtn");
    function paint() { if (themeBtn) themeBtn.textContent = root.getAttribute("data-theme") === "dark" ? "☀ Светлая" : "🌙 Тёмная"; }
    paint();
    if (themeBtn) themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      paint();
    });

    /* --- Мобильное меню --- */
    var toggle = document.getElementById("menuToggle");
    var nav = document.getElementById("nav");
    if (toggle && nav) toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    /* --- Автор, группа, год из config.js --- */
    document.querySelectorAll("[data-author]").forEach(function (el) { el.textContent = window.SITE.author; });
    document.querySelectorAll("[data-group]").forEach(function (el) { el.textContent = window.SITE.group; });
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = window.SITE.year; });

    /* --- Кнопка «Наверх» --- */
    var top = document.getElementById("top");
    if (top) {
      window.addEventListener("scroll", function () { top.classList.toggle("show", window.scrollY > 400); });
      top.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
    }

    /* --- Запасная заглушка, если картинка не загрузилась --- */
    document.querySelectorAll("img[data-fallback]").forEach(function (img) {
      img.addEventListener("error", function () {
        var ph = document.createElement("div");
        ph.className = "placeholder";
        ph.textContent = img.getAttribute("data-fallback");
        img.replaceWith(ph);
      });
    });

    /* --- Просмотр картинок в модальном окне с переключением (функция 3) --- */
    var modal = document.getElementById("modal");
    var thumbs = Array.prototype.slice.call(document.querySelectorAll("[data-zoom]"));
    if (modal && thumbs.length) {
      var idx = 0;
      var img = modal.querySelector("img");
      var cap = modal.querySelector("p");
      function show(i) {
        idx = (i + thumbs.length) % thumbs.length;
        var t = thumbs[idx];
        img.src = t.getAttribute("data-zoom");
        img.alt = t.getAttribute("data-title");
        cap.textContent = t.getAttribute("data-title") + " (" + (idx + 1) + " из " + thumbs.length + ")";
      }
      function close() { modal.classList.remove("open"); document.body.style.overflow = ""; }
      thumbs.forEach(function (t, i) {
        t.addEventListener("click", function () { show(i); modal.classList.add("open"); document.body.style.overflow = "hidden"; });
      });
      modal.querySelector("[data-prev]").addEventListener("click", function () { show(idx - 1); });
      modal.querySelector("[data-next]").addEventListener("click", function () { show(idx + 1); });
      modal.querySelector("[data-close]").addEventListener("click", close);
      modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
      document.addEventListener("keydown", function (e) {
        if (!modal.classList.contains("open")) return;
        if (e.key === "Escape") close();
        if (e.key === "ArrowLeft") show(idx - 1);
        if (e.key === "ArrowRight") show(idx + 1);
      });
    }
  });
})();


/* ===== Persona-стиль: переход между страницами, появление блоков, смена вкладки ===== */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wipe = null;
  function build() {
    wipe = document.createElement("div");
    wipe.className = "p3-wipe cover"; wipe.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 6; i++) wipe.appendChild(document.createElement("i"));
    document.body.appendChild(wipe);
  }
  function reveal() {
    if (!wipe) return;
    wipe.className = "p3-wipe out";
    setTimeout(function () { wipe.className = "p3-wipe out done"; }, 1000);
  }
  if (!reduce && document.body) build();
  document.addEventListener("DOMContentLoaded", function () {
    if (reduce) return;
    if (!wipe) build();
    requestAnimationFrame(function () { requestAnimationFrame(reveal); });

    /* уход со страницы */
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.origin !== location.origin || !/^https?:$|^file:$/.test(url.protocol)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      wipe.className = "p3-wipe in";
      setTimeout(function () { location.href = a.href; }, 560);
    });

    /* блоки выезжают при прокрутке */
    var items = document.querySelectorAll(".card, .work-card, .review, .hero, .task");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("p3-in"); io.unobserve(en.target); } });
      }, { threshold: 0.08 });
      items.forEach(function (el, i) { el.style.setProperty("--d", i % 4); el.classList.add("p3-reveal"); io.observe(el); });
    }

    /* смена вкладки в разделе «Работы» */
    var side = document.querySelector(".side");
    var layout = document.querySelector(".works-layout");
    if (side && layout) side.addEventListener("click", function (e) {
      if (!e.target.closest("button")) return;
      layout.classList.remove("p3-flip"); void layout.offsetWidth;
      layout.querySelectorAll(".task, .work-section > h2").forEach(function (el, i) { el.style.setProperty("--d", Math.min(i, 8)); });
      layout.classList.add("p3-flip");
      setTimeout(function () { layout.classList.remove("p3-flip"); }, 1200);
    });
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted && wipe) reveal(); });
})();


/* ===== Игровой скин: подводный фон, пузыри, кнопка «Меню», выбор цвета (синий / бордо) ===== */
(function () {
  if (!document.body || document.body.id === "menuPage") return;
  var root = document.documentElement;
  document.body.classList.add("game");
  root.setAttribute("data-theme", "dark");
  var SKINS = ["persona", "hb", "wine"], NAMES = { persona: "синий", hb: "пульс", wine: "бордо" };
  function skin() { var v = null; try { v = localStorage.getItem("menuStyle"); } catch (e) {} return SKINS.indexOf(v) !== -1 ? v : "persona"; }
  function applySkin(s) {
    if (s === "persona") root.removeAttribute("data-skin"); else root.setAttribute("data-skin", s);
  }
  applySkin(skin());
  window.addEventListener("pageshow", function () { applySkin(skin()); });

  var sea = document.createElement("div"); sea.className = "gsea"; sea.setAttribute("aria-hidden", "true");
  sea.innerHTML = '<div class="grays"></div><canvas></canvas>';
  document.body.insertBefore(sea, document.body.firstChild);

  var titles = [["Главная", "HOME"], ["Практические", "WORKS"], ["Blender", "BLENDER"], ["Figma", "FIGMA"], ["UX/UI", "UX / UI"], ["HTML", "HTML CSS"], ["Отзывы", "REVIEWS"]];
  var word = ""; titles.forEach(function (t) { if (!word && document.title.indexOf(t[0]) !== -1) word = t[1]; });
  if (word) { var g = document.createElement("div"); g.className = "gghost"; g.setAttribute("aria-hidden", "true"); g.textContent = word; g.style.fontSize = Math.min(20, 80 / (word.length * 0.78)) + "vh"; document.body.appendChild(g); }

  var back = document.createElement("a"); back.className = "gback"; back.href = "menu.html"; back.innerHTML = "<b>B</b> Меню";
  document.body.appendChild(back);

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("themeBtn");
    if (btn) {
      var nb = btn.cloneNode(true); btn.parentNode.replaceChild(nb, btn);
      var paint = function () { nb.textContent = "🎨 Цвет: " + NAMES[skin()]; nb.setAttribute("aria-label", "Сменить цвет сайта"); };
      paint();
      window.addEventListener("pageshow", paint);
      nb.addEventListener("click", function () {
        var next = SKINS[(SKINS.indexOf(skin()) + 1) % SKINS.length];
        try { localStorage.setItem("menuStyle", next); } catch (e) {}
        applySkin(next); paint();
      });
    }
  });

  /* пузыри */
  var cv = sea.querySelector("canvas"), cx = cv.getContext("2d"), W, H, bs = [];
  function size() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  size(); window.addEventListener("resize", size);
  for (var n = 0; n < 45; n++) bs.push({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 8, v: .0005 + Math.random() * .0013, w: Math.random() * 6, a: .12 + Math.random() * .3 });
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function frame(t) {
    cx.clearRect(0, 0, W, H);
    bs.forEach(function (b) {
      b.y -= b.v; if (b.y < -0.05) { b.y = 1.05; b.x = Math.random(); }
      var x = b.x * W + Math.sin(t / 900 + b.w) * 12, y = b.y * H;
      cx.beginPath(); cx.arc(x, y, b.r, 0, 6.283);
      cx.strokeStyle = "rgba(255,255,255," + b.a + ")"; cx.lineWidth = 1.4; cx.stroke();
      cx.fillStyle = "rgba(255,255,255," + (b.a * .22) + ")"; cx.fill();
    });
    if (!calm) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* Меню: выбор стрелками, колёсиком, касанием, пузыри, брызги при переходе */
(function () {
  var menu = document.getElementById("menu");
  var lis = Array.prototype.slice.call(menu.children);
  var ghost = document.getElementById("ghost");
  var desc = document.getElementById("desc");
  var splash = document.getElementById("splash");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sel = 0, busy = false;

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-author]").forEach(function (el) { el.textContent = window.SITE.author; });
    document.querySelectorAll("[data-group]").forEach(function (el) { el.textContent = window.SITE.group; });
  });

  /* плашки выбранного пункта: чёрная, белая, красная */
  lis.forEach(function (li, i) {
    var a = li.firstElementChild;
    var svgNS = "http://www.w3.org/2000/svg", sv = document.createElementNS(svgNS, "svg");
    sv.setAttribute("viewBox", "0 0 60 20"); sv.setAttribute("class", "ecg"); sv.setAttribute("aria-hidden", "true");
    [["base", "0,10 16,10 22,10 27,3 32,17 37,6 41,10 60,10"], ["hot", "16,10 22,10 27,3 32,17 37,6 41,10"]].forEach(function (d) {
      var pl = document.createElementNS(svgNS, "polyline"); pl.setAttribute("class", d[0]); pl.setAttribute("points", d[1]); sv.appendChild(pl);
    });
    a.appendChild(sv);
    ["rd", "wh", "bk"].forEach(function (c) { var s = document.createElement("i"); s.className = c; a.insertBefore(s, a.firstChild); });
    a.addEventListener("mouseenter", function () { if (!busy) select(i); });
    a.addEventListener("focus", function () { select(i); });
    a.addEventListener("click", function (e) { e.preventDefault(); if (i === sel) open(); else select(i); });
  });

  function gap() { return Math.min(66, window.innerHeight * 0.092); }
  function layout() {
    var g = gap();
    lis.forEach(function (li, i) {
      var o = i - sel, ao = Math.abs(o);
      var y = o * g + (o === 0 ? 0 : (o > 0 ? 1 : -1) * g * 0.38);
      var x = o === 0 ? -22 : Math.min(ao, 4) * 11;
      var s = o === 0 ? 1.32 : Math.max(0.74, 1 - ao * 0.07);
      li.style.transform = "translate(" + x + "px," + (y - g * 0.5) + "px) scale(" + s + ")";
      li.style.opacity = o === 0 ? 1 : Math.max(0.1, 1 - ao * 0.22);
      li.style.zIndex = 20 - ao;
      li.classList.toggle("sel", o === 0);
      li.firstElementChild.setAttribute("aria-current", o === 0 ? "true" : "false");
    });
  }
  function fitGhost(text) {
    var size = Math.min(window.innerHeight * 0.2, (window.innerHeight * 0.86) / (text.length * 0.78));
    if (window.innerWidth < 760) size *= 0.5;
    ghost.style.fontSize = size + "px";
  }
  function select(i) {
    i = (i + lis.length) % lis.length;
    if (i === sel && ghost.dataset.on) return;
    var changed = i !== sel; sel = i;
    var a = lis[sel].firstElementChild;
    desc.textContent = a.getAttribute("data-desc");
    ghost.textContent = a.getAttribute("data-en");
    fitGhost(ghost.textContent);
    ghost.dataset.on = "1";
    var pn = document.getElementById("hbpanel");
    document.getElementById("hbNum").textContent = ("0" + (sel + 1)).slice(-2);
    document.getElementById("hbMeta").textContent = a.getAttribute("data-meta") || "";
    document.getElementById("hbTitle").textContent = a.textContent;
    document.getElementById("hbDesc").textContent = a.getAttribute("data-desc");
    pn.classList.remove("swap"); void pn.offsetWidth; pn.classList.add("swap");
    if (changed) { ghost.classList.remove("swap"); void ghost.offsetWidth; ghost.classList.add("swap"); }
    layout();
  }

  /* брызги */
  var colors = ["#19d4ff", "#ffffff", "#1a5cff", "#0b2fd6", "#7be9ff"];
  function drops(cls) {
    splash.innerHTML = "";
    for (var i = 0; i < 18; i++) {
      var d = document.createElement("i");
      d.style.left = (Math.random() * 100) + "%"; d.style.top = (Math.random() * 100) + "%";
      d.style.background = colors[i % colors.length];
      d.style.animationDelay = (i * 22) + "ms";
      splash.appendChild(d);
    }
    splash.className = "splash " + cls;
  }
  function open() {
    if (busy) return; busy = true;
    var href = lis[sel].firstElementChild.getAttribute("href");
    if (reduce) { location.href = href; return; }
    drops("on");
    setTimeout(function () { location.href = href; }, 800);
  }
  function back() {
    if (busy) return; busy = true;
    if (reduce) { location.href = "index.html"; return; }
    drops("on");
    setTimeout(function () { location.href = "index.html"; }, 800);
  }

  document.addEventListener("keydown", function (e) {
    if (busy) return;
    var k = e.key;
    if (k === "ArrowDown" || k === "ArrowRight" || k === "s" || k === "S") { e.preventDefault(); select(sel + 1); }
    else if (k === "ArrowUp" || k === "ArrowLeft" || k === "w" || k === "W") { e.preventDefault(); select(sel - 1); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); open(); }
    else if (k === "Escape" || k === "Backspace") { e.preventDefault(); back(); }
    else if (/^[1-6]$/.test(k)) select(+k - 1);
  });
  var wheelLock = 0;
  window.addEventListener("wheel", function (e) {
    var now = Date.now(); if (now - wheelLock < 130 || busy) return; wheelLock = now;
    select(sel + (e.deltaY > 0 ? 1 : -1));
  }, { passive: true });
  var ty = null;
  window.addEventListener("touchstart", function (e) { ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener("touchend", function (e) {
    if (ty === null || busy) return;
    var dy = e.changedTouches[0].clientY - ty; ty = null;
    if (Math.abs(dy) > 45) select(sel + (dy < 0 ? 1 : -1));
  }, { passive: true });
  document.getElementById("btnOk").addEventListener("click", open);
  document.getElementById("hbOpen").addEventListener("click", open);
  document.getElementById("btnBack").addEventListener("click", back);
  window.addEventListener("resize", function () { fitGhost(ghost.textContent); layout(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { busy = false; splash.className = "splash"; } });

  /* переключатель стиля: Persona -> Пульс -> Бордо */
  var STYLES = ["persona", "hb", "wine"], LABELS = { persona: "Persona", hb: "Пульс", wine: "Бордо" };
  var styleBtn = document.getElementById("styleBtn");
  function curStyle() { return document.body.classList.contains("hb") ? "hb" : document.body.classList.contains("wine") ? "wine" : "persona"; }
  function setStyle(name) {
    document.body.classList.toggle("hb", name === "hb");
    document.body.classList.toggle("wine", name === "wine");
    colors = name === "wine" ? ["#c4203f", "#ffffff", "#7a0a22", "#3a0412", "#ff93a6"] : name === "hb" ? ["#4fb3c4", "#e9fbff", "#1c4750", "#07161a", "#a5ecf6"] : ["#19d4ff", "#ffffff", "#1a5cff", "#0b2fd6", "#7be9ff"];
    styleBtn.textContent = "Стиль: " + LABELS[name];
    try { localStorage.setItem("menuStyle", name); } catch (e) {}
  }
  styleBtn.addEventListener("click", function () { setStyle(STYLES[(STYLES.indexOf(curStyle()) + 1) % STYLES.length]); styleBtn.blur(); });
  try { var saved = localStorage.getItem("menuStyle"); if (saved === "hb" || saved === "wine") setStyle(saved); } catch (e) {}

  /* старт: пункты вылетают справа, брызги уходят */
  document.body.classList.add("ready");
  select(0);
  if (!reduce) {
    lis.forEach(function (li, i) { li.style.transition = "none"; var t = li.style.transform; li.style.transform = t + " translateX(120vw)"; li.dataset.t = t; });
    drops("off");
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      lis.forEach(function (li, i) { li.style.transition = "transform .7s cubic-bezier(.2,.9,.3,1.1) " + (0.25 + i * 0.06) + "s, opacity .3s"; li.style.transform = li.dataset.t; });
      setTimeout(function () { lis.forEach(function (li) { li.style.transition = ""; }); }, 1500);
    }); });
    setTimeout(function () { splash.className = "splash"; splash.innerHTML = ""; }, 1000);
  }

  /* пузыри */
  var cv = document.getElementById("bubbles"), cx = cv.getContext("2d"), W, H, bs = [];
  function size() { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; }
  size(); window.addEventListener("resize", size);
  for (var n = 0; n < 70; n++) bs.push({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 9, v: .0006 + Math.random() * .0016, w: Math.random() * 6, a: .15 + Math.random() * .35 });
  function frame(t) {
    cx.clearRect(0, 0, W, H);
    bs.forEach(function (b) {
      b.y -= b.v; if (b.y < -0.05) { b.y = 1.05; b.x = Math.random(); }
      var x = b.x * W + Math.sin(t / 900 + b.w) * 14, y = b.y * H;
      cx.beginPath(); cx.arc(x, y, b.r, 0, 6.283);
      cx.strokeStyle = "rgba(255,255,255," + b.a + ")"; cx.lineWidth = 1.5; cx.stroke();
      cx.fillStyle = "rgba(255,255,255," + (b.a * .25) + ")"; cx.fill();
    });
    if (!reduce) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

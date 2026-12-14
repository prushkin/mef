/* Пасхалка: звёздочка рядом с ником открывает мини-игру «потапай — появятся сердечки и фразы» */
(function () {
  var PHRASES = [
    "Ой... ты нашла мой секрет!", "Хи-хи, щекотно!", "Ещё-ещё~", "Я тут живу за звёздочкой.",
    "Не забудь нажать Ctrl+S!", "Сделала бэкап? Нет? Сделай!", "Ты большая молодец!", "Это портфолио очень красивое.",
    "Пятёрку за сайт поставь, пожалуйста...", "Только не удаляй меня из кода!", "Я считаю твои тапы!",
    "Тебе нравится бордовый цвет?", "Пей воду и не забывай отдыхать.", "Ты уже дошла до проверки форм?",
    "Ай! Не так сильно!", "Вау, у тебя быстрые пальцы!", "Тут нет багов. Почти.", "Это пасхалка. Тсс, никому!"
  ];
  var MILESTONES = {
    10: "10 сердечек! Мы уже друзья~", 25: "25! Ты очень настойчивая!", 50: "50 сердечек! Я так счастлива!",
    100: "100!!! Ты лучшая, это точно!", 200: "200... ты точно не робот?"
  };
  var IDLE = ["Тапни меня~", "Ты где?..", "Не уходи, давай ещё!"];
  var LEVELS = [[0, "Любопытная"], [10, "Знакомая"], [25, "Подруга"], [50, "Лучшая подруга"], [100, "Легенда портфолио"]];
  var HEARTS = ["❤", "💖", "💗", "💕", "💘", "🩷"];
  var IMG = "images/easter.jpg";

  var css = ".egg-star{background:none;border:0;cursor:pointer;font-size:20px;line-height:1;padding:4px 6px;color:#ffd54a;animation:eggPulse 2.4s ease-in-out infinite;text-shadow:0 0 8px currentColor}" +
    ".egg-star:hover{transform:scale(1.35) rotate(20deg)}.egg-star:focus-visible{outline:2px solid #fff;border-radius:6px}" +
    ".logo.has-egg::after{display:none!important}.logo.has-egg{margin-right:0!important;flex:0 0 auto!important}.header-inner .egg-star{margin-left:-4px;margin-right:auto}" +
    ".info .egg-star{position:absolute;right:4px;top:4px;color:#e60026;text-shadow:none;padding:2px 4px}" +
    "@keyframes eggPulse{50%{opacity:.5;text-shadow:0 0 16px currentColor}}" +
    ".egg-ov{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;background:rgba(2,10,60,.82);backdrop-filter:blur(5px);animation:eggFade .25s both;-webkit-tap-highlight-color:transparent}" +
    "html[data-skin=wine] .egg-ov{background:rgba(30,3,12,.86)}" +
    "@keyframes eggFade{from{opacity:0}}" +
    ".egg-box{position:relative;height:min(80vh,calc(92vw*1.166));aspect-ratio:735/857;max-width:92vw;animation:eggPop .45s cubic-bezier(.2,1.3,.4,1) both}" +
    "@keyframes eggPop{from{transform:scale(.6) rotate(-4deg);opacity:0}}" +
    ".egg-char{display:block;width:100%;height:100%;padding:0;border:0;background:#fff;border-radius:18px;overflow:hidden;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;box-shadow:8px 8px 0 rgba(0,0,0,.5)}" +
    ".egg-char img{width:100%;height:100%;display:block;pointer-events:none;-webkit-user-drag:none}" +
    ".egg-char.sq img{animation:eggSq .22s ease}" +
    "@keyframes eggSq{40%{transform:scale(.95,1.04) translateY(2%)}70%{transform:scale(1.03,.97)}}" +
    ".egg-say{position:absolute;left:15%;right:15%;top:4%;height:13%;display:flex;align-items:center;justify-content:center;text-align:center;color:#2a2230;font:800 var(--egg-fs,18px)/1.15 'Segoe UI',Arial,sans-serif;pointer-events:none}" +
    ".egg-say span{display:inline-block;animation:eggSay .3s cubic-bezier(.2,1.4,.4,1) both}" +
    "@keyframes eggSay{from{transform:scale(.6);opacity:0}}" +
    ".egg-hud{position:absolute;left:0;right:0;bottom:-46px;display:flex;align-items:center;gap:10px;color:#fff;font:700 14px 'Segoe UI',sans-serif}" +
    ".egg-hud b{font-size:18px}.egg-bar{flex:1;height:8px;background:rgba(255,255,255,.25);border-radius:6px;overflow:hidden}.egg-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff7a9c,#ff2e4d);transition:width .25s}" +
    ".egg-x{position:absolute;right:-8px;top:-14px;width:36px;height:36px;border-radius:50%;border:2px solid #fff;background:#04115f;color:#fff;font-size:18px;cursor:pointer;z-index:3}" +
    ".egg-h{position:fixed;z-index:100001;pointer-events:none;font-size:var(--s,24px);animation:eggUp 1.3s ease-out forwards}" +
    "@keyframes eggUp{0%{transform:translate(-50%,-50%) scale(.4) rotate(0);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% - var(--dy))) scale(1.2) rotate(var(--r));opacity:0}}" +
    "@media (max-height:520px){.egg-hud{bottom:-40px}}" +
    "@media (prefers-reduced-motion:reduce){.egg-star,.egg-box,.egg-ov{animation:none}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function place() {
    if (document.querySelector(".egg-star")) return;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "egg-star"; btn.setAttribute("aria-label", "Секрет"); btn.title = "✦"; btn.textContent = "✦";
    btn.addEventListener("click", open);
    var logo = document.querySelector(".logo");
    if (logo) { logo.classList.add("has-egg"); logo.insertAdjacentElement("afterend", btn); return; }
    var info = document.querySelector(".info");
    if (info) info.appendChild(btn);
  }

  var count = 0, ov, say, idleTimer, last = 0;
  try { count = 0; } catch (e) {}
  function level(n) { var l = LEVELS[0]; LEVELS.forEach(function (x) { if (n >= x[0]) l = x; }); return l; }
  function next(n) { for (var i = 0; i < LEVELS.length; i++) if (n < LEVELS[i][0]) return LEVELS[i][0]; return null; }

  function open() {
    if (ov) return;
    var best = 0; try { best = +localStorage.getItem("eggBest") || 0; } catch (e) {}
    count = 0;
    ov = document.createElement("div"); ov.className = "egg-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Секретная мини-игра");
    ov.innerHTML = '<div class="egg-box"><button type="button" class="egg-x" aria-label="Закрыть">✕</button>' +
      '<button type="button" class="egg-char" aria-label="Потрогать"><img alt="Нарисованная девочка в шляпке" src="' + IMG + '"></button>' +
      '<div class="egg-say"><span></span></div>' +
      '<div class="egg-hud"><span>♥ <b id="eggN">0</b></span><span id="eggL"></span><div class="egg-bar"><i id="eggB"></i></div><span id="eggBest"></span></div></div>';
    document.body.appendChild(ov);
    say = ov.querySelector(".egg-say span");
    var box = ov.querySelector(".egg-box"), ch = ov.querySelector(".egg-char");
    function fit() { box.parentNode && (ov.querySelector(".egg-say").style.setProperty("--egg-fs", Math.max(11, box.offsetWidth * 0.052) + "px")); }
    fit(); window.addEventListener("resize", fit); ov._fit = fit;
    ov.querySelector("#eggBest").textContent = best ? "рекорд " + best : "";
    ov.querySelector("#eggL").textContent = level(0)[1];
    ch.querySelector("img").addEventListener("error", function () { ch.innerHTML = '<div style="font-size:90px;display:grid;place-items:center;height:100%">💖</div>'; });
    ch.addEventListener("click", function (e) { tap(e, ch); });
    ov.querySelector(".egg-x").addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", onKey);
    speak("Ой... ты нашла мой секрет!");
    last = Date.now();
    idleTimer = setInterval(function () { if (Date.now() - last > 7000) { speak(IDLE[Math.floor(Math.random() * IDLE.length)]); last = Date.now(); } }, 1500);
    ch.focus({ preventScroll: true });
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function close() {
    if (!ov) return;
    var best = 0; try { best = Math.max(+localStorage.getItem("eggBest") || 0, count); localStorage.setItem("eggBest", best); } catch (e) {}
    clearInterval(idleTimer); document.removeEventListener("keydown", onKey); window.removeEventListener("resize", ov._fit);
    ov.remove(); ov = null;
    document.querySelectorAll(".egg-h").forEach(function (h) { h.remove(); });
  }
  function speak(t) { if (!say) return; say.textContent = t; say.style.animation = "none"; void say.offsetWidth; say.style.animation = ""; }

  function tap(e, ch) {
    last = Date.now(); count++;
    var r = ch.getBoundingClientRect();
    var x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    var burst = MILESTONES[count] ? 18 : 3 + Math.floor(Math.random() * 3);
    for (var i = 0; i < burst; i++) heart(x, y);
    ch.classList.remove("sq"); void ch.offsetWidth; ch.classList.add("sq");
    speak(MILESTONES[count] || PHRASES[Math.floor(Math.random() * PHRASES.length)]);
    ov.querySelector("#eggN").textContent = count;
    var lv = level(count), nx = next(count), prev = lv[0];
    ov.querySelector("#eggL").textContent = lv[1];
    ov.querySelector("#eggB").style.width = (nx ? ((count - prev) / (nx - prev)) * 100 : 100) + "%";
    if (navigator.vibrate) { try { navigator.vibrate(12); } catch (er) {} }
  }
  function heart(x, y) {
    var all = document.querySelectorAll(".egg-h"); if (all.length > 60) all[0].remove();
    var h = document.createElement("span"); h.className = "egg-h"; h.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
    h.style.left = x + (Math.random() * 40 - 20) + "px"; h.style.top = y + "px";
    h.style.setProperty("--dx", (Math.random() * 120 - 60) + "px"); h.style.setProperty("--dy", (70 + Math.random() * 110) + "px");
    h.style.setProperty("--r", (Math.random() * 60 - 30) + "deg"); h.style.setProperty("--s", (18 + Math.random() * 18) + "px");
    document.body.appendChild(h);
    setTimeout(function () { h.remove(); }, 1400);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", place); else place();
})();

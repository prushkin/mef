/* Страница «Отзывы»: форма -> база данных, вывод, обработка данных */
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("reviewForm");
  var notice = document.getElementById("formNotice");
  var list = document.getElementById("reviewList");
  var listNotice = document.getElementById("listNotice");
  var stats = document.getElementById("stats");
  var qInput = document.getElementById("q");
  var catSel = document.getElementById("filterCat");
  var sortSel = document.getElementById("sortBy");
  var counter = document.getElementById("msgCounter");
  var msgField = document.getElementById("message");
  var data = [];

  function say(el, type, text) { el.className = "notice " + type; el.textContent = text; el.hidden = false; }

  /* ---------- Форма ---------- */
  msgField.addEventListener("input", function () { counter.textContent = msgField.value.length + " / 500"; });

  function showErrors(errors) {
    ["name", "email", "rating", "category", "message"].forEach(function (f) {
      var input = form.elements[f];
      var err = document.getElementById("err-" + f);
      if (input && input.classList) input.classList.toggle("invalid", !!errors[f]);
      if (err) err.textContent = errors[f] || "";
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = window.validateReview({
      name: form.elements.name.value, email: form.elements.email.value,
      rating: form.elements.rating.value, category: form.elements.category.value,
      message: form.elements.message.value
    });
    showErrors(v.errors);
    if (!v.ok) { say(notice, "error", "Проверьте поля формы: есть ошибки."); return; }

    var btn = form.querySelector("button[type=submit]");
    btn.disabled = true; say(notice, "info", "Отправка…");
    window.DB.create(v.clean).then(function () {
      say(notice, "success", "Спасибо! Отзыв сохранён.");
      form.reset(); counter.textContent = "0 / 500"; showErrors({});
      return load();
    }).catch(function (err) {
      say(notice, "error", "Не удалось сохранить отзыв: " + err.message);
    }).then(function () { btn.disabled = false; });
  });

  /* ---------- Функции обработки данных ---------- */
  // 1. Поиск по тексту и имени
  function searchReviews(arr, q) {
    q = q.toLowerCase().trim();
    return q ? arr.filter(function (r) { return (r.name + " " + r.message).toLowerCase().indexOf(q) !== -1; }) : arr;
  }
  // 2. Фильтр по теме
  function filterByCategory(arr, cat) { return cat === "all" ? arr : arr.filter(function (r) { return r.category === cat; }); }
  // 3. Сортировка
  function sortReviews(arr, mode) {
    var c = arr.slice();
    if (mode === "new") c.sort(function (a, b) { return new Date(b.created_at) - new Date(a.created_at); });
    if (mode === "old") c.sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
    if (mode === "high") c.sort(function (a, b) { return b.rating - a.rating; });
    if (mode === "low") c.sort(function (a, b) { return a.rating - b.rating; });
    return c;
  }
  // 4. Статистика
  function calcStats(arr) {
    var total = arr.length;
    var avg = total ? arr.reduce(function (s, r) { return s + r.rating; }, 0) / total : 0;
    var byCat = {};
    arr.forEach(function (r) { byCat[r.category] = (byCat[r.category] || 0) + 1; });
    return { total: total, avg: avg, byCat: byCat };
  }

  /* ---------- Отображение (карточки создаются циклом) ---------- */
  function renderStats() {
    var s = calcStats(data);
    stats.replaceChildren();
    [["Отзывов", s.total], ["Средняя оценка", s.total ? s.avg.toFixed(1) + " / 5" : "—"],
     ["Тем", Object.keys(s.byCat).length]].forEach(function (p) {
      var box = document.createElement("div"); box.className = "card stat";
      var n = document.createElement("span"); n.className = "num"; n.textContent = p[1];
      var l = document.createElement("span"); l.className = "muted"; l.textContent = p[0];
      box.append(n, l); stats.append(box);
    });
  }

  function render() {
    var res = sortReviews(filterByCategory(searchReviews(data, qInput.value), catSel.value), sortSel.value);
    list.replaceChildren();
    if (!data.length) { say(listNotice, "info", "Пока нет ни одного отзыва. Будьте первым!"); return; }
    if (!res.length) { say(listNotice, "info", "По вашему запросу ничего не найдено."); return; }
    listNotice.hidden = true;
    res.forEach(function (r) {
      var art = document.createElement("article"); art.className = "review";
      var head = document.createElement("header");
      var who = document.createElement("strong"); who.textContent = r.name;
      var st = document.createElement("span"); st.className = "stars"; st.textContent = window.stars(r.rating);
      st.setAttribute("aria-label", "Оценка " + r.rating + " из 5");
      head.append(who, st);
      var meta = document.createElement("div");
      var badge = document.createElement("span"); badge.className = "badge"; badge.textContent = r.category;
      var time = document.createElement("time"); time.textContent = window.formatDate(r.created_at);
      meta.append(badge, time);
      var p = document.createElement("p"); p.textContent = r.message;
      art.append(head, meta, p); list.append(art);
    });
  }

  function load() {
    listNotice.hidden = true;
    return window.DB.listPublic().then(function (rows) {
      data = rows; renderStats(); render();
    }).catch(function (err) {
      data = []; list.replaceChildren(); renderStats();
      say(listNotice, "error", "Не удалось загрузить отзывы: " + err.message);
    });
  }

  [qInput, catSel, sortSel].forEach(function (el) { el.addEventListener("input", render); });
  document.getElementById("reloadBtn").addEventListener("click", load);

  load();
});

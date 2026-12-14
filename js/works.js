/* Страница «Работы»: фильтр по разделам (функция 2), поиск, сворачивание, счётчик */
document.addEventListener("DOMContentLoaded", function () {
  var sections = Array.prototype.slice.call(document.querySelectorAll(".work-section"));
  var tasks = Array.prototype.slice.call(document.querySelectorAll(".task"));
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".side button"));
  var search = document.getElementById("search");
  var empty = document.getElementById("empty");
  var counter = document.getElementById("counter");
  var current = "all";

  function apply() {
    var q = search.value.toLowerCase().trim();
    var shown = 0;
    sections.forEach(function (sec) {
      var inCat = current === "all" || sec.id === current;
      var visibleInSec = 0;
      sec.querySelectorAll(".task").forEach(function (task) {
        var ok = inCat && task.textContent.toLowerCase().indexOf(q) !== -1;
        task.classList.toggle("hidden", !ok);
        if (ok) visibleInSec++;
      });
      sec.classList.toggle("hidden", visibleInSec === 0);
      shown += visibleInSec;
    });
    empty.hidden = shown !== 0;
    counter.textContent = "Показано работ: " + shown + " из " + tasks.length;
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      current = b.getAttribute("data-cat");
      buttons.forEach(function (x) { x.classList.toggle("active", x === b); });
      apply();
    });
  });
  search.addEventListener("input", apply);

  // сворачивание отдельных работ
  tasks.forEach(function (task) {
    var h = task.querySelector("h3");
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "btn btn-outline btn-small toggle-task";
    btn.textContent = "Свернуть";
    btn.setAttribute("aria-expanded", "true");
    btn.addEventListener("click", function () {
      var c = task.classList.toggle("collapsed");
      btn.textContent = c ? "Развернуть" : "Свернуть";
      btn.setAttribute("aria-expanded", String(!c));
    });
    h.prepend(btn);
  });

  // переход по якорю из меню/главной: /works.html#os
  if (location.hash) {
    var target = location.hash.slice(1);
    var b = buttons.filter(function (x) { return x.getAttribute("data-cat") === target; })[0];
    if (b) b.click();
  }
  apply();

  // диаграмма: количество работ по темам (рисуется из данных страницы)
  var chart = document.getElementById("chart");
  var max = Math.max.apply(null, sections.map(function (s) { return s.querySelectorAll(".task").length; }));
  sections.forEach(function (sec) {
    var n = sec.querySelectorAll(".task").length;
    var row = document.createElement("div"); row.className = "bar-row";
    var label = document.createElement("span"); label.className = "bar-label"; label.textContent = sec.querySelector("h2").textContent;
    var track = document.createElement("div"); track.className = "bar-track";
    var fill = document.createElement("div"); fill.className = "bar-fill"; fill.style.width = (n / max * 100) + "%"; fill.textContent = n;
    track.append(fill); row.append(label, track); chart.append(row);
  });
});

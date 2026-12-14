/* Панель владельца: вход, просмотр, добавление, редактирование, удаление */
document.addEventListener("DOMContentLoaded", function () {
  var loginBox = document.getElementById("loginBox");
  var panel = document.getElementById("panel");
  var loginForm = document.getElementById("loginForm");
  var loginNotice = document.getElementById("loginNotice");
  var tbody = document.getElementById("rows");
  var notice = document.getElementById("adminNotice");
  var form = document.getElementById("recordForm");
  var formTitle = document.getElementById("formTitle");
  var cancelBtn = document.getElementById("cancelEdit");
  var editId = null;

  function say(el, type, text) { el.className = "notice " + type; el.textContent = text; el.hidden = false; }

  function fillCategories() {
    var sel = form.elements.category;
    window.CATEGORIES.forEach(function (c) { var o = document.createElement("option"); o.value = c; o.textContent = c; sel.append(o); });
  }

  function refresh() {
    window.DB.adminList().then(function (rows) {
      tbody.replaceChildren();
      if (!rows.length) { say(notice, "info", "Записей нет."); return; }
      notice.hidden = true;
      rows.forEach(function (r) {
        var tr = document.createElement("tr");
        [r.id, r.name, r.email || "—", r.rating, r.category, r.message, window.formatDate(r.created_at)].forEach(function (v) {
          var td = document.createElement("td"); td.textContent = v; tr.append(td);
        });
        var act = document.createElement("td");
        var e = document.createElement("button"); e.className = "btn btn-outline btn-small"; e.textContent = "Изменить";
        e.addEventListener("click", function () { startEdit(r); });
        var d = document.createElement("button"); d.className = "btn btn-danger btn-small"; d.textContent = "Удалить";
        d.addEventListener("click", function () { remove(r); });
        act.append(e, " ", d); tr.append(act); tbody.append(tr);
      });
    }).catch(function (err) {
      say(notice, "error", "Ошибка загрузки: " + err.message);
      if (!window.DB.isAdmin()) showLogin();
    });
  }

  function startEdit(r) {
    editId = r.id;
    form.elements.name.value = r.name; form.elements.email.value = r.email || "";
    form.elements.rating.value = r.rating; form.elements.category.value = r.category;
    form.elements.message.value = r.message;
    formTitle.textContent = "Редактирование записи №" + r.id; cancelBtn.hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
  }
  function resetForm() { editId = null; form.reset(); formTitle.textContent = "Новая запись"; cancelBtn.hidden = true; }
  cancelBtn.addEventListener("click", resetForm);

  function remove(r) {
    if (!confirm("Удалить запись №" + r.id + " (" + r.name + ")?")) return;
    window.DB.adminDelete(r.id).then(function () { say(notice, "success", "Запись удалена."); refresh(); })
      .catch(function (err) { say(notice, "error", "Не удалось удалить: " + err.message); });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = window.validateReview({
      name: form.elements.name.value, email: form.elements.email.value, rating: form.elements.rating.value,
      category: form.elements.category.value, message: form.elements.message.value
    });
    if (!v.ok) { say(notice, "error", Object.keys(v.errors).map(function (k) { return v.errors[k]; }).join("; ")); return; }
    var op = editId === null ? window.DB.adminCreate(v.clean) : window.DB.adminUpdate(editId, v.clean);
    op.then(function () {
      say(notice, "success", editId === null ? "Запись добавлена." : "Запись обновлена.");
      resetForm(); refresh();
    }).catch(function (err) { say(notice, "error", "Ошибка сохранения: " + err.message); });
  });

  function showPanel() { loginBox.hidden = true; panel.hidden = false; refresh(); }
  function showLogin() { loginBox.hidden = false; panel.hidden = true; }

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = loginForm.elements.email.value.trim(), pw = loginForm.elements.password.value;
    if (!pw || (!email)) { say(loginNotice, "error", "Заполните все поля."); return; }
    window.DB.login(email, pw).then(function () { loginForm.reset(); loginNotice.hidden = true; showPanel(); })
      .catch(function (err) { say(loginNotice, "error", err.message); });
  });
  document.getElementById("logoutBtn").addEventListener("click", function () { window.DB.logout(); showLogin(); });

  fillCategories();
  if (window.DB.isAdmin()) showPanel(); else showLogin();
});

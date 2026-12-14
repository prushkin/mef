/* Слой доступа к данным: Supabase (REST). */
(function () {
  var cfg = window.SITE;
  var TOKEN_KEY = "portfolio_admin_token";

  function token() { return sessionStorage.getItem(TOKEN_KEY); }

  function request(path, options, authed) {
    options = options || {};
    if (!cfg.supabaseUrl || !cfg.supabaseKey) return Promise.reject(new Error("База данных не подключена (js/config.js)."));
    var headers = { "apikey": cfg.supabaseKey, "Content-Type": "application/json" };
    var jwt = authed && token() ? token() : (cfg.supabaseKey.indexOf("ey") === 0 ? cfg.supabaseKey : "");
    if (jwt) headers["Authorization"] = "Bearer " + jwt;
    if (options.prefer) headers["Prefer"] = options.prefer;
    return fetch(cfg.supabaseUrl + "/rest/v1/" + path, {
      method: options.method || "GET", headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (res) {
      if (!res.ok) {
        if (authed && res.status === 401) sessionStorage.removeItem(TOKEN_KEY);
        return res.text().then(function (t) { throw new Error("Ошибка сервера (" + res.status + "). " + t.slice(0, 120)); });
      }
      return res.status === 204 || options.prefer === "return=minimal" ? null : res.json();
    });
  }

  var PUBLIC_FIELDS = "id,name,rating,category,message,created_at";

  window.DB = {
    /* ---- публичная часть (без email) ---- */
    listPublic: function () { return request("reviews_public?select=" + PUBLIC_FIELDS + "&order=created_at.desc"); },
    create: function (rec) { return request("reviews", { method: "POST", body: rec, prefer: "return=minimal" }); },

    /* ---- панель владельца ---- */
    isAdmin: function () { return !!token(); },
    login: function (email, password) {
      if (!cfg.supabaseUrl || !cfg.supabaseKey) return Promise.reject(new Error("База данных не подключена (js/config.js)."));
      return fetch(cfg.supabaseUrl + "/auth/v1/token?grant_type=password", {
        method: "POST",
        headers: { "apikey": cfg.supabaseKey, "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password })
      }).then(function (res) {
        if (!res.ok) throw new Error("Неверный email или пароль");
        return res.json();
      }).then(function (data) {
        sessionStorage.setItem(TOKEN_KEY, data.access_token);
        return request("admins?select=user_id", {}, true).then(function (rows) {
          if (!rows.length) { sessionStorage.removeItem(TOKEN_KEY); throw new Error("У этого пользователя нет прав владельца."); }
        });
      });
    },
    logout: function () { sessionStorage.removeItem(TOKEN_KEY); },
    adminList: function () {
      if (!token()) return Promise.reject(new Error("Нет доступа"));
      return request("reviews?select=*&order=created_at.desc", {}, true);
    },
    adminCreate: function (rec) { return request("reviews", { method: "POST", body: rec, prefer: "return=minimal" }, true); },
    adminUpdate: function (id, fields) { return request("reviews?id=eq." + encodeURIComponent(id), { method: "PATCH", body: fields, prefer: "return=minimal" }, true); },
    adminDelete: function (id) { return request("reviews?id=eq." + encodeURIComponent(id), { method: "DELETE", prefer: "return=minimal" }, true); }
  };
})();

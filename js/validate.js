/* Проверка данных отзыва (используется на странице отзывов и в админке) */
window.CATEGORIES = ["Дизайн", "Содержание", "Blender", "Figma", "Другое"];

window.validateReview = function (data) {
  var errors = {};
  var name = (data.name || "").trim();
  var email = (data.email || "").trim();
  var message = (data.message || "").trim();
  var rating = Number(data.rating);

  if (name.length < 2 || name.length > 50) errors.name = "Имя: от 2 до 50 символов";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "Введите корректный email или оставьте поле пустым";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Выберите оценку от 1 до 5";
  if (window.CATEGORIES.indexOf(data.category) === -1) errors.category = "Выберите тему отзыва";
  if (message.length < 10 || message.length > 500) errors.message = "Сообщение: от 10 до 500 символов";

  return {
    errors: errors,
    ok: Object.keys(errors).length === 0,
    clean: { name: name, email: email || null, rating: rating, category: data.category, message: message }
  };
};

window.stars = function (n) { return "★".repeat(n) + "☆".repeat(5 - n); };
window.formatDate = function (iso) {
  var d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
};

// Скрипт сайту «Золотий ключик»
document.addEventListener('DOMContentLoaded', () => {
  // Поточний рік у футері
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Мобільне меню
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Форма запису (демо без сервера)
  const form = document.getElementById('booking-form');
  if (form) {
    const date = document.getElementById('date');
    if (date) date.min = new Date().toISOString().slice(0, 10);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = new FormData(form);
      document.getElementById('form-note').textContent =
        `Дякуємо, ${d.get('name')}! Запис: ${d.get('service')}, ${d.get('date')} о ${d.get('time')}. Ми зателефонуємо для підтвердження.`;
      form.reset();
    });
  }
});

// Скрипт сайту «Золотий ключик»: меню, форма запису
document.addEventListener('DOMContentLoaded', () => {
  // Поточний рік у футері
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ----- Адаптивне (бургер) меню -----
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    const setMenu = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    };
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    });
    // при переході на широкий екран меню завжди видиме
    window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  // ----- Форма запису: HTML5-валідація + стилізовані повідомлення -----
  const form = document.getElementById('booking-form');
  if (form) {
    const note = document.getElementById('form-note');
    const date = document.getElementById('date');
    if (date) date.min = new Date().toISOString().slice(0, 10);   // не можна обрати минулу дату

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      note.className = 'form__note';
      if (!form.checkValidity()) {
        form.classList.add('was-validated');                      // показуємо помилки (CSS)
        form.querySelector(':invalid').focus();
        note.textContent = 'Перевірте виділені поля.';
        note.classList.add('is-error');
        return;
      }
      const d = new FormData(form);
      note.textContent = `Дякуємо, ${d.get('name')}! Запис: ${d.get('service')}, ${d.get('date')} о ${d.get('time')}. Ми зателефонуємо для підтвердження.`;
      note.classList.add('is-success');
      form.classList.remove('was-validated');
      form.reset();
    });
  }
});

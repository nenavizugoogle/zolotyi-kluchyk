/* ==========================================================================
   main.js — скрипт сайту «Золотий ключик» (Лабораторна робота 4)
   Підключено на всіх сторінках: <script src="./js/main.js"></script>

   Зміст:
   0. Допоміжні функції та localStorage
   1. Робота з DOM: зміна стилів, додавання елементів
   2. Динамічний контент: дата у футері, акордеон «Показати більше»
   3. Події: тема, підсвітка меню, клавіші ↑/↓, бургер-меню
   4. Форми: подія submit, власна валідація, повідомлення
   5. LocalStorage: ім’я користувача (тема й розмір шрифту — у розділі 3)
   ========================================================================== */
'use strict';

/* ---------- 0. Допоміжні функції ---------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

// Безпечна робота з localStorage (у приватному режимі він може бути недоступний)
const storage = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ігноруємо */ } },
  remove(key) { try { localStorage.removeItem(key); } catch (e) { /* ігноруємо */ } }
};

/* ==========================================================================
   1. РОБОТА З DOM
   ========================================================================== */

// 1.1 Знаходимо всі елементи з класом .lead і змінюємо їм стиль
function styleLeadParagraphs() {
  $$('.lead').forEach((p) => {
    p.style.borderLeft = '4px solid #D4AF37';
    p.style.paddingLeft = '14px';
    p.style.fontStyle = 'italic';
  });
}

// 1.2 Додаємо новий елемент у кінець <main> (createElement + append)
function appendNoteToMain() {
  const main = $('main');
  if (!main) return;

  const section = document.createElement('section');
  section.className = 'section';
  section.setAttribute('aria-label', 'Графік роботи');

  const container = document.createElement('div');
  container.className = 'container';

  const note = document.createElement('p');
  note.className = 'main-note';
  note.textContent = 'Працюємо щодня: Пн–Пт 09:00–20:00, Сб–Нд 10:00–18:00. Чекаємо на вас!';

  container.append(note);
  section.append(container);
  main.append(section);
}

/* ==========================================================================
   2. ДИНАМІЧНИЙ КОНТЕНТ
   ========================================================================== */

// 2.1 Поточна дата й час у футері (оновлюється кожні 30 с)
function initDate() {
  const today = $('#today');
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();
  if (!today) return;

  const render = () => {
    const now = new Date();
    const date = now.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const time = now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
    today.textContent = `${date}, ${time}`;
  };
  render();
  setInterval(render, 30000);
}

// 2.2 Акордеон: кнопки «Показати більше» та питання FAQ розкривають приховані блоки
function initAccordion() {
  $$('.accordion__btn').forEach((button) => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    if (!panel) return;

    button.addEventListener('click', () => {
      const willOpen = panel.hidden;               // якщо блок прихований — відкриваємо
      panel.hidden = !willOpen;
      button.setAttribute('aria-expanded', String(willOpen));
      // для кнопок із підписами «Показати більше» / «Сховати»
      if (button.dataset.openLabel) {
        button.textContent = willOpen ? button.dataset.closeLabel : button.dataset.openLabel;
      }
    });
  });
}

/* ==========================================================================
   3. ПОДІЇ ТА ОБРОБНИКИ
   ========================================================================== */

// 3.1 Адаптивне (бургер) меню
function initBurgerMenu() {
  const toggle = $('.nav-toggle');
  const nav = $('#site-nav');
  if (!toggle || !nav) return;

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
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}

// 3.2 Кнопка «Змінити тему»: перемикає клас dark-theme і зберігає вибір у localStorage
function initTheme() {
  const button = $('#theme-toggle');
  const apply = (dark) => {
    document.body.classList.toggle('dark-theme', dark);
    if (button) button.setAttribute('aria-pressed', String(dark));
  };

  const saved = storage.get('theme');                                      // 'dark' | 'light' | null
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  apply(saved ? saved === 'dark' : prefersDark);

  if (button) {
    button.addEventListener('click', () => {
      const dark = !document.body.classList.contains('dark-theme');
      apply(dark);
      storage.set('theme', dark ? 'dark' : 'light');
    });
  }
}

// 3.3 Підсвітка пунктів меню при наведенні миші — тільки JS-класами (не CSS :hover)
function initNavHighlight() {
  $$('.site-nav ul').forEach((list) => {
    $$('a', list).forEach((link) => {
      const on = () => { link.classList.add('is-hovered'); list.classList.add('has-hover'); };
      const off = () => { link.classList.remove('is-hovered'); list.classList.remove('has-hover'); };
      link.addEventListener('mouseenter', on);
      link.addEventListener('mouseleave', off);
      link.addEventListener('focus', on);        // те саме для навігації з клавіатури
      link.addEventListener('blur', off);
    });
  });
}

// 3.4 Клавіші ArrowUp / ArrowDown змінюють розмір шрифту сторінки (0 — скинути)
function initFontSizeKeys() {
  const DEFAULT = 16, MIN = 12, MAX = 24, STEP = 1;
  let size = parseInt(storage.get('fontSize'), 10) || DEFAULT;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;
  const showToast = (text) => {
    toast.textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-visible'), 1600);
  };

  const apply = (value, announce) => {
    size = Math.min(MAX, Math.max(MIN, value));
    document.documentElement.style.fontSize = size + 'px';
    storage.set('fontSize', String(size));
    if (announce) showToast(`Розмір шрифту: ${size} px`);
  };
  apply(size, false);

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // не заважаємо вводу в полях форм і роботі зі списками
    if (e.target.closest('input, select, textarea, [contenteditable="true"]')) return;

    if (e.key === 'ArrowUp') { e.preventDefault(); apply(size + STEP, true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); apply(size - STEP, true); }
    else if (e.key === '0') { apply(DEFAULT, true); }
  });
}

/* ==========================================================================
   4. ФОРМИ: submit + власна валідація
   ========================================================================== */

// Правила: функція повертає true, якщо значення коректне, або текст помилки
const todayISO = () => new Date().toISOString().slice(0, 10);
const RULES = {
  name: (v) => v.trim().length >= 3 || 'Ім’я має містити щонайменше 3 символи',
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Введіть коректну пошту з @ і доменом, наприклад name@example.com',
  phone: (v) => /^\+?[0-9\s()\-]{10,18}$/.test(v.trim()) || 'Введіть коректний номер, наприклад +380 44 123 45 67',
  message: (v) => v.trim().length >= 10 || 'Повідомлення має містити щонайменше 10 символів',
  service: (v) => v !== '' || 'Оберіть послугу зі списку',
  master: (v) => v !== '' || 'Оберіть майстра',
  date: (v) => !v ? 'Оберіть дату' : (v < todayISO() ? 'Дата не може бути в минулому' : true),
  time: (v) => !v ? 'Оберіть час' : ((v >= '09:00' && v <= '20:00') || 'Салон працює з 09:00 до 20:00'),
  agree: (v, el) => el.checked || 'Потрібна ваша згода на обробку даних'
};

// Знаходить (або створює) елемент для тексту помилки під полем
function getErrorElement(field) {
  const row = field.closest('.form__row') || field.parentElement;
  let error = row.querySelector('.error');
  if (!error) {
    error = document.createElement('small');
    error.className = 'error';
    row.append(error);
  }
  return error;
}

// Перевіряє одне поле: червона рамка + текст помилки під полем
function validateField(field) {
  const rule = RULES[field.name];
  if (!rule) return true;                         // поле без правил (необов’язкове)
  const result = rule(field.value, field);
  const error = getErrorElement(field);

  if (result === true) {
    field.classList.remove('is-invalid');
    field.classList.add('is-valid');
    field.removeAttribute('aria-invalid');
    error.textContent = '';
    error.classList.remove('is-visible');
    return true;
  }
  field.classList.add('is-invalid');
  field.classList.remove('is-valid');
  field.setAttribute('aria-invalid', 'true');
  error.textContent = result;
  error.classList.add('is-visible');
  return false;
}

// Збирає дані форми у вигляді масиву [підпис, значення]
function collectFormData(form) {
  return Array.from(new FormData(form).entries()).map(([name, value]) => {
    const field = form.elements[name];
    const label = field && field.id ? $(`label[for="${field.id}"]`, form) : null;
    return [label ? label.textContent.trim() : name, value];
  });
}

function initForm(form) {
  const note = $('.form__note', form);
  const dateInput = $('input[type="date"]', form);
  if (dateInput) dateInput.min = todayISO();

  // Блок «Надіслані дані»
  const dataList = document.createElement('dl');
  dataList.className = 'form__data';
  dataList.hidden = true;
  dataList.setAttribute('aria-label', 'Надіслані дані');
  note.after(dataList);

  const fields = Array.from(form.elements).filter((el) => RULES[el.name]);

  // Перевірка при виході з поля, а далі «на льоту» (після першої помилки)
  fields.forEach((field) => {
    field.addEventListener('blur', () => { if (field.value !== '' || field.classList.contains('is-invalid')) validateField(field); });
    const live = () => { if (field.classList.contains('is-invalid')) validateField(field); };
    field.addEventListener('input', live);
    field.addEventListener('change', live);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();                       // забороняємо стандартну відправку
    note.className = 'form__note';
    dataList.hidden = true;

    const results = fields.map(validateField);    // перевіряємо всі поля (без раннього виходу)
    if (results.includes(false)) {
      const firstInvalid = fields.find((f) => f.classList.contains('is-invalid'));
      if (firstInvalid) firstInvalid.focus();
      note.textContent = 'Перевірте виділені поля.';
      note.classList.add('is-error');
      return;
    }

    // Успіх: зчитуємо дані, виводимо в консоль і в блок повідомлень
    const data = collectFormData(form);
    console.log('Дані форми «' + (form.id || 'form') + '»:', Object.fromEntries(new FormData(form)));

    dataList.replaceChildren();
    data.forEach(([label, value]) => {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value === 'on' ? 'Так' : (value || '—');
      dataList.append(dt, dd);
    });

    const nameField = form.elements.name;
    if (nameField && nameField.value.trim()) {     // LocalStorage: запам’ятовуємо ім’я
      storage.set('userName', nameField.value.trim());
    }

    form.reset();                                  // очищаємо форму
    fields.forEach((f) => {
      f.classList.remove('is-valid', 'is-invalid');
      f.removeAttribute('aria-invalid');
      getErrorElement(f).classList.remove('is-visible');
    });
    note.textContent = 'Форма успішно надіслана!';
    note.classList.add('is-success');
    dataList.hidden = false;
  });
}

/* ==========================================================================
   5. LOCALSTORAGE: ім’я користувача
   ========================================================================== */
function initUserName() {
  const saved = storage.get('userName');
  if (!saved) return;

  // автозаповнення поля «Ім’я» у формах
  $$('input[name="name"]').forEach((input) => { if (!input.value) input.value = saved; });

  // привітання під шапкою
  const header = $('.site-header');
  if (!header) return;
  const bar = document.createElement('div');
  bar.className = 'greeting';
  const inner = document.createElement('div');
  inner.className = 'container';
  const text = document.createElement('span');
  text.textContent = `Вітаємо знову, ${saved}!`;
  const forget = document.createElement('button');
  forget.type = 'button';
  forget.textContent = 'Забути ім’я';
  forget.addEventListener('click', () => {
    storage.remove('userName');
    bar.remove();
    $$('input[name="name"]').forEach((input) => { if (input.value === saved) input.value = ''; });
  });
  inner.append(text, forget);
  bar.append(inner);
  header.after(bar);
}

/* ---------- Запуск ---------- */
document.addEventListener('DOMContentLoaded', () => {
  styleLeadParagraphs();
  appendNoteToMain();
  initDate();
  initAccordion();
  initBurgerMenu();
  initTheme();
  initNavHighlight();
  initFontSizeKeys();
  $$('form.form').forEach(initForm);
  initUserName();
});

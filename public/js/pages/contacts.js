import { BUDGETS, SERVICES } from '../data.js';
import { request } from '../utils.js';
import { setMeta } from '../ui.js';

// Те же правила, что и на сервере
const rules = {
  name: (v) => (v.trim() ? '' : 'Укажите имя'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Введите email вида name@mail.com'),
  service: (v) => (v ? '' : 'Выберите услугу'),
  budget: (v) => (v ? '' : 'Выберите бюджет'),
  message: (v) => (v.trim().length >= 10 ? '' : 'Опишите задачу (не менее 10 символов)'),
  consent: (v, input) => (input.checked ? '' : 'Нужно согласие на обработку данных'),
};

const options = (list, selected) =>
  ['<option value="">Выберите…</option>', ...list.map((v) => `<option ${v === selected ? 'selected' : ''}>${v}</option>`)].join('');

const field = (name, label, control) => `
  <div><label class="field">${label}${control}</label><p class="error" id="${name}-error"></p></div>`;

export function contacts(view) {
  setMeta('Контакты', 'Адрес, контакты и форма заявки на проект.');
  const service = new URLSearchParams(location.search).get('service');

  view.innerHTML = `
    <section class="section"><div class="wrap two">
      <div>
        <h1 class="page-title">Контакты</h1>
        <p>hello@myatylist.example<br>+7 (700) 000-00-00<br>г. Примерск, ул. Бумажная, 12<br>Пн–Пт, 10:00–19:00</p>
        <img class="cover" src="/img/map.webp" alt="Схема проезда: студия на ул. Бумажной" width="1200" height="500">
      </div>
      <form class="card form" id="form" novalidate>
        <h2 style="font-size:28px;margin:0">Заявка на проект</h2>
        ${field('name', 'Имя *', '<input name="name" autocomplete="name">')}
        ${field('email', 'Email *', '<input name="email" type="email" autocomplete="email">')}
        ${field('phone', 'Телефон', '<input name="phone" type="tel" autocomplete="tel">')}
        ${field('service', 'Услуга *', `<select name="service">${options(SERVICES.map((s) => s.name), service)}</select>`)}
        ${field('budget', 'Бюджет *', `<select name="budget">${options(BUDGETS)}</select>`)}
        ${field('message', 'Описание задачи *', '<textarea name="message" rows="5"></textarea>')}
        <div><label class="check"><input type="checkbox" name="consent">Согласен на обработку персональных данных</label><p class="error" id="consent-error"></p></div>
        <button class="btn btn--accent">Отправить</button>
        <p class="message" role="status" hidden></p>
      </form>
    </div></section>`;

  const form = view.querySelector('form');
  const button = form.querySelector('button');
  const message = form.querySelector('.message');

  const showError = (name, text) => {
    form.querySelector(`#${name}-error`).textContent = text;
    form.elements[name].setAttribute('aria-invalid', Boolean(text));
    form.elements[name].setAttribute('aria-describedby', `${name}-error`);
  };
  const check = (name) => {
    const input = form.elements[name];
    const text = rules[name](input.value, input);
    showError(name, text);
    return !text;
  };
  const showMessage = (text, ok) => {
    message.textContent = text;
    message.className = `message message--${ok ? 'ok' : 'bad'}`;
    message.hidden = false;
  };

  // Ошибка исчезает, когда поле исправляют
  form.oninput = (event) => {
    const name = event.target.name;
    if (rules[name] && event.target.getAttribute('aria-invalid') === 'true') check(name);
  };

  form.onsubmit = async (event) => {
    event.preventDefault();
    message.hidden = true;
    const invalid = Object.keys(rules).filter((name) => !check(name));
    if (invalid.length) return form.elements[invalid[0]].focus();

    button.disabled = true;
    try {
      await request('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      form.reset();
      form.elements.service.value = '';
      showMessage('Спасибо! Мы свяжемся с вами в течение дня', true);
    } catch (error) {
      // Введённые данные остаются в форме
      if (error.field && rules[error.field]) showError(error.field, error.message);
      showMessage(error.status ? error.message : 'Нет связи с сервером. Попробуйте ещё раз', false);
    } finally {
      button.disabled = false;
    }
  };
}

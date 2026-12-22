import { request } from '../utils.js';
import { api, toast, token } from './core.js';
import { projectsPage } from './projects.js';
import { requestsPage } from './requests.js';

const app = document.querySelector('#app');
const pages = { projects: projectsPage, requests: requestsPage };

function login() {
  app.innerHTML = `
    <form class="login">
      <h1>Вход</h1>
      <label class="field">Email<input name="email" type="email" required autocomplete="username"></label>
      <label class="field">Пароль<input name="password" type="password" required autocomplete="current-password"></label>
      <p class="error" role="alert"></p>
      <button class="btn btn--accent">Войти</button>
      <a href="/">← На сайт</a>
    </form>`;
  app.querySelector('form').onsubmit = async (event) => {
    event.preventDefault();
    const form = event.target;
    try {
      const data = await request('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      token.set(data.token);
      toast('Вы вошли в панель');
      show('projects');
    } catch (error) {
      form.querySelector('.error').textContent = error.message;
    }
  };
}

// Число новых заявок в меню
async function updateBadge() {
  const badge = app.querySelector('.badge');
  const items = await api('/api/requests?status=new');
  if (badge) badge.textContent = items.length;
}

async function show(name) {
  app.innerHTML = `
    <header class="top">
      <strong>Мятый лист · панель</strong>
      <button class="btn btn--small" data-page="projects">Работы</button>
      <button class="btn btn--small" data-page="requests">Заявки <span class="badge">0</span></button>
      <a class="btn btn--small" href="/">Сайт</a>
      <button class="btn btn--small" data-logout>Выйти</button>
    </header>
    <main class="panel"></main>`;
  app.querySelector(`[data-page=${name}]`).setAttribute('aria-current', 'page');
  app.querySelector('.top').onclick = (event) => {
    const button = event.target.closest('button');
    if (button?.dataset.page) show(button.dataset.page);
    if (button?.matches('[data-logout]')) {
      token.clear();
      login();
    }
  };
  try {
    await updateBadge();
    await pages[name](app.querySelector('main'), updateBadge);
  } catch (error) {
    if (error.status !== 401) toast(error.message, true);
  }
}

addEventListener('logout', () => {
  login();
  toast('Сессия истекла, войдите снова', true);
});

token.get() ? show('projects') : login();

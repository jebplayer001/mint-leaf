// Маршрутизация без перезагрузки страницы
import { home } from './pages/home.js';
import { works } from './pages/works.js';
import { project } from './pages/project.js';
import { about, notFound, services } from './pages/static.js';
import { contacts } from './pages/contacts.js';
import { reveal } from './ui.js';

const main = document.querySelector('#main');
const nav = document.querySelector('.nav');
const burger = document.querySelector('.burger');
const routes = { '/': home, '/works': works, '/services': services, '/about': about, '/contacts': contacts };

async function render() {
  const path = location.pathname.replace(/(.)\/$/, '$1');
  const slug = path.match(/^\/works\/([^/]+)$/)?.[1];
  const page = slug ? project : routes[path] ?? notFound;

  // Новый контейнер: поздний ответ старой страницы не испортит новую
  const view = document.createElement('div');
  main.replaceChildren(view);

  nav.querySelectorAll('a:not(.btn)').forEach((a) => {
    const href = a.getAttribute('href');
    const active = href === path || (href === '/works' && Boolean(slug));
    a.toggleAttribute('aria-current', active);
  });
  nav.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');

  await page(view, slug);
  reveal(view);
  if (location.hash) view.querySelector(location.hash)?.scrollIntoView();
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="/"]');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || link.pathname.startsWith('/admin')) return;
  event.preventDefault();
  history.pushState(null, '', link.href);
  scrollTo(0, 0);
  render();
  main.focus({ preventScroll: true });
});

// Ссылка «К содержимому» только переносит фокус
document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

burger.addEventListener('click', () => {
  burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
});
addEventListener('popstate', render);
document.querySelector('#year').textContent = new Date().getFullYear();
render();

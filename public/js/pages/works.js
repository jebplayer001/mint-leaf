import { request } from '../utils.js';
import { card, setMeta, skeletons } from '../ui.js';

const LIMIT = 6;

export async function works(view) {
  setMeta('Работы', 'Портфолио студии: брендинг, веб-дизайн, UI/UX, полиграфия и моушн.');
  let category = new URLSearchParams(location.search).get('category') ?? '';
  let search = '';
  let page = 1;
  let version = 0; // чтобы старые ответы не перетирали новые

  view.innerHTML = `
    <section class="section"><div class="wrap">
      <h1 class="page-title">Работы</h1>
      <div class="toolbar">
        <div class="tabs" role="group" aria-label="Категории"></div>
        <input class="search" type="search" placeholder="Поиск по названию и тегам" aria-label="Поиск">
      </div>
      <div class="grid" aria-live="polite"></div>
      <div class="center"><button class="btn" id="more" hidden>Показать ещё</button></div>
    </div></section>`;

  const grid = view.querySelector('.grid');
  const tabs = view.querySelector('.tabs');
  const more = view.querySelector('#more');

  async function load(append = false) {
    const current = ++version;
    more.hidden = true;
    if (!append) grid.innerHTML = skeletons(LIMIT);
    try {
      const params = new URLSearchParams({ category, q: search, page, limit: LIMIT });
      const data = await request(`/api/projects?${params}`);
      if (current !== version) return;
      const html = data.items.map((p, i) => card(p, append || i > 2)).join('');
      if (append) grid.insertAdjacentHTML('beforeend', html);
      else grid.innerHTML = html || '<p>Ничего не найдено.</p>';
      more.hidden = data.page >= data.pages;
    } catch {
      if (current !== version) return;
      if (append) page -= 1;
      else grid.innerHTML = '';
      grid.insertAdjacentHTML('beforeend', '<p class="retry">Ошибка загрузки. <button class="btn btn--small">Повторить</button></p>');
      grid.querySelector('.retry button').onclick = () => {
        grid.querySelector('.retry').remove();
        if (append) page += 1;
        load(append);
      };
    }
  }

  function drawTabs(categories) {
    const total = categories.reduce((sum, c) => sum + c.count, 0);
    tabs.innerHTML = [{ slug: '', name: 'Все', count: total }, ...categories]
      .map((c) => `<button class="btn btn--small" data-slug="${c.slug}" aria-pressed="${c.slug === category}">${c.name} · ${c.count}</button>`)
      .join('');
  }

  tabs.onclick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    category = button.dataset.slug;
    page = 1;
    history.replaceState(null, '', category ? `/works?category=${category}` : '/works');
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === button));
    load();
  };

  let timer;
  view.querySelector('.search').oninput = (event) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      search = event.target.value;
      page = 1;
      load();
    }, 300);
  };

  more.onclick = () => {
    page += 1;
    load(true);
  };

  load();
  try {
    drawTabs(await request('/api/categories'));
  } catch {
    tabs.textContent = 'Категории не загрузились, обновите страницу.';
  }
}

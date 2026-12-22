import { CATEGORY_NAMES, esc, request } from '../utils.js';
import { card, setMeta } from '../ui.js';
import { notFound } from './static.js';
import { lightbox } from '../lightbox.js';

export async function project(view, slug) {
  view.innerHTML = '<div class="wrap section"><div class="skeleton"></div></div>';
  let item, all;
  try {
    item = await request(`/api/projects/${encodeURIComponent(slug)}`);
    all = (await request('/api/projects?limit=100')).items;
  } catch (error) {
    if (error.status === 404) return notFound(view);
    view.innerHTML = '<div class="wrap section"><p>Ошибка загрузки.</p><button class="btn">Повторить</button></div>';
    view.querySelector('button').onclick = () => project(view, slug);
    return;
  }
  // Пока грузились данные, пользователь мог уйти со страницы
  if (!view.isConnected) return;

  setMeta(item.title, item.shortDescription || item.title);
  const index = all.findIndex((p) => p.id === item.id);
  const prev = all[(index - 1 + all.length) % all.length];
  const next = all[(index + 1) % all.length];
  const related = all.filter((p) => p.category === item.category && p.id !== item.id).slice(0, 3);

  view.innerHTML = `
    <article class="section"><div class="wrap">
      <h1 class="page-title">${esc(item.title)}</h1>
      <div class="meta">
        <span><b>Категория:</b> ${CATEGORY_NAMES[item.category]}</span>
        <span><b>Клиент:</b> ${esc(item.client)}</span>
        <span><b>Год:</b> ${esc(item.year)}</span>
      </div>
      <div class="tabs">${item.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      <img class="cover" src="${esc(item.cover)}" alt="Обложка: ${esc(item.title)}">
      <p class="text">${esc(item.description)}</p>
      <h2 style="margin-top:56px">Галерея</h2>
      <div class="grid gallery">${item.images.map((src, i) => `
        <button data-index="${i}" aria-label="Открыть изображение ${i + 1}">
          <img src="${esc(src)}" alt="${esc(item.title)}, изображение ${i + 1}" loading="lazy">
        </button>`).join('')}</div>
      ${related.length ? `<h2 style="margin-top:72px">Другие работы</h2><div class="grid">${related.map((p) => card(p)).join('')}</div>` : ''}
      <nav class="pager" style="margin-top:56px" aria-label="Соседние работы">
        <a class="btn" href="/works/${esc(prev.slug)}">← Предыдущая</a>
        <a class="btn" href="/works/${esc(next.slug)}">Следующая →</a>
      </nav>
    </div></article>`;

  lightbox(view, item.images, item.title);
}

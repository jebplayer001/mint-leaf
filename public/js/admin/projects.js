import { CATEGORY_NAMES, esc } from '../utils.js';
import { api, toast } from './core.js';
import { projectForm } from './project-form.js';

export async function projectsPage(root) {
  root.innerHTML = `
    <div class="bar">
      <input type="search" placeholder="Поиск по названию и тегам" aria-label="Поиск">
      <button class="btn btn--accent" data-add>Добавить работу</button>
    </div>
    <table>
      <thead><tr><th>Обложка</th><th>Название</th><th>Категория</th><th>Год</th><th>На главной</th><th>Действия</th></tr></thead>
      <tbody></tbody>
    </table>`;
  const search = root.querySelector('input');
  let items = [];
  let version = 0;

  // Сервер отдаёт до 100 работ за раз, поэтому читаем все страницы
  async function load() {
    const current = ++version;
    const result = [];
    for (let page = 1, pages = 1; page <= pages; page++) {
      const data = await api(`/api/projects?limit=100&page=${page}&q=${encodeURIComponent(search.value)}`);
      pages = data.pages;
      result.push(...data.items);
    }
    if (current !== version) return;
    items = result;
    root.querySelector('tbody').innerHTML = items.map((p) => `
      <tr>
        <td data-label="Обложка"><img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy"></td>
        <td data-label="Название">${esc(p.title)}</td>
        <td data-label="Категория">${CATEGORY_NAMES[p.category]}</td>
        <td data-label="Год">${esc(p.year)}</td>
        <td data-label="На главной">${p.isFeatured ? 'Да' : 'Нет'}</td>
        <td data-label="Действия">
          <button class="btn btn--small" data-edit="${p.id}">Изменить</button>
          <button class="btn btn--small" data-delete="${p.id}">Удалить</button>
        </td>
      </tr>`).join('') || '<tr><td>Ничего не найдено</td></tr>';
  }

  const reload = () => load().catch((error) => toast(error.message, true));

  search.oninput = reload;
  root.onclick = async (event) => {
    const { add, edit, delete: remove } = event.target.dataset;
    if (add !== undefined) projectForm(null, reload);
    if (edit) projectForm(items.find((p) => p.id === Number(edit)), reload);
    if (remove && confirm('Удалить работу?')) {
      try {
        await api(`/api/projects/${remove}`, 'DELETE');
        toast('Работа удалена');
        await load();
      } catch (error) {
        toast(error.message, true);
      }
    }
  };
  await load();
}

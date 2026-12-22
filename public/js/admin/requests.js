import { esc } from '../utils.js';
import { api, modal, toast } from './core.js';

const STATUSES = { new: 'Новая', in_progress: 'В работе', done: 'Завершена' };
const date = (iso) => new Date(iso).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
const statusOptions = (selected) =>
  Object.entries(STATUSES).map(([v, name]) => `<option value="${v}" ${v === selected ? 'selected' : ''}>${name}</option>`).join('');

export async function requestsPage(root, updateBadge) {
  root.innerHTML = `
    <div class="bar">
      <select aria-label="Фильтр по статусу"><option value="">Все статусы</option>${statusOptions()}</select>
    </div>
    <table>
      <thead><tr><th>Дата</th><th>Имя</th><th>Email</th><th>Услуга</th><th>Бюджет</th><th>Статус</th><th></th></tr></thead>
      <tbody></tbody>
    </table>`;
  const filter = root.querySelector('select');
  let items = [];

  async function load() {
    items = await api(`/api/requests?status=${filter.value}`);
    root.querySelector('tbody').innerHTML = items.map((r) => `
      <tr>
        <td data-label="Дата">${date(r.createdAt)}</td>
        <td data-label="Имя">${esc(r.name)}</td>
        <td data-label="Email">${esc(r.email)}</td>
        <td data-label="Услуга">${esc(r.service)}</td>
        <td data-label="Бюджет">${esc(r.budget)}</td>
        <td data-label="Статус">${STATUSES[r.status]}</td>
        <td><button class="btn btn--small" data-open="${r.id}">Открыть</button></td>
      </tr>`).join('') || '<tr><td>Заявок нет</td></tr>';
    await updateBadge();
  }

  function open(r) {
    const dialog = modal(`
      <div class="form">
        <h2>Заявка №${r.id}</h2>
        <p>${date(r.createdAt)}<br><b>${esc(r.name)}</b><br>${esc(r.email)}<br>${esc(r.phone) || 'телефон не указан'}<br>
          ${esc(r.service)} · ${esc(r.budget)}</p>
        <p class="pre">${esc(r.message)}</p>
        <label class="field">Статус<select>${statusOptions(r.status)}</select></label>
        <div class="actions">
          <button class="btn" data-delete>Удалить</button>
          <button class="btn" data-close>Закрыть</button>
        </div>
      </div>`);
    const run = async (action, message) => {
      try {
        await action();
        dialog.close();
        toast(message);
        await load();
      } catch (error) {
        toast(error.message, true);
      }
    };
    dialog.querySelector('select').onchange = (event) =>
      run(() => api(`/api/requests/${r.id}`, 'PATCH', { status: event.target.value }), 'Статус изменён');
    dialog.querySelector('[data-delete]').onclick = () =>
      confirm('Удалить заявку?') && run(() => api(`/api/requests/${r.id}`, 'DELETE'), 'Заявка удалена');
  }

  filter.onchange = () => load().catch((error) => toast(error.message, true));
  // Клик по строке открывает полный текст
  root.querySelector('tbody').onclick = (event) => {
    const id = event.target.closest('tr')?.querySelector('[data-open]')?.dataset.open;
    if (id) open(items.find((r) => r.id === Number(id)));
  };
  await load();
}

// Запросы с токеном, уведомления и модальные окна
import { request } from '../utils.js';

export const token = {
  get: () => localStorage.getItem('token'),
  set: (value) => localStorage.setItem('token', value),
  clear: () => localStorage.removeItem('token'),
};

export async function api(url, method = 'GET', body) {
  const headers = { Authorization: `Bearer ${token.get()}` };
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  try {
    return await request(url, { method, headers, body: isForm || !body ? body : JSON.stringify(body) });
  } catch (error) {
    // Токен истёк или неверен: возвращаем на вход
    if (error.status === 401) {
      token.clear();
      dispatchEvent(new Event('logout'));
    }
    throw error;
  }
}

export function toast(text, bad = false) {
  const el = document.createElement('p');
  el.className = bad ? 'toast toast--bad' : 'toast';
  el.textContent = text;
  // Открытое окно перекрывает страницу, поэтому показываем внутри него
  const box = document.querySelector('.toasts') ?? Object.assign(document.createElement('div'), { className: 'toasts' });
  (document.querySelector('dialog[open]') ?? document.body).append(box);
  box.append(el);
  setTimeout(() => el.remove(), 3500);
}

export function modal(html) {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = html;
  document.querySelector('#app').append(dialog);
  dialog.addEventListener('click', (event) => event.target.matches('[data-close]') && dialog.close());
  dialog.addEventListener('close', () => {
    const box = dialog.querySelector('.toasts');
    if (box) document.body.append(box);
    dialog.remove();
  });
  dialog.showModal();
  return dialog;
}

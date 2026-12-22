// Общие функции для сайта и панели

// Защита от XSS: экранируем всё, что вставляем в HTML
export const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.error || 'Ошибка сервера'), { status: res.status, field: data.field });
  }
  return data;
}

export const CATEGORY_NAMES = { branding: 'Брендинг', web: 'Веб-дизайн', uiux: 'UI/UX', print: 'Полиграфия', motion: 'Моушн' };

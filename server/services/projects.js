import { CATEGORIES } from '../config.js';
import { db, nextId, save } from '../db/database.js';
import { HttpError } from './errors.js';

const text = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value.map(text).filter(Boolean) : []);
// Разрешаем только свои картинки и https-ссылки
const isImage = (src) => /^(\/(img|uploads)\/|https:\/\/)/.test(src);

export function findAll({ category, featured, q, page = 1, limit = 9 }) {
  const query = text(q).toLowerCase();
  const items = db.projects
    .filter((p) => !category || p.category === category)
    .filter((p) => featured !== 'true' || p.isFeatured)
    .filter((p) => !query || [p.title, ...p.tags].join(' ').toLowerCase().includes(query))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const size = Math.min(Math.max(parseInt(limit) || 9, 1), 100);
  const current = Math.max(parseInt(page) || 1, 1);
  return {
    items: items.slice((current - 1) * size, current * size),
    total: items.length,
    page: current,
    pages: Math.ceil(items.length / size),
  };
}

export function findBySlug(slug) {
  const project = db.projects.find((p) => p.slug === slug);
  if (!project) throw new HttpError(404, 'Работа не найдена');
  return project;
}

export const categories = () =>
  CATEGORIES.map((c) => ({ ...c, count: db.projects.filter((p) => p.category === c.slug).length }));

function findById(id) {
  const project = db.projects.find((p) => p.id === Number(id));
  if (!project) throw new HttpError(404, 'Работа не найдена');
  return project;
}

// Проверяем и приводим поля к нужным типам
function validate(body = {}, currentId) {
  const data = {
    title: text(body.title),
    slug: text(body.slug),
    category: text(body.category),
    client: text(body.client),
    year: Number(body.year) || new Date().getFullYear(),
    shortDescription: text(body.shortDescription),
    description: text(body.description),
    cover: text(body.cover),
    images: list(body.images),
    tags: list(body.tags),
    isFeatured: body.isFeatured === true,
  };
  if (!data.title) throw new HttpError(400, 'Укажите название', 'title');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.slug)) throw new HttpError(400, 'Slug: латиница, цифры и дефис', 'slug');
  if (!CATEGORIES.some((c) => c.slug === data.category)) throw new HttpError(400, 'Выберите категорию', 'category');
  if (!isImage(data.cover)) throw new HttpError(400, 'Добавьте обложку', 'cover');
  if (!data.images.every(isImage)) throw new HttpError(400, 'Неверный путь изображения', 'images');
  if (data.images.length < 3) throw new HttpError(400, 'Нужно не менее 3 изображений галереи', 'images');
  if (data.shortDescription.length > 150) throw new HttpError(400, 'Не более 150 символов', 'shortDescription');
  if (db.projects.some((p) => p.slug === data.slug && p.id !== currentId)) {
    throw new HttpError(409, 'Такой slug уже занят', 'slug');
  }
  return data;
}

export function create(body) {
  const project = { id: nextId(db.projects), ...validate(body), createdAt: new Date().toISOString() };
  db.projects.push(project);
  save();
  return project;
}

export function update(id, body) {
  const project = findById(id);
  Object.assign(project, validate(body, project.id));
  save();
  return project;
}

export function remove(id) {
  db.projects.splice(db.projects.indexOf(findById(id)), 1);
  save();
}

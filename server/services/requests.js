import { db, nextId, save } from '../db/database.js';
import { HttpError } from './errors.js';

const STATUSES = ['new', 'in_progress', 'done'];
const text = (value, max = 200) => String(value ?? '').trim().slice(0, max);

export function create(body = {}) {
  const data = {
    name: text(body.name),
    email: text(body.email),
    phone: text(body.phone, 40),
    service: text(body.service),
    budget: text(body.budget),
    message: text(body.message, 5000),
  };
  if (!data.name) throw new HttpError(400, 'Укажите имя', 'name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new HttpError(400, 'Неверный формат email', 'email');
  if (data.message.length < 10) throw new HttpError(400, 'Опишите задачу (от 10 символов)', 'message');

  const request = { id: nextId(db.requests), ...data, status: 'new', createdAt: new Date().toISOString() };
  db.requests.push(request);
  save();
  return request;
}

export const findAll = (status) =>
  db.requests.filter((r) => !status || r.status === status).sort((a, b) => b.id - a.id);

function findById(id) {
  const request = db.requests.find((r) => r.id === Number(id));
  if (!request) throw new HttpError(404, 'Заявка не найдена');
  return request;
}

export function setStatus(id, status) {
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Неизвестный статус', 'status');
  const request = findById(id);
  request.status = status;
  save();
  return request;
}

export function remove(id) {
  db.requests.splice(db.requests.indexOf(findById(id)), 1);
  save();
}

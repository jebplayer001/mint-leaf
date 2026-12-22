import express, { Router } from 'express';
import * as auth from '../controllers/auth.js';
import * as projects from '../controllers/projects.js';
import * as requests from '../controllers/requests.js';
import { rateLimit, requireAdmin } from './middleware.js';

export const api = Router();
const json = express.json({ limit: '200kb' });
const file = express.raw({ type: 'multipart/form-data', limit: '6mb' });

// Публичные маршруты
api.get('/projects', projects.list);
api.get('/projects/:slug', projects.one);
api.get('/categories', projects.categories);
api.post('/requests', rateLimit(5), json, requests.create);
api.post('/auth/login', rateLimit(10), json, auth.login);

// Только для администратора
api.post('/projects', requireAdmin, json, projects.create);
api.put('/projects/:id', requireAdmin, json, projects.update);
api.delete('/projects/:id', requireAdmin, projects.remove);
api.post('/upload', requireAdmin, file, auth.upload);
api.get('/requests', requireAdmin, requests.list);
api.patch('/requests/:id', requireAdmin, json, requests.setStatus);
api.delete('/requests/:id', requireAdmin, requests.remove);

api.use((req, res) => res.status(404).json({ error: 'Адрес не найден' }));

// Все ошибки отдаём в JSON
api.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(400).json({ error: 'Слишком большой запрос (файл до 5 МБ)' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Неверный формат запроса' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Ошибка сервера' : err.message, field: err.field });
});

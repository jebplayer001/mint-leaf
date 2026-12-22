import express from 'express';
import path from 'node:path';
import { PORT, PUBLIC_DIR, UPLOAD_DIR } from './config.js';
import { db, initDb } from './db/database.js';
import { api } from './routes/api.js';

initDb();
const app = express();

app.use('/api', api);
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(PUBLIC_DIR, { index: false }));

app.get(['/admin', '/admin/*splat'], (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'admin.html')));

// Остальные адреса обрабатывает фронтенд
const pages = ['/', '/works', '/services', '/about', '/contacts'];
app.use((req, res) => {
  const url = req.path.replace(/(.)\/$/, '$1');
  const found = pages.includes(url) || db.projects.some((p) => url === `/works/${p.slug}`);
  res.status(found ? 200 : 404).sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, () => console.log(`Сайт: http://localhost:${PORT}  Панель: http://localhost:${PORT}/admin`));

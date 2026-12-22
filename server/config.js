import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import path from 'node:path';

export const ROOT = path.join(import.meta.dirname, '..');
const envFile = path.join(ROOT, '.env');

// При первом запуске создаём .env из примера со своим секретом
if (!existsSync(envFile)) {
  copyFileSync(path.join(ROOT, '.env.example'), envFile);
  const secret = randomBytes(32).toString('hex');
  writeFileSync(envFile, readFileSync(envFile, 'utf8').replace('change-this-secret', secret));
  console.log('Создан файл .env (проверьте пароль администратора)');
}
process.loadEnvFile(envFile);

export const PORT = process.env.PORT || 3000;
export const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET);
export const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
export const DB_FILE = path.join(ROOT, 'server/db/db.json');
export const UPLOAD_DIR = path.join(ROOT, 'uploads');
export const PUBLIC_DIR = path.join(ROOT, 'public');

export const CATEGORIES = [
  { slug: 'branding', name: 'Брендинг' },
  { slug: 'web', name: 'Веб-дизайн' },
  { slug: 'uiux', name: 'UI/UX' },
  { slug: 'print', name: 'Полиграфия' },
  { slug: 'motion', name: 'Моушн' },
];

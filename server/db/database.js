// Простое хранилище в JSON-файле
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';
import { ADMIN_EMAIL, ADMIN_PASSWORD, DB_FILE } from '../config.js';
import { seedProjects } from './seed.js';

export let db;

// Пишем во временный файл, чтобы не испортить базу при сбое
export function save() {
  writeFileSync(`${DB_FILE}.tmp`, JSON.stringify(db, null, 2));
  renameSync(`${DB_FILE}.tmp`, DB_FILE);
}

export const nextId = (list) => Math.max(0, ...list.map((item) => item.id)) + 1;

export function initDb() {
  if (existsSync(DB_FILE)) {
    db = JSON.parse(readFileSync(DB_FILE, 'utf8'));
  } else {
    db = { admins: [], projects: seedProjects(), requests: [] };
  }
  // Первый администратор берётся из .env
  if (!db.admins.length) {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('Задайте ADMIN_EMAIL и ADMIN_PASSWORD в .env');
    db.admins.push({ id: 1, email: ADMIN_EMAIL, passwordHash: bcrypt.hashSync(ADMIN_PASSWORD, 10) });
  }
  save();
}

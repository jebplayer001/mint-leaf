import bcrypt from 'bcryptjs';
import { jwtVerify, SignJWT } from 'jose';
import { JWT_SECRET } from '../config.js';
import { db } from '../db/database.js';
import { HttpError } from './errors.js';

export async function login(email, password) {
  const admin = db.admins.find((a) => a.email === email);
  if (!admin || !bcrypt.compareSync(String(password ?? ''), admin.passwordHash)) {
    throw new HttpError(401, 'Неверный email или пароль');
  }
  return new SignJWT({ sub: String(admin.id) })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('8h')
    .sign(JWT_SECRET);
}

export const verify = (token) => jwtVerify(token, JWT_SECRET, { algorithms: ['HS256'] });

import { verify } from '../services/auth.js';
import { HttpError } from '../services/errors.js';

export async function requireAdmin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  try {
    await verify(token);
  } catch {
    throw new HttpError(401, 'Требуется вход');
  }
  next();
}

// Не более max запросов за минуту с одного IP
export function rateLimit(max) {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (hits.get(req.ip) ?? []).filter((time) => now - time < 60_000);
    if (recent.length >= max) throw new HttpError(429, 'Слишком много запросов. Попробуйте через минуту');
    hits.set(req.ip, [...recent, now]);
    next();
  };
}

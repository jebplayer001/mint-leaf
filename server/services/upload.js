import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { UPLOAD_DIR } from '../config.js';
import { HttpError } from './errors.js';

const MAX_SIZE = 5 * 1024 * 1024;

// Тип определяем по первым байтам, а не по имени файла
function detectType(buf) {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return 'png';
  if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

export async function saveImage(body, contentType) {
  // Разбираем multipart встроенными средствами Node
  const form = await new Response(body, { headers: { 'content-type': contentType } })
    .formData()
    .catch(() => null);
  const file = form?.get('file');
  if (!file?.arrayBuffer) throw new HttpError(400, 'Файл не получен', 'file');
  if (file.size > MAX_SIZE) throw new HttpError(400, 'Файл больше 5 МБ', 'file');

  const buf = Buffer.from(await file.arrayBuffer());
  const ext = detectType(buf);
  if (!ext) throw new HttpError(400, 'Разрешены только jpg, png, webp', 'file');

  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buf);
  return `/uploads/${name}`;
}

import { api } from './core.js';

// Уменьшаем большие картинки и переводим в webp до отправки
async function optimize(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', 0.85));
  return blob && blob.size < file.size ? blob : file;
}

export async function upload(file) {
  const form = new FormData();
  form.append('file', await optimize(file), file.name);
  return (await api('/api/upload', 'POST', form)).path;
}

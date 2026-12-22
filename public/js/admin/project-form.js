import { CATEGORY_NAMES, esc } from '../utils.js';
import { api, modal, toast } from './core.js';
import { upload } from './upload.js';

const input = (name, label, value, attrs = '') =>
  `<label class="field">${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;

export function projectForm(project, onSaved) {
  const p = project ?? { year: new Date().getFullYear(), images: [], tags: [], cover: '' };
  let cover = p.cover;
  let images = [...p.images];

  const dialog = modal(`
    <form class="form" novalidate>
      <h2>${project ? 'Изменить работу' : 'Новая работа'}</h2>
      <div class="row">
        ${input('title', 'Название *', p.title)}
        ${input('slug', 'Slug * (латиница и дефис)', p.slug)}
        <label class="field">Категория *<select name="category">${Object.entries(CATEGORY_NAMES)
          .map(([slug, name]) => `<option value="${slug}" ${slug === p.category ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
        ${input('client', 'Клиент', p.client)}
        ${input('year', 'Год', p.year, 'type="number"')}
        ${input('tags', 'Теги через запятую', p.tags.join(', '))}
      </div>
      ${input('shortDescription', 'Краткое описание (до 150)', p.shortDescription, 'maxlength="150"')}
      <label class="field">Описание: задача, решение, результат<textarea name="description" rows="6">${esc(p.description)}</textarea></label>
      <label class="check"><input type="checkbox" name="isFeatured" ${p.isFeatured ? 'checked' : ''}>Показывать на главной</label>
      <label class="field">Обложка *<input type="file" data-upload="cover" accept="image/jpeg,image/png,image/webp"></label>
      <div class="thumbs" id="cover"></div>
      <label class="field">Галерея (не менее 3)<input type="file" data-upload="images" accept="image/jpeg,image/png,image/webp" multiple></label>
      <div class="thumbs" id="images"></div>
      <p class="error" role="alert"></p>
      <div class="actions">
        <button class="btn btn--accent">Сохранить</button>
        <button class="btn" type="button" data-close>Отмена</button>
      </div>
    </form>`);

  const form = dialog.querySelector('form');
  const save = form.querySelector('.btn--accent');

  const thumb = (src, i) => `
    <figure><img src="${esc(src)}" alt="Предпросмотр">
    <button type="button" data-remove="${i}" aria-label="Убрать изображение">✕</button></figure>`;
  function preview() {
    form.querySelector('#cover').innerHTML = cover ? thumb(cover, 'cover') : '';
    form.querySelector('#images').innerHTML = images.map(thumb).join('');
  }
  preview();

  form.onclick = (event) => {
    const { remove } = event.target.dataset;
    if (remove === undefined) return;
    if (remove === 'cover') cover = '';
    else images.splice(Number(remove), 1);
    preview();
  };

  form.onchange = async (event) => {
    const { upload: target } = event.target.dataset;
    if (!target) return;
    save.disabled = true;
    try {
      for (const file of event.target.files) {
        const path = await upload(file);
        if (target === 'cover') cover = path;
        else images.push(path);
        preview();
      }
      toast('Изображения загружены');
    } catch (error) {
      toast(error.message, true);
    }
    event.target.value = '';
    save.disabled = false;
  };

  form.onsubmit = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    Object.assign(data, {
      cover,
      images,
      tags: data.tags.split(',').map((t) => t.trim()).filter(Boolean),
      isFeatured: form.elements.isFeatured.checked,
    });
    save.disabled = true;
    try {
      await api(project ? `/api/projects/${project.id}` : '/api/projects', project ? 'PUT' : 'POST', data);
      dialog.close();
      toast('Работа сохранена');
      onSaved();
    } catch (error) {
      form.querySelector('.error').textContent = error.message;
      toast(error.message, true);
      save.disabled = false;
    }
  };
}

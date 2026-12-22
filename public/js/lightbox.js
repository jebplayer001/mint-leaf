// Просмотр галереи на весь экран. <dialog> сам закрывается по Esc
import { esc } from './utils.js';

export function lightbox(view, images, title) {
  view.insertAdjacentHTML('beforeend', `
    <dialog class="lightbox" aria-label="Просмотр изображений">
      <button class="close" aria-label="Закрыть">✕</button>
      <button data-step="-1" aria-label="Назад">←</button>
      <img alt="">
      <button data-step="1" aria-label="Вперёд">→</button>
    </dialog>`);
  const dialog = view.querySelector('dialog');
  const img = dialog.querySelector('img');
  let index = 0;

  const show = (i) => {
    index = (i + images.length) % images.length;
    img.src = images[index];
    img.alt = `${title}, изображение ${index + 1}`;
  };

  view.querySelector('.gallery').onclick = (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    show(Number(button.dataset.index));
    dialog.showModal();
  };
  dialog.onclick = (event) => {
    const step = event.target.dataset.step;
    if (step) show(index + Number(step));
    else if (event.target === dialog || event.target.classList.contains('close')) dialog.close();
  };
  dialog.onkeydown = (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  };
}

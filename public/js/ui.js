// Повторяющиеся блоки и эффекты
import { CATEGORY_NAMES, esc } from './utils.js';

export const card = (p, lazy = true) => `
  <a class="card tile" href="/works/${esc(p.slug)}">
    <div class="tile__image">
      <img src="${esc(p.cover)}" alt="${esc(p.title)}" width="1200" height="900" ${lazy ? 'loading="lazy"' : ''}>
      <span>${esc(p.shortDescription)}</span>
    </div>
    <div class="card__body"><h3>${esc(p.title)}</h3><p class="muted">${CATEGORY_NAMES[p.category]}</p></div>
  </a>`;

export const skeletons = (n) => '<div class="skeleton"></div>'.repeat(n);

export const cta = () => `
  <section class="section section--dark cta reveal"><div class="wrap">
    <h2>Есть идея? Давайте развернём её</h2>
    <a class="btn btn--accent" href="/contacts#form">Обсудить проект</a>
  </div></section>`;

export function setMeta(title, description) {
  document.title = `${title} — Мятый лист`;
  document.querySelector('meta[name=description]').content = description;
}

// Плавное появление блоков и «набегающие» числа
const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.classList.add('visible');
    target.querySelectorAll('[data-count]').forEach(countUp);
    observer.unobserve(target);
  }
}, { threshold: 0.15 });

export const reveal = (root) => root.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

function countUp(el) {
  const start = performance.now();
  const step = (now) => {
    const progress = Math.max(0, Math.min((now - start) / 1400, 1));
    el.textContent = Math.round(el.dataset.count * progress);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

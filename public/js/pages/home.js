import { SERVICES, STAGES } from '../data.js';
import { request } from '../utils.js';
import { card, cta, reveal, setMeta, skeletons } from '../ui.js';

export function home(view) {
  setMeta('Дизайн-студия', 'Брендинг, сайты, интерфейсы и полиграфия от студии «Мятый лист».');
  view.innerHTML = `
    <section class="hero">
      <div class="blob blob--1"></div><div class="blob blob--2"></div>
      <div class="wrap">
        <h1>Мнём шаблоны.<br><em>Делаем дизайн.</em></h1>
        <p class="lead">Студия «Мятый лист» придумывает бренды, сайты и приложения, у которых есть характер.</p>
        <div class="actions">
          <a class="btn" href="/works">Смотреть работы</a>
          <a class="btn btn--accent" href="/contacts#form">Обсудить проект</a>
        </div>
      </div>
    </section>
    <section class="section"><div class="wrap">
      <h2>Избранные работы</h2>
      <div class="grid" id="featured">${skeletons(3)}</div>
      <div class="center"><a class="btn" href="/works">Всё портфолио</a></div>
    </div></section>
    <section class="section reveal"><div class="wrap">
      <h2>Услуги</h2>
      <div class="grid">${SERVICES.map((s) => `
        <a class="card tile" href="/services"><div class="card__body"><h3>${s.name}</h3><p>${s.text}</p></div></a>`).join('')}</div>
    </div></section>
    <section class="section section--dark reveal"><div class="wrap stats">
      <p><strong><span data-count="120">0</span>+</strong>проектов</p>
      <p><strong data-count="8">0</strong>лет на рынке</p>
      <p><strong data-count="45">0</strong>постоянных клиентов</p>
    </div></section>
    <section class="section reveal"><div class="wrap">
      <h2>Как мы работаем</h2>
      <div class="grid steps">${STAGES.map(([name, text]) => `
        <div class="card"><div class="card__body"><h3>${name}</h3><p>${text}</p></div></div>`).join('')}</div>
    </div></section>
    ${cta()}`;
  reveal(view);
  loadFeatured(view.querySelector('#featured'));
}

async function loadFeatured(box) {
  try {
    const { items } = await request('/api/projects?featured=true&limit=6');
    box.innerHTML = items.map((p) => card(p)).join('') || '<p>Скоро здесь появятся работы.</p>';
  } catch {
    box.innerHTML = '<p>Не удалось загрузить работы. <button class="btn btn--small">Повторить</button></p>';
    box.querySelector('button').onclick = () => loadFeatured(box);
  }
}

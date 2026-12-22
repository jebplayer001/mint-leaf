// Страницы без данных с сервера
import { SERVICES, TEAM } from '../data.js';
import { cta, setMeta } from '../ui.js';

export function services(view) {
  setMeta('Услуги', 'Услуги студии, что в них входит, сроки и цены.');
  view.innerHTML = `
    <section class="section"><div class="wrap">
      <h1 class="page-title">Услуги</h1>
      <div class="grid">${SERVICES.map((s) => `
        <div class="card reveal"><div class="card__body">
          <h2 style="font-size:24px;margin-bottom:8px">${s.name}</h2>
          <p>${s.text}</p>
          <ul>${s.includes.map((i) => `<li>${i}</li>`).join('')}</ul>
          <p class="muted">Срок: ${s.time}</p>
          <p><b>от ${s.price}</b></p>
          <a class="btn btn--accent" href="/contacts?service=${encodeURIComponent(s.name)}#form">Заказать</a>
        </div></div>`).join('')}</div>
    </div></section>`;
}

export function about(view) {
  setMeta('О студии', 'История, подход и команда студии «Мятый лист».');
  view.innerHTML = `
    <section class="section"><div class="wrap two">
      <div>
        <h1 class="page-title">О студии</h1>
        <p class="lead">Всё началось с черновика, который мы чуть не выбросили.</p>
      </div>
      <div>
        <p>В 2018 году два дизайнера сняли маленькую комнату и стали делать афиши для соседних кафе. Одну идею, нарисованную на смятом листе, клиент выбрал из всех. Так появилось название.</p>
        <p style="margin-top:16px">Мы не начинаем с картинок: сначала разбираемся, кому и зачем нужен продукт. Потом быстро пробуем много вариантов и оставляем тот, что решает задачу.</p>
      </div>
    </div></section>
    <section class="section reveal"><div class="wrap">
      <h2>Команда</h2>
      <div class="team">${TEAM.map((p) => `
        <figure class="card">
          <img src="/img/team/${p.photo}.webp" alt="${p.name}" width="600" height="600" loading="lazy">
          <figcaption class="card__body"><h3>${p.name}</h3><p class="muted">${p.role}</p></figcaption>
        </figure>`).join('')}</div>
    </div></section>
    ${cta()}`;
}

export function notFound(view) {
  setMeta('Страница не найдена', 'Такой страницы нет.');
  view.innerHTML = `
    <section class="section cta"><div class="wrap">
      <h1 class="page-title">404</h1>
      <p>Страница не найдена. Похоже, этот лист улетел в корзину.</p>
      <div class="center"><a class="btn btn--accent" href="/">На главную</a></div>
    </div></section>`;
}

# Мятый лист — сайт дизайн-студии

Портфолио вымышленной дизайн-студии: публичный сайт, REST API и панель управления.
Студия, клиенты, работы и команда придуманы. Изображения нарисованы для этого проекта.

## Технологии
- Node.js, Express
- HTML, CSS, JavaScript (без сборки)
- База данных: JSON-файл `server/db/db.json`
- JWT (`jose`), хеширование паролей `bcryptjs`
- Шрифт Montserrat (лицензия OFL)

## Запуск
Нужен Node.js 20.12 или новее.

```bash
npm install   # один раз
npm start
```

- Сайт: http://localhost:3000
- Панель: http://localhost:3000/admin

## Вход в панель
- Email: `admin@example.com`
- Пароль: `change-me-123`

При первом запуске из `.env.example` создаётся `.env` со случайным ключом JWT.
Администратор создаётся из `.env` при создании базы. Чтобы сменить логин или пароль,
измените `.env`, удалите `server/db/db.json` и перезапустите сервер
(работы и заявки при этом сбросятся).

## Структура
```
server/
  routes/       адреса API и проверки доступа
  controllers/  приём запроса и ответ
  services/     бизнес-логика и проверка данных
  db/           работа с JSON-файлом, начальные данные
public/         сайт и панель
uploads/        загруженные изображения
```

## API
Ответы в JSON. Ошибка: `{ "error": "...", "field": "..." }`.

| Метод | Адрес | Назначение | Токен |
|---|---|---|---|
| GET | /api/projects | Список: `category`, `featured=true`, `q`, `page`, `limit` | нет |
| GET | /api/projects/:slug | Одна работа | нет |
| GET | /api/categories | Категории и количество работ | нет |
| POST | /api/requests | Отправить заявку (до 5 в минуту с IP) | нет |
| POST | /api/auth/login | Вход, возвращает JWT на 8 часов (до 10 попыток в минуту) | нет |
| POST | /api/projects | Добавить работу | да |
| PUT | /api/projects/:id | Изменить работу | да |
| DELETE | /api/projects/:id | Удалить работу | да |
| POST | /api/upload | Картинка jpg/png/webp до 5 МБ (поле `file`) | да |
| GET | /api/requests | Заявки, фильтр `status` | да |
| PATCH | /api/requests/:id | Сменить статус: `new`, `in_progress`, `done` | да |
| DELETE | /api/requests/:id | Удалить заявку | да |

Токен передаётся в заголовке `Authorization: Bearer <токен>`.

## Скриншоты
![Главная](docs/home.jpg)
![Портфолио](docs/works.jpg)
![Страница работы](docs/project.jpg)
![Панель управления](docs/admin.jpg)
![Телефон](docs/mobile.jpg)

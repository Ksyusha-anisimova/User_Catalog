# Тестовое задание — каталог пользователей

Одностраничное приложение на React + TypeScript для просмотра пользователей из DummyJSON с поиском и пагинацией.

## Возможности
- Список пользователей с основной информацией (имя, email, телефон, компания, город, аватар).
- Поиск по имени через API `GET /users/search`.
- Пагинация с учетом `total`, `skip`, `limit`.
- Обработка состояний загрузки и ошибок.

## Стек
- React 18, TypeScript, Vite.
- Vitest для тестов.

## Запуск проекта

1. Установить зависимости:

```bash
npm install
```

2. Запустить dev-сервер:

```bash
npm run dev
```

3. Открыть адрес, который выведет Vite

## Тесты

```bash
npm run test
```

## Проверка типов

```bash
npm run typecheck
```

## API
- Документация: https://dummyjson.com/docs/users
- `GET /users?limit=10&skip=0`
- `GET /users/search?q=Emily&limit=10&skip=0`

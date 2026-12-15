# Todo-модуль с полным покрытием тестами

Учебный проект: модуль управления задачами, разработанный по методологии **TDD**
и покрытый unit-тестами на **Jest 30**.

![Таблица покрытия](docs/coverage.png)

## Результаты

| Метрика | Значение |
| --- | --- |
| Функции | 9 по спецификации + 2 бонусные (`filterActive`, `renameTask`) |
| Тесты | 52 passed, 1 снимок |
| Покрытие | 100 % по всем метрикам при пороге 90 % |
| CI | зелёный, `npm ci` + `npm run test:coverage` |

## Что внутри

- Чистые функции работы с задачами (создание, переключение, поиск, подсчёт).
- Асинхронная загрузка задач с изоляцией сети через моки.
- Автосохранение по таймеру.
- Порог покрытия 90 % в `jest.config.js` (не понижен).
- Автоматический прогон тестов в CI (GitHub Actions).

## Реализованные функции

| Функция | Контракт |
| --- | --- |
| `createTask(title)` | `{ title, done: false }`, на пустое название — ошибка |
| `toggleTask(task)` | копия задачи с инвертированным `done` |
| `addTask(tasks, title)` | новый массив с добавленной задачей |
| `removeTask(tasks, title)` | новый массив без задачи с этим названием |
| `findTask(tasks, title)` | задача по названию или `undefined` |
| `countActive(tasks)` | число невыполненных задач |
| `summarizeTasks(tasks)` | `{ total, active, done, titles }` |
| `loadTasks(api)` | async: `api.fetchTitles()` → массив задач, ошибку пробрасывает |
| `scheduleAutosave(storage, tasks, delay = 1000)` | `storage.save(tasks)` через `delay` мс, возвращает id таймера |
| `filterActive(tasks)` *(бонус)* | новый массив только с невыполненными |
| `renameTask(tasks, old, new)` *(бонус)* | переименованная задача, `done` сохраняется |

## Применённые техники тестирования

- Матчеры значений и ошибок (`toEqual`, `toThrow` с обёрткой `() =>`)
- Параметризованные тесты (`test.each` — таблица «плохих» входов)
- Проверка иммутабельности (`not.toBe` + неизменность исходных данных)
- Моки зависимостей (`jest.fn`, `toHaveBeenCalledTimes`)
- Асинхронные тесты (`mockResolvedValue`, `rejects.toThrow`)
- Виртуальное время (`useFakeTimers`, `advanceTimersByTime`, `useRealTimers`)
- Снимки (`toMatchSnapshot` для `summarizeTasks`)
- Порог покрытия (`coverageThreshold` 90 %)

## Структура

```
src/
├── todo.js                 # модуль: 9 функций + 2 бонусные
├── todo.test.js            # 52 теста
└── __snapshots__/          # снимок summarizeTasks
.github/workflows/ci.yml    # CI: npm ci + npm run test:coverage
```

## Запуск

```bash
npm install
npm test              # прогнать тесты
npm run test:coverage # тесты + отчёт о покрытии
```

## Технологии

Jest 30, Babel, ES-модули, GitHub Actions.

---

_Разработано в рамках курса «Основы автоматизированного тестирования на Jest»._

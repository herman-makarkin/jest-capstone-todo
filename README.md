# Todo-модуль с полным покрытием тестами

Учебный портфолио-проект: модуль управления задачами, спроектированный по **TDD**
и покрытый unit-тестами на **Jest 30**.

![Таблица покрытия: 100% по всем метрикам, 52 теста зелёные](docs/coverage.png)

## Результаты

| Метрика                | Значение                                   |
| ---------------------- | ------------------------------------------ |
| Функции спецификации   | 9 из 9 + 2 бонусные (`filterActive`, `renameTask`) |
| Тесты                  | 52 passed, 0 failed, 1 снимок              |
| Покрытие               | **100 %** statements / branches / functions / lines |
| Порог покрытия         | 90 % в `jest.config.js` (не понижен)       |
| CI                     | `npm ci` + `npm run test:coverage` в GitHub Actions |

Логика спроектирована так, чтобы её можно было тестировать изолированно: чистые
функции ничего не меняют на стороне, а единственные две функции, связанные с
внешним миром (`loadTasks`, `scheduleAutosave`), получают API и хранилище
**аргументами** — в тестах они подменяются моками, поэтому тесты не делают
сетевых запросов и не ждут реальных секунд.

## Запуск

```bash
npm install
npm test               # прогнать тесты
npm run test:watch     # тесты в watch-режиме
npm run test:coverage  # тесты + отчёт о покрытии (порог 90%)
```

## Реализованные функции

| Функция                            | Контракт                                                                     |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| `createTask(title)`                | `{ title, done: false }`; на пустое/отсутствующее название — ошибка `Название задачи обязательно` |
| `toggleTask(task)`                 | копия задачи с инвертированным `done`, исходный объект не меняется          |
| `addTask(tasks, title)`            | новый массив с добавленной задачей (внутри — `createTask`)                   |
| `removeTask(tasks, title)`         | новый массив без задачи с этим названием                                      |
| `findTask(tasks, title)`           | задача по названию или `undefined`                                            |
| `countActive(tasks)`               | число невыполненных задач                                                     |
| `summarizeTasks(tasks)`            | `{ total, active, done, titles }`                                             |
| `loadTasks(api)`                   | `async`: `api.fetchTitles()` → массив задач, ошибку сети пробрасывает         |
| `scheduleAutosave(storage, tasks, delay = 1000)` | `setTimeout(() => storage.save(tasks), delay)`, возвращает id таймера |
| `filterActive(tasks)` _(бонус)_    | новый массив только с невыполненными задачами                                 |
| `renameTask(tasks, old, new)` _(бонус)_ | новый массив с переименованной задачей, `done` сохраняется              |

## Применённые техники тестирования

Чек-лист курса и место применения каждой техники:

| Техника                     | Как применена                                                                 |
| --------------------------- | ------------------------------------------------------------------------------ |
| Матчеры значений            | `toEqual` на объект задачи, на массив задач, на отчёт `{ total, active, done, titles }` |
| Проверка ошибок             | `expect(() => createTask(bad)).toThrow("Название задачи обязательно")` — только через обёртку `() =>`, аналогично в `addTask` и `renameTask` |
| Параметризация              | `test.each` с таблицей «плохих» входов для `createTask` и `renameTask`          |
| Иммутабельность             | у `toggleTask`, `addTask`, `removeTask`, `countActive`, `summarizeTasks`, `filterActive`, `renameTask` — проверка `not.toBe` и неизменности исходных данных |
| Мок зависимости             | `loadTasks` с `{ fetchTitles: jest.fn() }`, проверка `toHaveBeenCalledTimes(1)` и `toHaveBeenCalledWith()` |
| Асинхронность               | `mockResolvedValue` + `await`, пустой ответ через `resolves.toEqual`, ошибка сети через `mockRejectedValue` + `rejects.toThrow` |
| Виртуальное время           | `jest.useFakeTimers()` в `beforeEach`, `not.toHaveBeenCalled()` до прокрутки, `advanceTimersByTime(999)` / `(1)`, `toHaveBeenCalledWith(tasks)`, `useRealTimers()` в `afterEach` |
| Отмена таймера              | возврат id проверен на `clearTimeout(timerId)` — сохранение не происходит       |
| Снимки                      | `toMatchSnapshot()` для `summarizeTasks`, файл снимка закоммичен и проверяется в CI |
| Порог покрытия              | `coverageThreshold: 90` по четырём метрикам; фактически — 100 %                 |

Отдельно покрыта ветка параметра по умолчанию: `scheduleAutosave(storage, tasks)`
вызывается без `delay` и проверяется на `999 мс рано / 1000 мс вовремя`, иначе
ветка default-значения осталась бы непокрытой.

## Структура

```
src/
├── todo.js                     # модуль: 9 функций спецификации + 2 бонусные
├── todo.test.js                # 52 теста, сгруппированы по функциям
└── __snapshots__/
    └── todo.test.js.snap       # снимок структуры отчёта
.github/workflows/ci.yml        # CI: npm ci + npm run test:coverage
jest.config.js                  # node-окружение, порог покрытия 90%
```

## Покрытие

100 % по всем четырём метрикам при пороге 90 %:

<details>
<summary>Полный прогон: все 52 теста и таблица покрытия</summary>

![Все тесты зелёные](docs/tests.png)

</details>

## CI

`​.github/workflows/ci.yml` запускается на каждый `push` и `pull_request`:
`actions/checkout@v5`, `actions/setup-node@v6` (Node 22, кэш npm), `npm ci`,
затем `npm run test:coverage`. GitHub Actions экспортирует `CI=true`, поэтому
Jest работает в ci-режиме: закоммиченный снимок сверяется, а не перезаписывается
(проверено локальным прогоном `jest --ci --coverage`). Порог покрытия удерживает
планку качества — падение ниже 90 % красит сборку.

## Технологии

Jest 30, Babel (`@babel/preset-env`), ES-модули, GitHub Actions.

---

_Разработано в рамках курса «Основы автоматизированного тестирования на Jest»._

import {
  createTask,
  toggleTask,
  addTask,
  removeTask,
  findTask,
  countActive,
  summarizeTasks,
  loadTasks,
  scheduleAutosave,
  // бонусные функции
  filterActive,
  renameTask,
} from "./todo";

// ============================================================
// Капстоун курса Jest: модуль управления задачами.
// Тесты написаны ПЕРЕД реализацией (красный → зелёный → рефакторинг).
//
// Карта техник курса по блокам:
//   createTask      → test.each (таблица «плохих» входов) + toThrow
//   toggleTask      → toEqual + иммутабельность
//   addTask         → toEqual на новый массив + иммутабельность + toThrow
//   removeTask      → toEqual + иммутабельность
//   findTask        → toEqual / toBe (тот же объект) / toBeUndefined
//   countActive     → toBe (пустой и смешанный списки)
//   summarizeTasks  → toMatchSnapshot
//   loadTasks       → jest.fn() + mockResolvedValue/mockRejectedValue + await
//   scheduleAutosave→ useFakeTimers + advanceTimersByTime + useRealTimers
// ============================================================

// Небольшой «фикстурный» помощник: собирает задачу с нужным done,
// чтобы тесты не зависели от порядка вызовов чистых функций.
const task = (title, done = false) => ({ title, done });

describe("createTask", () => {
  test("создаёт активную задачу", () => {
    expect(createTask("Хлеб")).toEqual({ title: "Хлеб", done: false });
  });

  // Параметризация: таблица «плохих» входов.
  test.each([
    ["пустая строка", ""],
    ["null", null],
    ["undefined", undefined],
    ["false", false],
    ["0", 0],
  ])("бросает ошибку на входе: %s", (_label, bad) => {
    expect(() => createTask(bad)).toThrow("Название задачи обязательно");
  });
});

describe("toggleTask", () => {
  test("инвертирует done: false → true", () => {
    expect(toggleTask(task("Хлеб", false))).toEqual({ title: "Хлеб", done: true });
  });

  test("инвертирует done: true → false", () => {
    expect(toggleTask(task("Хлеб", true))).toEqual({ title: "Хлеб", done: false });
  });

  test("не мутирует исходную задачу", () => {
    const source = task("Хлеб", false);

    const result = toggleTask(source);

    expect(result).not.toBe(source);
    expect(source).toEqual({ title: "Хлеб", done: false });
  });
});

describe("addTask", () => {
  test("добавляет новую активную задачу в конец", () => {
    const tasks = [task("Хлеб", true)];

    expect(addTask(tasks, "Молоко")).toEqual([
      { title: "Хлеб", done: true },
      { title: "Молоко", done: false },
    ]);
  });

  test("добавляет задачу в пустой список", () => {
    expect(addTask([], "Молоко")).toEqual([{ title: "Молоко", done: false }]);
  });

  test("не мутирует исходный массив и его элементы", () => {
    const source = [task("Хлеб", false)];

    const result = addTask(source, "Молоко");

    expect(result).not.toBe(source);
    expect(source).toHaveLength(1);
    expect(source[0]).not.toBe(result[1]);
    expect(source).toEqual([{ title: "Хлеб", done: false }]);
  });

  test("бросает ошибку на пустое название", () => {
    expect(() => addTask([], "")).toThrow("Название задачи обязательно");
  });
});

describe("removeTask", () => {
  test("возвращает новый массив без задачи с таким названием", () => {
    const tasks = [task("Хлеб"), task("Молоко"), task("Яйца")];

    expect(removeTask(tasks, "Молоко")).toEqual([
      { title: "Хлеб", done: false },
      { title: "Яйца", done: false },
    ]);
  });

  test("оставляет массив без изменений, если задача не найдена", () => {
    const tasks = [task("Хлеб")];

    expect(removeTask(tasks, "Нет такой")).toEqual([{ title: "Хлеб", done: false }]);
  });

  test("не мутирует исходный массив", () => {
    const source = [task("Хлеб"), task("Молоко")];

    const result = removeTask(source, "Хлеб");

    expect(result).not.toBe(source);
    expect(source).toHaveLength(2);
    expect(source).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
    ]);
  });
});

describe("findTask", () => {
  const tasks = [task("Хлеб"), task("Молоко", true)];

  test("находит существующую задачу", () => {
    expect(findTask(tasks, "Молоко")).toEqual({ title: "Молоко", done: true });
  });

  test("находит задачу по ссылке (тот же объект)", () => {
    expect(findTask(tasks, "Хлеб")).toBe(tasks[0]);
  });

  test("возвращает undefined для несуществующей задачи", () => {
    expect(findTask(tasks, "Сырок")).toBeUndefined();
  });

  test("возвращает undefined для пустого списка", () => {
    expect(findTask([], "Хлеб")).toBeUndefined();
  });
});

describe("countActive", () => {
  test("считает невыполненные задачи в смешанном списке", () => {
    const tasks = [task("Хлеб"), task("Молоко", true), task("Яйца")];

    expect(countActive(tasks)).toBe(2);
  });

  test("даёт 0 для пустого списка", () => {
    expect(countActive([])).toBe(0);
  });

  test("даёт 0, когда всё выполнено", () => {
    const tasks = [task("Хлеб", true), task("Молоко", true)];

    expect(countActive(tasks)).toBe(0);
  });

  test("не мутирует исходный массив", () => {
    const source = [task("Хлеб"), task("Молоко", true)];

    expect(countActive(source)).toBe(1);
    expect(source).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: true },
    ]);
  });
});

describe("summarizeTasks", () => {
  const tasks = [task("Хлеб"), task("Молоко", true), task("Яйца")];

  test("считает totals и собирает названия", () => {
    expect(summarizeTasks(tasks)).toEqual({
      total: 3,
      active: 2,
      done: 1,
      titles: ["Хлеб", "Молоко", "Яйца"],
    });
  });

  test("корректен для пустого списка", () => {
    expect(summarizeTasks([])).toEqual({
      total: 0,
      active: 0,
      done: 0,
      titles: [],
    });
  });

  test("снимок структуры отчёта", () => {
    expect(summarizeTasks(tasks)).toMatchSnapshot();
  });

  test("не мутирует исходный массив", () => {
    const source = [task("Хлеб"), task("Молоко", true)];

    expect(summarizeTasks(source).titles).toEqual(["Хлеб", "Молоко"]);
    expect(source).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: true },
    ]);
  });
});

// Зависимость (сеть) полностью подменена — реальных запросов тест не делает.
describe("loadTasks", () => {
  test("превращает названия с API в новые активные задачи", async () => {
    const api = { fetchTitles: jest.fn().mockResolvedValue(["Хлеб", "Молоко"]) };

    const tasks = await loadTasks(api);

    expect(tasks).toEqual([
      { title: "Хлеб", done: false },
      { title: "Молоко", done: false },
    ]);
  });

  test("обращается к API ровно один раз и без аргументов", async () => {
    const api = { fetchTitles: jest.fn().mockResolvedValue([]) };

    await loadTasks(api);

    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
    expect(api.fetchTitles).toHaveBeenCalledWith();
  });

  test("пустой ответ API — пустой список задач", async () => {
    const api = { fetchTitles: jest.fn().mockResolvedValue([]) };

    await expect(loadTasks(api)).resolves.toEqual([]);
  });

  test("строит новый массив: изменение ответа API не влияет на результат", async () => {
    const titles = ["Хлеб"];
    const api = { fetchTitles: jest.fn().mockResolvedValue(titles) };

    const tasks = await loadTasks(api);
    titles.push("Молоко");

    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toEqual(createTask("Хлеб"));
  });

  test("просрывает ошибку сети наружу", async () => {
    const api = {
      fetchTitles: jest.fn().mockRejectedValue(new Error("Сеть недоступна")),
    };

    await expect(loadTasks(api)).rejects.toThrow("Сеть недоступна");
    expect(api.fetchTitles).toHaveBeenCalledTimes(1);
  });

  test("ошибка сети — это тот же экземпляр ошибки", async () => {
    const networkError = new Error("Timeout");
    const api = { fetchTitles: jest.fn().mockRejectedValue(networkError) };

    await expect(loadTasks(api)).rejects.toThrow(networkError);
  });

  test("не вызывает save у мокнутого хранилища (загрузка не сохраняет)", async () => {
    const api = {
      fetchTitles: jest.fn().mockResolvedValue(["Хлеб"]),
      save: jest.fn(),
    };

    await loadTasks(api);

    expect(api.save).not.toHaveBeenCalled();
  });
});

// Виртуальное время: тест не ждёт реальные секунды, а прокручивает таймеры.
describe("scheduleAutosave", () => {
  let storage;
  let tasks;

  beforeEach(() => {
    jest.useFakeTimers();
    storage = { save: jest.fn() };
    tasks = [task("Хлеб"), task("Молоко", true)];
  });

  // Возвращаем реальное время, чтобы не заразить другие наборы тестов.
  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  test("не сохраняет сразу — только по истечении задержки", () => {
    scheduleAutosave(storage, tasks, 1000);

    expect(storage.save).not.toHaveBeenCalled();
  });

  test("сохраняет задачи после прокрутки на delay", () => {
    scheduleAutosave(storage, tasks, 1000);

    jest.advanceTimersByTime(1000);

    expect(storage.save).toHaveBeenCalledTimes(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
  });

  test("жду точного момента: 999 мс рано, 1000 мс вовремя", () => {
    scheduleAutosave(storage, tasks, 1000);

    jest.advanceTimersByTime(999);
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledTimes(1);
  });

  test("задержка по умолчанию = 1000 мс (вызов без delay)", () => {
    scheduleAutosave(storage, tasks);

    jest.advanceTimersByTime(999);
    expect(storage.save).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledWith(tasks);
  });

  test("принимает нестандартную задержку", () => {
    scheduleAutosave(storage, tasks, 250);

    jest.advanceTimersByTime(250);

    expect(storage.save).toHaveBeenCalledTimes(1);
  });

  test("возвращает id таймера, который можно отменить", () => {
    const timerId = scheduleAutosave(storage, tasks, 1000);

    expect(timerId).toBeDefined();
    clearTimeout(timerId);

    jest.advanceTimersByTime(5000);
    expect(storage.save).not.toHaveBeenCalled();
  });

  test("каждый вызов планировщика — отдельное сохранение", () => {
    const other = [task("Яйца")];

    scheduleAutosave(storage, tasks, 100);
    scheduleAutosave(storage, other, 100);
    jest.advanceTimersByTime(100);

    expect(storage.save).toHaveBeenCalledTimes(2);
    expect(storage.save).toHaveBeenNthCalledWith(1, tasks);
    expect(storage.save).toHaveBeenNthCalledWith(2, other);
  });
});

// ============================================================
// БОНУС: дополнительные чистые функции поверх спецификации.
// ============================================================

describe("filterActive", () => {
  test("оставляет только невыполненные задачи", () => {
    const tasks = [task("Хлеб"), task("Молоко", true), task("Яйца")];

    expect(filterActive(tasks)).toEqual([
      { title: "Хлеб", done: false },
      { title: "Яйца", done: false },
    ]);
  });

  test("даёт пустой массив, когда выполнено всё", () => {
    expect(filterActive([task("Хлеб", true)])).toEqual([]);
  });

  test("не мутирует исходный массив", () => {
    const source = [task("Хлеб"), task("Молоко", true)];

    const result = filterActive(source);

    expect(result).not.toBe(source);
    expect(source).toHaveLength(2);
  });
});

describe("renameTask", () => {
  const tasks = [task("Хлеб"), task("Молоко", true)];

  test("меняет название указанной задачи", () => {
    expect(renameTask(tasks, "Хлеб", "Батон")).toEqual([
      { title: "Батон", done: false },
      { title: "Молоко", done: true },
    ]);
  });

  test("сохраняет статус done переименованной задачи", () => {
    expect(renameTask(tasks, "Молоко", "Кефир")).toEqual([
      { title: "Хлеб", done: false },
      { title: "Кефир", done: true },
    ]);
  });

  test("оставляет список без изменений, если задача не найдена", () => {
    expect(renameTask(tasks, "Сырок", "Ряженка")).toEqual(tasks);
  });

  test("не мутирует исходный массив и его задачи", () => {
    const source = [task("Хлеб")];

    const result = renameTask(source, "Хлеб", "Батон");

    expect(result).not.toBe(source);
    expect(result[0]).not.toBe(source[0]);
    expect(source).toEqual([{ title: "Хлеб", done: false }]);
  });

  test.each([
    ["пустая строка", ""],
    ["null", null],
    ["undefined", undefined],
  ])("бросает ошибку на новое название: %s", (_label, bad) => {
    expect(() => renameTask(tasks, "Хлеб", bad)).toThrow(
      "Название задачи обязательно"
    );
  });
});

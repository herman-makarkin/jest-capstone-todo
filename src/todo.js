// ============================================================
// Модуль todo — капстоун курса Jest.
// Все функции построены по TDD: красный тест → реализация → зелёный.
//
// Чистые функции (createTask, toggleTask, addTask, removeTask, findTask,
// countActive, summarizeTasks, filterActive, renameTask) НЕ мутируют
// входные данные и не имеют побочных эффектов.
// Функции с зависимостями (loadTasks, scheduleAutosave) получают
// зависимости аргументами — это позволяет изолировать их в тестах.
// ============================================================

/**
 * Создаёт новую активную задачу. Пустое или отсутствующее название
 * запрещено: это единственное правило валидации названия во всём модуле.
 * @param {string} title
 * @returns {{ title: string, done: boolean }}
 */
export function createTask(title) {
  if (!title) {
    throw new Error("Название задачи обязательно");
  }
  return { title, done: false };
}

/**
 * Возвращает КОПИЮ задачи с инвертированным done.
 * Исходный объект не меняется.
 * @param {{ title: string, done: boolean }} task
 * @returns {{ title: string, done: boolean }}
 */
export function toggleTask(task) {
  return { ...task, done: !task.done };
}

/**
 * Возвращает НОВЫЙ массив с добавленной активной задачей.
 * Создание задачи делегировано createTask — валидация названия одна на всех.
 * @param {Array<{ title: string, done: boolean }>} tasks
 * @param {string} title
 * @returns {Array<{ title: string, done: boolean }>}
 */
export function addTask(tasks, title) {
  return [...tasks, createTask(title)];
}

/**
 * Возвращает НОВЫЙ массив без задачи с таким названием.
 * @param {Array<{ title: string, done: boolean }>} tasks
 * @param {string} title
 * @returns {Array<{ title: string, done: boolean }>}
 */
export function removeTask(tasks, title) {
  return tasks.filter((task) => task.title !== title);
}

/**
 * Возвращает задачу с таким названием или undefined.
 * @param {Array<{ title: string, done: boolean }>} tasks
 * @param {string} title
 * @returns {{ title: string, done: boolean }|undefined}
 */
export function findTask(tasks, title) {
  return tasks.find((task) => task.title === title);
}

/**
 * Возвращает число невыполненных задач.
 * @param {Array<{ title: string, done: boolean }>} tasks
 * @returns {number}
 */
export function countActive(tasks) {
  return tasks.filter((task) => !task.done).length;
}

/**
 * Возвращает сводку по списку задач.
 * active считается через countActive — единственное место с этим правилом.
 * @param {Array<{ title: string, done: boolean }>} tasks
 * @returns {{ total: number, active: number, done: number, titles: string[] }}
 */
export function summarizeTasks(tasks) {
  const active = countActive(tasks);

  return {
    total: tasks.length,
    active,
    done: tasks.length - active,
    titles: tasks.map((task) => task.title),
  };
}

/**
 * БОНУС. Возвращает НОВЫЙ массив только с невыполненными задачами.
 * @param {Array<{ title: string, done: boolean }>} tasks
 * @returns {Array<{ title: string, done: boolean }>}
 */
export function filterActive(tasks) {
  return tasks.filter((task) => !task.done);
}

/**
 * БОНУС. Возвращает НОВЫЙ массив, в котором задача с oldTitle
 * получает newTitle. Статус done сохраняется.
 * Пустое новое название запрещено тем же правилом, что и создание задачи.
 * @param {Array<{ title: string, done: boolean }>} tasks
 * @param {string} oldTitle
 * @param {string} newTitle
 * @returns {Array<{ title: string, done: boolean }>}
 */
export function renameTask(tasks, oldTitle, newTitle) {
  if (!newTitle) {
    throw new Error("Название задачи обязательно");
  }

  return tasks.map((task) =>
    task.title === oldTitle ? { ...task, title: newTitle } : task
  );
}

/**
 * Асинхронно загружает названия через переданный API и превращает
 * их в задачи. Зависимость приходит аргументом, поэтому в тесте достаточно
 * подставить мок. Ошибку сети намеренно НЕ перехватывает: решением
 * занимается вызывающий код.
 * @param {{ fetchTitles: () => Promise<string[]> }} api
 * @returns {Promise<Array<{ title: string, done: boolean }>>}
 */
export async function loadTasks(api) {
  const titles = await api.fetchTitles();

  return titles.map((title) => createTask(title));
}

/**
 * Планирует сохранение storage.save(tasks) через delay мс.
 * Возвращает id таймера, чтобы вызывающий код мог отменить автосохранение.
 * Хранилище приходит аргументом — в тесте это jest.fn() плюс виртуальное время.
 * @param {{ save: (tasks: Array) => void }} storage
 * @param {Array} tasks
 * @param {number} [delay=1000]
 * @returns {*} id таймера для clearTimeout
 */
export function scheduleAutosave(storage, tasks, delay = 1000) {
  return setTimeout(() => storage.save(tasks), delay);
}

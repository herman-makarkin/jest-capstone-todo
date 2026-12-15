// ============================================================
// Модуль todo — капстоун курса Jest.
// Чистые функции не мутируют вход. Зависимости у loadTasks и
// scheduleAutosave приходят аргументами — изолируем их в тестах.
// ============================================================

// ГОТОВО (образец). Возвращает новую активную задачу.
// Бросает ошибку "Название задачи обязательно" на пустом названии.
export function createTask(title) {
  if (!title) {
    throw new Error("Название задачи обязательно");
  }
  return { title, done: false };
}

// Возвращает КОПИЮ задачи с инвертированным done (исходную не меняет).
export function toggleTask(task) {
  return { ...task, done: !task.done };
}

// Возвращает НОВЫЙ массив с добавленной задачей (внутри — createTask).
export function addTask(tasks, title) {
  return [...tasks, createTask(title)];
}

// Возвращает НОВЫЙ массив без задачи с этим названием.
export function removeTask(tasks, title) {
  return tasks.filter((task) => task.title !== title);
}

// Возвращает задачу с этим названием или undefined.
export function findTask(tasks, title) {
  return tasks.find((task) => task.title === title);
}

// Возвращает число невыполненных задач.
export function countActive(tasks) {
  return tasks.filter((task) => !task.done).length;
}

// Возвращает { total, active, done, titles }; active — через countActive.
export function summarizeTasks(tasks) {
  const active = countActive(tasks);

  return {
    total: tasks.length,
    active,
    done: tasks.length - active,
    titles: tasks.map((task) => task.title),
  };
}

// БОНУС. Возвращает НОВЫЙ массив только с невыполненными задачами.
export function filterActive(tasks) {
  return tasks.filter((task) => !task.done);
}

// БОНУС. Меняет название задачи на новое, done сохраняется.
// Пустое название запрещено тем же правилом, что и при создании.
export function renameTask(tasks, oldTitle, newTitle) {
  if (!newTitle) {
    throw new Error("Название задачи обязательно");
  }

  return tasks.map((task) =>
    task.title === oldTitle ? { ...task, title: newTitle } : task
  );
}

// Берёт api.fetchTitles() и возвращает массив задач.
// Ошибку сети пробрасывает — решает вызывающий код.
export async function loadTasks(api) {
  const titles = await api.fetchTitles();

  return titles.map((title) => createTask(title));
}

// Планирует storage.save(tasks) через delay мс. Возвращает id таймера.
export function scheduleAutosave(storage, tasks, delay = 1000) {
  return setTimeout(() => storage.save(tasks), delay);
}

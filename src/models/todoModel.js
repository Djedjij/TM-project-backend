const { Todo } = require('./index');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Проверяет, является ли значение UUID */
const isUuid = (value) => typeof value === 'string' && UUID_REGEX.test(value);

/** Преобразует запись todo: id в ответе — uuid */
const toTodoWithUuidId = (row) => {
  if (!row) return row;
  const { id: _numId, uuid, ...rest } = row;
  return { id: uuid, ...rest };
};

const getAllTodos = async (filters = {}, board_id = null) => {
  const where = {};
  if (filters.completed !== undefined) {
    where.completed = filters.completed;
  }
  if (board_id) {
    where.board_id = board_id;
  }
  const options = {
    where,
    order: [['created_at', 'DESC']],
    raw: true,
  };

  if (filters.limit) {
    options.limit = filters.limit;
  }
  if (filters.offset) {
    options.offset = filters.offset;
  }

  const todos = await Todo.findAll(options);
  return todos.map(toTodoWithUuidId);
};

const getTodoById = async (id) => {
  const todo = isUuid(id)
    ? await Todo.findOne({ where: { uuid: id }, raw: true })
    : await Todo.findByPk(Number(id), { raw: true });
  return todo ? toTodoWithUuidId(todo) : null;
};

const createTodo = async (todoData) => {
  const { title, description, uuid, status = 'active', board_id, story_points, column } = todoData;
  const todo = await Todo.create({
    title,
    description: description || "",
    completed: false,
    status,
    uuid: uuid || undefined,
    board_id,
    story_points,
    column,
  });
  return toTodoWithUuidId(todo.get({ plain: true }));
};

const updateTodo = async (id, todoData) => {
  const todo = isUuid(id)
    ? await Todo.findOne({ where: { uuid: id } })
    : await Todo.findByPk(Number(id));
  if (!todo) return null;

  const { title, description, completed } = todoData;
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (completed !== undefined) updates.completed = completed;

  if (Object.keys(updates).length === 0) {
    return toTodoWithUuidId(todo.get({ plain: true }));
  }

  await todo.update(updates);
  return toTodoWithUuidId(todo.get({ plain: true }));
};

const deleteTodo = async (id) => {
  const where = isUuid(id) ? { uuid: id } : { id: Number(id) };
  const deleted = await Todo.destroy({ where });
  return deleted > 0;
};

const countTodos = async (filters = {}, board_id = null) => {
  const where = {};
  if (filters.completed !== undefined) {
    where.completed = filters.completed;
  }
  if (board_id) {
    where.board_id = board_id;
  }
  return await Todo.count({ where });
};

module.exports = {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
  countTodos,
};

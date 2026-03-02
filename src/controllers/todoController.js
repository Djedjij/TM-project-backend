const todoModel = require('../models/todoModel');
const { v4: uuidv4 } = require('uuid');
const boardModel = require('../models/boardModel');

const getAllTodos = async (req, res, next) => {
  try {
    const board_id = req.query.board_id?.trim();
    if (board_id) {
      const board = await boardModel.getBoardById(board_id);
      if (!board) {
        return res.status(400).json({
          success: false,
          error: 'Доска не найдена',
        });
      }
    }
    const filters = {
      completed: req.query.completed !== undefined
        ? req.query.completed === 'true'
        : undefined,
      limit: req.query.limit ? parseInt(req.query.limit, 10) : undefined,
      offset: req.query.offset ? parseInt(req.query.offset, 10) : undefined,
    };

    const todos = await todoModel.getAllTodos(filters, board_id);
    const countFilters = { completed: filters.completed };
    const total = await todoModel.countTodos(countFilters, board_id);

    res.json({
      data: todos,
      meta: {
        total,
        count: todos.length,
        limit: filters.limit,
        offset: filters.offset,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getTodoById = async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID или UUID обязателен',
      });
    }

    const todo = await todoModel.getTodoById(id);

    if (!todo) {
      return res.status(404).json({
        success: false,
        error: 'Задача не найдена',
      });
    }

    res.json({
      success: true,
      data: todo,
    });
  } catch (error) {
    next(error);
  }
};

const createTodo = async (req, res, next) => {
  try {
    const { title, description, board_id, story_points, column } = req.body;

    if (!title || (typeof title === 'string' && title.trim().length === 0)) {
      return res.status(400).json({
        success: false,
        error: 'Название задачи обязательно',
      });
    }

    const board = await boardModel.getBoardById(board_id);
    if (!board) {
      return res.status(400).json({
        success: false,
        error: 'Доска не найдена',
      });
    }

    const titleStr = String(title).trim();
    if (titleStr.length > 255) {
      return res.status(400).json({
        success: false,
        error: 'Название задачи не должно превышать 255 символов',
      });
    }

    const todo = await todoModel.createTodo({
      title: titleStr,
      description: description ? String(description).trim() : null,
      uuid: uuidv4(),
      story_points: story_points ? parseInt(story_points, 10) : null,
      board_id: board_id || board.id,
      column: column ? String(column).trim() : "backlog",
    });

    res.status(201).json({
      success: true,
      data: todo,
      message: 'Задача успешно создана',
    });
  } catch (error) {
    next(error);
  }
};

const updateTodo = async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID или UUID обязателен',
      });
    }

    const { title, description, completed } = req.body;

    if (title !== undefined) {
      const t = typeof title === 'string' ? title.trim() : title;
      if (t.length === 0 || t.length > 255) {
        return res.status(400).json({
          success: false,
          error: 'Название задачи должно быть от 1 до 255 символов',
        });
      }
    }

    if (completed !== undefined && typeof completed !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: 'Поле completed должно быть boolean',
      });
    }

    const todo = await todoModel.updateTodo(id, {
      title: title !== undefined ? String(title).trim() : undefined,
      description:
        description !== undefined
          ? description !== null && description !== ''
            ? String(description).trim()
            : null
          : undefined,
      completed,
    });

    if (!todo) {
      return res.status(404).json({
        success: false,
        error: 'Задача не найдена',
      });
    }

    res.json({
      success: true,
      data: todo,
      message: 'Задача успешно обновлена',
    });
  } catch (error) {
    next(error);
  }
};

const deleteTodo = async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID или UUID обязателен',
      });
    }

    const deleted = await todoModel.deleteTodo(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Задача не найдена',
      });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
};

const boardModel = require('../models/boardModel');
const { v4: uuidv4 } = require('uuid');

const getAllBoards = async (req, res, next) => {
  try {
    const filters = {
      limit: req.query.limit ? parseInt(req.query.limit, 10) : undefined,
      offset: req.query.offset ? parseInt(req.query.offset, 10) : undefined,
    };

    const boards = await boardModel.getAllBoards(filters);
    const total = await boardModel.countBoards();

    res.json({
      data: boards,
      meta: {
        total,
        count: boards.length,
        limit: filters.limit,
        offset: filters.offset,
      },
    });
  } catch (error) {
    next(error);
  }
};

 const getBoardById = async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID или UUID обязателен',
      });
    }

    const board = await boardModel.getBoardById(id);

    if (!board) {
      return res.status(404).json({
        success: false,
        error: 'Доска не найдена',
      });
    }

    res.json({
      success: true,
      data: board,
    });
  } catch (error) {
    next(error);
  }
};

const createBoard = async (req, res, next) => {
  try {
    const { title, description } = req.body;

    if (!title || (typeof title === 'string' && title.trim().length === 0)) {
      return res.status(400).json({
        success: false,
        error: 'Название доски обязательно',
      });
    }

    const titleStr = String(title).trim();
    if (titleStr.length > 255) {
      return res.status(400).json({
        success: false,
        error: 'Название доски не должно превышать 255 символов',
      });
    }

    const board = await boardModel.createBoard({
      title: titleStr,
      description: description ? String(description).trim() : null,
      uuid: uuidv4(),
    });

    res.status(201).json({
      success: true,
      data: board,
      message: 'Доска успешно создана',
    });
  } catch (error) {
    next(error);
  }
};

const updateBoard = async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID или UUID обязателен',
      });
    }

    const { title, description } = req.body;

    if (title !== undefined) {
      const t = typeof title === 'string' ? title.trim() : title;
      if (t.length === 0 || t.length > 255) {
        return res.status(400).json({
          success: false,
          error: 'Название доски должно быть от 1 до 255 символов',
        });
      }
    }

    const board = await boardModel.updateBoard(id, {
      title: title !== undefined ? String(title).trim() : undefined,
      description:
        description !== undefined
          ? description !== null && description !== ''
            ? String(description).trim()
            : null
          : undefined,
    });

    if (!board) {
      return res.status(404).json({
        success: false,
        error: 'Доска не найдена',
      });
    }

    res.json({
      success: true,
      data: board,
      message: 'Доска успешно обновлена',
    });
  } catch (error) {
    next(error);
  }
};

const deleteBoard = async (req, res, next) => {
  try {
    const id = req.params.id?.trim();
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID или UUID обязателен',
      });
    }

    const deleted = await boardModel.deleteBoard(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Доска не найдена',
      });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
};

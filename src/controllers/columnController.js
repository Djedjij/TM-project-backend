const columnModel = require('../models/columnModel');

const createColumn = async (req, res, next) => {
  try {
    const column = await columnModel.createColumn(req.body);
    res.json(column);
  } catch (error) {
    next(error);
  }
};

const updateColumn = async (req, res, next) => {
  try {
    const column = await columnModel.updateColumn(req.params.uuid, req.body);
    res.json(column);
  } catch (error) {
    next(error);
  }
};

const deleteColumn = async (req, res, next) => {
  try {
    const result = await columnModel.deleteColumn(req.params.uuid);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

const getAllColumns = async (req, res, next) => {
  try {
    const columns = await columnModel.getAllColumns(req.query.board_id);
    res.json(columns);
  } catch (error) {
    next(error);
  }
};


module.exports = { createColumn, updateColumn, deleteColumn, getAllColumns };
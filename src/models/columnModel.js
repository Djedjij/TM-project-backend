const { Column } = require('./index');
const { isUuid } = require('../utils');

const toColumnWithUuidId = (row) => {
  return { id: row.uuid, title: row.title, description: row.description, status: row.status };
};

const createColumn = async (columnData) => {
  const { title, description, board_id, status } = columnData;
  if(!isUuid(board_id)) {
    return { error: 'Invalid board uuid' };
  }
  const column = await Column.create({
    title,
    description,
    board_id,
    status,
  });
  return toColumnWithUuidId(column.get({ plain: true }));
};

const updateColumn = async (uuid, columnData) => {
  if(!isUuid(uuid)) {
    return { error: 'Invalid column uuid' };
  }
  const column = await Column.findOne({ where: { uuid } });
  if (!column) return null;
  const { title, description, status } = columnData;
  await column.update({ title, description, status });
  return toColumnWithUuidId(column.get({ plain: true }));
};

const deleteColumn = async (uuid) => {
  const column = await Column.findOne({ where: { uuid } });
  if (!column) return null;
  await column.destroy();
  return true;
};

const getAllColumns = async (board_id) => {
  const where = {};
  if (board_id) {
    where.board_id = board_id;
  }
  const columns = await Column.findAll({ where });
  return columns.map((column) => toColumnWithUuidId(column));
};

module.exports = { createColumn, updateColumn, deleteColumn, getAllColumns, toColumnWithUuidId };
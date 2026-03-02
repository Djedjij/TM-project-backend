const { Board } = require('./index');

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isUuid = (value) => typeof value === 'string' && UUID_REGEX.test(value);

const toBoardWithUuidId = (row) => {
  if (!row) return row;
  const { id: _numId, uuid, ...rest } = row;
  return { id: uuid, ...rest };
};

const getAllBoards = async (filters = {}) => {
  const options = {
    order: [['created_at', 'DESC']],
    raw: true,
  };
  if (filters.limit) options.limit = filters.limit;
  if (filters.offset) options.offset = filters.offset;

  const boards = await Board.findAll(options);
  return boards.map(toBoardWithUuidId);
};

const getBoardById = async (id) => {
  const board = isUuid(id)
    ? await Board.findOne({ where: { uuid: id }, raw: true })
    : await Board.findByPk(Number(id), { raw: true });
  return board ? toBoardWithUuidId(board) : null;
};

const createBoard = async (boardData) => {
  const { title, description, uuid } = boardData;
  const board = await Board.create({
    title,
    description: description || null,
    uuid: uuid || undefined,
  });
  return toBoardWithUuidId(board.get({ plain: true }));
};

const updateBoard = async (id, boardData) => {
  const board = isUuid(id)
    ? await Board.findOne({ where: { uuid: id } })
    : await Board.findByPk(Number(id));
  if (!board) return null;

  const { title, description } = boardData;
  const updates = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;

  if (Object.keys(updates).length === 0) {
    return toBoardWithUuidId(board.get({ plain: true }));
  }

  await board.update(updates);
  return toBoardWithUuidId(board.get({ plain: true }));
};

const deleteBoard = async (id) => {
  const where = isUuid(id) ? { uuid: id } : { id: Number(id) };
  const deleted = await Board.destroy({ where });
  return deleted > 0;
};

const countBoards = async () => {
  return await Board.count();
};

module.exports = {
  getAllBoards,
  getBoardById,
  createBoard,
  updateBoard,
  deleteBoard,
  countBoards,
};

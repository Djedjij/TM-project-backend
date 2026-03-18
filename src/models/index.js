const { sequelize } = require('../config/database');
const { defineTodo } = require('./Todo');
const { defineBoard } = require('./Board');
const { defineUser } = require('./User');
const { defineColumn } = require('./Column');

const Todo = defineTodo(sequelize);
const Board = defineBoard(sequelize);
const User = defineUser(sequelize);
const Column = defineColumn(sequelize);

module.exports = {
  sequelize,
  Todo,
  Board,
  User,
  Column,
};

const { DataTypes } = require('sequelize');

/**
 * @param {import('sequelize').Sequelize} sequelize
 * @returns {import('sequelize').ModelCtor<import('sequelize').Model>}
 */
function defineTodo(sequelize) {
  const Todo = sequelize.define(
    'Todo',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      completed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      status: {
        type: DataTypes.STRING(50),
        defaultValue: 'active',
      },
      uuid: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
      },
      story_points: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      column: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      board_id: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'boards',
          key: 'uuid',
        },
      },
    },
    {
      tableName: 'todos',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      indexes: [
        { fields: ['completed'] },
        { fields: [{ name: 'created_at', order: 'DESC' }] },
      ],
    }
  );
  return Todo;
}

module.exports = { defineTodo };

const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'tmdb',
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? (msg) => console.log(msg) : false,
    pool: {
      max: 20,
      min: 0,
      acquire: 2000,
      idle: 30000,
    },
    define: {
      timestamps: true,
      underscored: false,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  }
);

const close = async () => {
  await sequelize.close();
  console.log('Подключение к PostgreSQL закрыто');
};

const syncSchema = async () => {
  await sequelize.authenticate();
  console.log('Подключение к PostgreSQL установлено');
  require('../models');
  await sequelize.sync({ alter: false });
  console.log('Схема БД проверена (Sequelize sync)');
};

module.exports = {
  sequelize,
  close,
  syncSchema,
};

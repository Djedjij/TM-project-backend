const express = require('express');
const cors = require('cors');
require('dotenv').config();

const todoRoutes = require('./routes/todos');
const boardRoutes = require('./routes/boards');
const authRoutes = require('./routes/auth');
const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/authMiddleware');
const { close, syncSchema } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Публичные маршруты авторизации
app.use('/auth', authRoutes);

// Защищённые маршруты
app.use('/todos', authMiddleware, todoRoutes);
app.use('/boards', authMiddleware, boardRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'TODO API Server работает!',
    version: '1.0.0',
    endpoints: {
      auth: '/auth',
      todos: '/todos',
      boards: '/boards',
    },
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Эндпоинт не найден',
    path: req.path,
  });
});

app.use(errorHandler);

const server = (async () => {
  await syncSchema();
  return app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
    console.log(`Окружение: ${process.env.NODE_ENV || 'development'}`);
    console.log(`API: http://localhost:${PORT}`);
  });
})().catch((err) => {
  console.error('Не удалось запустить сервер:', err.message);
  process.exit(1);
});

const shutdown = async () => {
  console.log('Закрытие сервера...');
  try {
    const httpServer = await server;
    httpServer.close(async () => {
      await close();
      process.exit(0);
    });
  } catch {
    process.exit(0);
  }
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = app;

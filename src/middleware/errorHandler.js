const errorHandler = (err, req, res, next) => {
  console.error('Ошибка:', err);

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Ошибка валидации',
      details: err.errors?.map((e) => e.message) || err.message,
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      error: 'Нарушение уникальности данных',
      details: err.errors?.map((e) => e.message),
    });
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      success: false,
      error: 'Нарушение внешнего ключа',
      details: err.message,
    });
  }

  if (err.name === 'SequelizeDatabaseError' && err.parent?.code) {
    err.code = err.parent.code;
  }

  if (err.code) {
    switch (err.code) {
      case '23505':
        return res.status(409).json({
          success: false,
          error: 'Нарушение уникальности данных',
          details: err.detail,
        });
      case '23503':
        return res.status(400).json({
          success: false,
          error: 'Нарушение внешнего ключа',
          details: err.detail,
        });
      case '23502':
        return res.status(400).json({
          success: false,
          error: 'Обязательное поле не заполнено',
          details: err.column,
        });
      case '42P01':
        return res.status(500).json({
          success: false,
          error: 'Ошибка базы данных: таблица не найдена',
        });
      default:
        return res.status(500).json({
          success: false,
          error: 'Ошибка базы данных',
          details: process.env.NODE_ENV === 'development' ? err.message : undefined,
        });
    }
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: 'Ошибка валидации',
      details: err.message,
    });
  }

  if (err.name === 'SequelizeConnectionError' || err.code === 'ECONNREFUSED' || err.code === 'ETIMEDOUT') {
    return res.status(503).json({
      success: false,
      error: 'Сервис временно недоступен. Проблема с подключением к базе данных',
    });
  }

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Внутренняя ошибка сервера',
    details: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;

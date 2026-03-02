const { verifyAccessToken } = require('../services/authService');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (!token || scheme !== 'Bearer') {
    return res.status(401).json({
      success: false,
      error: 'Требуется авторизация (отсутствует Bearer токен)',
    });
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Неверный или просроченный токен',
    });
  }
};

module.exports = authMiddleware;


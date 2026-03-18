const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const {
  getUserByEmail,
  getUserByUuid,
  createUser,
  toSafeUser,
} = require('../models/userModel');
const {
  generateTokens,
  verifyRefreshToken,
} = require('../services/authService');

const getRefreshTokenCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
};

const setRefreshTokenCookie = (res, token) => {
  res.cookie('refreshToken', token, getRefreshTokenCookieOptions());
};

const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка валидации',
        details: errors.array(),
      });
    }

    const { email, password, name } = req.body;

    const existing = await getUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'Пользователь с таким email уже существует',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const created = await createUser({ email, password_hash, name });
    const safeUser = toSafeUser(created);
    const { accessToken, refreshToken } = generateTokens(created);

    setRefreshTokenCookie(res, refreshToken);

    res.status(201).json({
      success: true,
      data: {
        user: safeUser,
        accessToken,
      },
      message: 'Пользователь успешно зарегистрирован',
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Ошибка валидации',
        details: errors.array(),
      });
    }

    const { email, password } = req.body;

    const user = await getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Неверный email или пароль',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Неверный email или пароль',
      });
    }

    const { accessToken, refreshToken } = generateTokens(user);
    const safeUser = toSafeUser(user);

    setRefreshTokenCookie(res, refreshToken);

    res.json({
      success: true,
      data: {
        user: safeUser,
        accessToken,
      },
      message: 'Успешная аутентификация',
    });
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    const userFromToken = req.user;
    if (!userFromToken) {
      return res.status(401).json({
        success: false,
        error: 'Не авторизован',
      });
    }

    const user = await getUserByUuid(userFromToken.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Пользователь не найден',
      });
    }

    res.json({
      success: true,
      data: toSafeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies && req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        error: 'Отсутствует refresh токен в cookie',
      });
    }

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: 'Неверный или просроченный refresh токен',
      });
    }

    const user = await getUserByUuid(payload.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Пользователь не найден',
      });
    }

    const tokens = generateTokens(user);
    const safeUser = toSafeUser(user);

    setRefreshTokenCookie(res, tokens.refreshToken);

    res.json({
      success: true,
      data: {
        user: safeUser,
        accessToken: tokens.accessToken,
      },
      message: 'Токены успешно обновлены',
    });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie('refreshToken');
    res.json({
      success: true,
      message: 'Успешно выполнен выход из системы',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, me, refresh, logout };

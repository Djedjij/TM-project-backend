const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const {
  getUserByEmail,
  getUserByUuid,
  createUser,
  toSafeUser,
} = require('../models/userModel');
const { generateAccessToken } = require('../services/authService');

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
    const token = generateAccessToken(created);

    res.status(201).json({
      success: true,
      data: {
        user: safeUser,
        token,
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

    const token = generateAccessToken(user);
    const safeUser = toSafeUser(user);

    res.json({
      success: true,
      data: {
        user: safeUser,
        token,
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

module.exports = {
  register,
  login,
  me,
};


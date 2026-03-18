const express = require('express');
const { body } = require('express-validator');
const { register, login, me, refresh, logout } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const emailValidator = body('email')
  .isEmail()
  .withMessage('Некорректный email')
  .normalizeEmail();

const passwordValidator = body('password')
  .isString()
  .isLength({ min: 6 })
  .withMessage('Пароль должен содержать не менее 6 символов');

router.post(
  '/register',
  [emailValidator, passwordValidator],
  register
);

router.post(
  '/login',
  [emailValidator, passwordValidator],
  login
);

router.post(
  '/refresh',
  refresh
);

router.post(
  '/logout',
  logout
);

router.get('/me', authMiddleware, me);

module.exports = router;


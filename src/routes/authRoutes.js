const router = require('express').Router();
const { body } = require('express-validator');
const { register, login } = require('../controllers/authController');

/**
 * POST /api/auth/register
 * Registro de nuevo usuario (público)
 */
router.post(
  '/register',
  [
    body('name').notEmpty().withMessage('El nombre es requerido'),
    body('email').isEmail().withMessage('El email no es válido'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('La contraseña debe tener al menos 6 caracteres'),
  ],
  register
);

/**
 * POST /api/auth/login
 * Login de usuario (público)
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('El email no es válido'),
    body('password').notEmpty().withMessage('La contraseña es requerida'),
  ],
  login
);

module.exports = router;

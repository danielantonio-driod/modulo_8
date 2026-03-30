const { validationResult } = require('express-validator');
const { User, UserProfile } = require('../models');
const { generateToken } = require('../services/authService');
const logService = require('../services/logService');

const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Datos de entrada inválidos',
        data: errors.array(),
      });
    }

    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({
        status: 'error',
        message: 'El email ya está registrado',
        data: null,
      });
    }

    const user = await User.create({ name, email, password });
    await UserProfile.create({ userId: user.id });

    const token = generateToken({ id: user.id, role: user.role });
    logService.info(`Nuevo usuario registrado: ${email}`);

    return res.status(201).json({
      status: 'success',
      message: 'Usuario registrado exitosamente',
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Datos de entrada inválidos',
        data: errors.array(),
      });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Credenciales inválidas',
        data: null,
      });
    }

    const valid = await user.validatePassword(password);
    if (!valid) {
      return res.status(401).json({
        status: 'error',
        message: 'Credenciales inválidas',
        data: null,
      });
    }

    const token = generateToken({ id: user.id, role: user.role });
    logService.info(`Login exitoso: ${email}`);

    return res.json({
      status: 'success',
      message: 'Login exitoso',
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };

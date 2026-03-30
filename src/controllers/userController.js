const { validationResult } = require('express-validator');
const { User, UserProfile } = require('../models');
const logService = require('../services/logService');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      include: [{ model: UserProfile, as: 'profile' }],
    });
    return res.json({ status: 'success', message: 'Usuarios obtenidos', data: users });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: UserProfile, as: 'profile' }],
    });
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'Usuario no encontrado', data: null });
    }
    return res.json({ status: 'success', message: 'Usuario obtenido', data: user });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: 'error', message: 'Datos inválidos', data: errors.array() });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'Usuario no encontrado', data: null });
    }

    if (req.user.id !== user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Acceso denegado', data: null });
    }

    const { name, email } = req.body;
    await user.update({ name, email });

    return res.json({
      status: 'success',
      message: 'Usuario actualizado',
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'Usuario no encontrado', data: null });
    }
    await user.destroy();
    logService.info(`Usuario eliminado: ${user.email}`);
    return res.json({ status: 'success', message: 'Usuario eliminado', data: null });
  } catch (err) {
    next(err);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No se proporcionó archivo', data: null });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'Usuario no encontrado', data: null });
    }

    if (req.user.id !== user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Acceso denegado', data: null });
    }

    await user.update({ avatar: req.file.filename });
    logService.info(`Avatar actualizado para usuario ${user.email}: ${req.file.filename}`);

    return res.json({
      status: 'success',
      message: 'Avatar actualizado correctamente',
      data: { avatar: req.file.filename, url: `/uploads/${req.file.filename}` },
    });
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    const profile = await UserProfile.findOne({ where: { userId: req.params.id } });
    if (!profile) {
      return res.status(404).json({ status: 'error', message: 'Perfil no encontrado', data: null });
    }
    return res.json({ status: 'success', message: 'Perfil obtenido', data: profile });
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    if (req.user.id !== parseInt(req.params.id, 10) && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Acceso denegado', data: null });
    }

    const profile = await UserProfile.findOne({ where: { userId: req.params.id } });
    if (!profile) {
      return res.status(404).json({ status: 'error', message: 'Perfil no encontrado', data: null });
    }

    const { bio, phone, address } = req.body;
    await profile.update({ bio, phone, address });

    return res.json({ status: 'success', message: 'Perfil actualizado', data: profile });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, uploadAvatar, getProfile, updateProfile };

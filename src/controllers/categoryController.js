const { validationResult } = require('express-validator');
const { Category, Product, User } = require('../models');
const logService = require('../services/logService');

const getAllCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      include: [
        {
          model: Product,
          as: 'products',
          through: { attributes: [] },
          attributes: ['id', 'name', 'price'],
        },
      ],
    });
    return res.json({ status: 'success', message: 'Categorías obtenidas', data: categories });
  } catch (err) {
    next(err);
  }
};

const getCategoryById = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [
        {
          model: Product,
          as: 'products',
          through: { attributes: [] },
          include: [{ model: User, as: 'owner', attributes: ['id', 'name'] }],
        },
      ],
    });

    if (!category) {
      return res.status(404).json({ status: 'error', message: 'Categoría no encontrada', data: null });
    }

    return res.json({ status: 'success', message: 'Categoría obtenida', data: category });
  } catch (err) {
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: 'error', message: 'Datos inválidos', data: errors.array() });
    }

    const { name, description } = req.body;

    const existing = await Category.findOne({ where: { name } });
    if (existing) {
      return res.status(409).json({ status: 'error', message: 'La categoría ya existe', data: null });
    }

    const category = await Category.create({ name, description });
    logService.info(`Categoría creada: "${name}"`);

    return res.status(201).json({ status: 'success', message: 'Categoría creada', data: category });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: 'error', message: 'Datos inválidos', data: errors.array() });
    }

    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ status: 'error', message: 'Categoría no encontrada', data: null });
    }

    const { name, description } = req.body;
    await category.update({ name, description });

    return res.json({ status: 'success', message: 'Categoría actualizada', data: category });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ status: 'error', message: 'Categoría no encontrada', data: null });
    }

    await category.destroy();
    logService.info(`Categoría eliminada: "${category.name}"`);

    return res.json({ status: 'success', message: 'Categoría eliminada', data: null });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory };

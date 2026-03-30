const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Product, User, Category } = require('../models');
const logService = require('../services/logService');

const getAllProducts = async (req, res, next) => {
  try {
    const { search, minPrice, maxPrice, categoryId, userId } = req.query;
    const where = {};

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    if (minPrice !== undefined) {
      where.price = { ...where.price, [Op.gte]: parseFloat(minPrice) };
    }
    if (maxPrice !== undefined) {
      where.price = { ...where.price, [Op.lte]: parseFloat(maxPrice) };
    }
    if (userId) {
      where.userId = userId;
    }

    const categoryInclude = {
      model: Category,
      as: 'categories',
      through: { attributes: [] },
    };

    if (categoryId) {
      categoryInclude.where = { id: categoryId };
      categoryInclude.required = true;
    }

    const products = await Product.findAll({
      where,
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        categoryInclude,
      ],
    });

    return res.json({ status: 'success', message: 'Productos obtenidos', data: products });
  } catch (err) {
    next(err);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: Category, as: 'categories', through: { attributes: [] } },
      ],
    });

    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Producto no encontrado', data: null });
    }

    return res.json({ status: 'success', message: 'Producto obtenido', data: product });
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: 'error', message: 'Datos inválidos', data: errors.array() });
    }

    const { name, description, price, stock, categoryIds } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      stock: stock || 0,
      userId: req.user.id,
    });

    if (categoryIds && categoryIds.length > 0) {
      const categories = await Category.findAll({ where: { id: categoryIds } });
      await product.setCategories(categories);
    }

    logService.info(`Producto creado: "${name}" por usuario ${req.user.id}`);

    const full = await Product.findByPk(product.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: Category, as: 'categories', through: { attributes: [] } },
      ],
    });

    return res.status(201).json({ status: 'success', message: 'Producto creado', data: full });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ status: 'error', message: 'Datos inválidos', data: errors.array() });
    }

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Producto no encontrado', data: null });
    }

    if (product.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Acceso denegado', data: null });
    }

    const { name, description, price, stock, categoryIds } = req.body;
    await product.update({ name, description, price, stock });

    if (categoryIds !== undefined) {
      const categories = await Category.findAll({ where: { id: categoryIds } });
      await product.setCategories(categories);
    }

    const full = await Product.findByPk(product.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: Category, as: 'categories', through: { attributes: [] } },
      ],
    });

    return res.json({ status: 'success', message: 'Producto actualizado', data: full });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Producto no encontrado', data: null });
    }

    if (product.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Acceso denegado', data: null });
    }

    await product.destroy();
    logService.info(`Producto eliminado: id=${product.id}`);

    return res.json({ status: 'success', message: 'Producto eliminado', data: null });
  } catch (err) {
    next(err);
  }
};

const uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'No se proporcionó archivo', data: null });
    }

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Producto no encontrado', data: null });
    }

    if (product.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'error', message: 'Acceso denegado', data: null });
    }

    await product.update({ image: req.file.filename });
    logService.info(`Imagen de producto ${product.id} actualizada: ${req.file.filename}`);

    return res.json({
      status: 'success',
      message: 'Imagen del producto actualizada',
      data: { image: req.file.filename, url: `/uploads/${req.file.filename}` },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
};

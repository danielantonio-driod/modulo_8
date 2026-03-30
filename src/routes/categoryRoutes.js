const router = require('express').Router();
const { body } = require('express-validator');
const { authenticate, authorizeAdmin } = require('../middlewares/authMiddleware');
const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

// GET    /api/categories       — Listar categorías (público)
router.get('/', getAllCategories);

// GET    /api/categories/:id   — Obtener categoría por ID (público)
router.get('/:id', getCategoryById);

// POST   /api/categories       — Crear categoría (admin)
router.post(
  '/',
  authenticate,
  authorizeAdmin,
  [body('name').notEmpty().withMessage('El nombre de la categoría es requerido')],
  createCategory
);

// PUT    /api/categories/:id   — Actualizar categoría (admin)
router.put(
  '/:id',
  authenticate,
  authorizeAdmin,
  [body('name').optional().notEmpty().withMessage('El nombre no puede estar vacío')],
  updateCategory
);

// DELETE /api/categories/:id   — Eliminar categoría (admin)
router.delete('/:id', authenticate, authorizeAdmin, deleteCategory);

module.exports = router;

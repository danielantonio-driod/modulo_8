const router = require('express').Router();
const { body } = require('express-validator');
const { authenticate } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
} = require('../controllers/productController');

// GET    /api/products            — Listar productos (público, con filtros)
// Query: search, minPrice, maxPrice, categoryId, userId
router.get('/', getAllProducts);

// GET    /api/products/:id        — Obtener producto por ID (público)
router.get('/:id', getProductById);

// POST   /api/products            — Crear producto (autenticado)
router.post(
  '/',
  authenticate,
  [
    body('name').notEmpty().withMessage('El nombre del producto es requerido'),
    body('price').isFloat({ min: 0 }).withMessage('El precio debe ser un número positivo'),
    body('stock').optional().isInt({ min: 0 }).withMessage('El stock debe ser un entero positivo'),
    body('categoryIds').optional().isArray().withMessage('categoryIds debe ser un array'),
  ],
  createProduct
);

// PUT    /api/products/:id        — Actualizar producto (dueño o admin)
router.put(
  '/:id',
  authenticate,
  [
    body('name').optional().notEmpty().withMessage('El nombre no puede estar vacío'),
    body('price').optional().isFloat({ min: 0 }).withMessage('El precio debe ser positivo'),
    body('stock').optional().isInt({ min: 0 }).withMessage('El stock debe ser un entero positivo'),
    body('categoryIds').optional().isArray().withMessage('categoryIds debe ser un array'),
  ],
  updateProduct
);

// DELETE /api/products/:id        — Eliminar producto (dueño o admin)
router.delete('/:id', authenticate, deleteProduct);

// POST   /api/products/:id/image  — Subir imagen del producto (dueño o admin)
router.post('/:id/image', authenticate, upload.single('image'), uploadProductImage);

module.exports = router;

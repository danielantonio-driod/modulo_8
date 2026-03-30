const router = require('express').Router();
const { body } = require('express-validator');
const { authenticate, authorizeAdmin } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  uploadAvatar,
  getProfile,
  updateProfile,
} = require('../controllers/userController');

// GET    /api/users         — Listar todos los usuarios (admin)
router.get('/', authenticate, authorizeAdmin, getAllUsers);

// GET    /api/users/:id     — Obtener usuario por ID (autenticado)
router.get('/:id', authenticate, getUserById);

// PUT    /api/users/:id     — Actualizar usuario (propio o admin)
router.put(
  '/:id',
  authenticate,
  [
    body('name').optional().notEmpty().withMessage('El nombre no puede estar vacío'),
    body('email').optional().isEmail().withMessage('El email no es válido'),
  ],
  updateUser
);

// DELETE /api/users/:id     — Eliminar usuario (admin)
router.delete('/:id', authenticate, authorizeAdmin, deleteUser);

// POST   /api/users/:id/avatar  — Subir avatar (propio o admin)
router.post('/:id/avatar', authenticate, upload.single('avatar'), uploadAvatar);

// GET    /api/users/:id/profile — Ver perfil extendido (autenticado)
router.get('/:id/profile', authenticate, getProfile);

// PUT    /api/users/:id/profile — Actualizar perfil extendido (propio o admin)
router.put('/:id/profile', authenticate, updateProfile);

module.exports = router;

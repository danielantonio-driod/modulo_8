const router = require('express').Router();
const { authenticate } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const logService = require('../services/logService');

// Vista principal (HTML dinámico con EJS)
router.get('/', (req, res) => {
  res.render('index', { title: 'Node & Express API — Módulo 8' });
});

// API routes
router.use('/api/auth', require('./authRoutes'));
router.use('/api/users', require('./userRoutes'));
router.use('/api/products', require('./productRoutes'));
router.use('/api/categories', require('./categoryRoutes'));

/**
 * POST /api/upload
 * Endpoint general de subida de archivos (protegido con JWT)
 */
router.post('/api/upload', authenticate, upload.single('file'), (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No se proporcionó ningún archivo',
        data: null,
      });
    }

    logService.info(`Archivo subido: ${req.file.filename} por usuario ${req.user.id}`);

    return res.json({
      status: 'success',
      message: 'Archivo subido exitosamente',
      data: {
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        url: `/uploads/${req.file.filename}`,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

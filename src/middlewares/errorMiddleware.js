const logService = require('../services/logService');

const notFound = (req, res, next) => {
  const error = new Error(`Ruta no encontrada: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || (err.status) || 500;
  const message = err.message || 'Error interno del servidor';

  logService.error(`${statusCode} - ${message} - ${req.method} ${req.originalUrl}`);

  // Handle multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      status: 'error',
      message: 'El archivo supera el tamaño máximo permitido (5 MB)',
      data: null,
    });
  }

  // Handle Sequelize validation errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      status: 'error',
      message: err.errors ? err.errors.map((e) => e.message).join(', ') : message,
      data: null,
    });
  }

  res.status(statusCode).json({
    status: 'error',
    message,
    data: null,
  });
};

module.exports = { notFound, errorHandler };

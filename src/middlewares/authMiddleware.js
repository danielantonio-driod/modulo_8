const { verifyToken } = require('../services/authService');
const { User } = require('../models');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Token no proporcionado. Incluye el header: Authorization: Bearer <token>',
      data: null,
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    const user = await User.findByPk(decoded.id, { attributes: { exclude: ['password'] } });

    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Usuario del token no encontrado',
        data: null,
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      status: 'error',
      message: 'Token inválido o expirado',
      data: null,
    });
  }
};

const authorizeAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      status: 'error',
      message: 'Acceso denegado: se requieren privilegios de administrador',
      data: null,
    });
  }
  next();
};

module.exports = { authenticate, authorizeAdmin };

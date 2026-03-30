require('dotenv').config();
const express = require('express');
const path = require('path');
const morgan = require('morgan');

const { sequelize } = require('./src/models');
const routes = require('./src/routes');
const { errorHandler, notFound } = require('./src/middlewares/errorMiddleware');
const logService = require('./src/services/logService');

const app = express();
const PORT = process.env.PORT || 3000;

// ── View engine ───────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views'));

// ── Static files ──────────────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Body parsers ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── HTTP logger ───────────────────────────────────────────────────────────────
app.use(morgan('dev'));

// ── Request logger to file ────────────────────────────────────────────────────
app.use((req, res, next) => {
  logService.info(`${req.method} ${req.originalUrl}`);
  next();
});

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/', routes);

// ── Error handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── DB sync & server start ────────────────────────────────────────────────────
sequelize
  .authenticate()
  .then(() => {
    console.log('✅ Conexión a SQLite establecida');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('✅ Modelos sincronizados');
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
      logService.info(`Servidor iniciado en puerto ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Error al iniciar la aplicación:', err.message);
    logService.error(`Error de inicio: ${err.message}`);
    process.exit(1);
  });

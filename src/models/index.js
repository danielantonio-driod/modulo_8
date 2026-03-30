const { Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const User = require('./User')(sequelize);
const UserProfile = require('./UserProfile')(sequelize);
const Product = require('./Product')(sequelize);
const Category = require('./Category')(sequelize);

const models = { User, UserProfile, Product, Category, sequelize, Sequelize };

Object.values(models)
  .filter((m) => typeof m.associate === 'function')
  .forEach((m) => m.associate(models));

module.exports = models;

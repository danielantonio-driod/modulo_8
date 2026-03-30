const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { notEmpty: { msg: 'El nombre de la categoría no puede estar vacío' } },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  });

  Category.associate = (models) => {
    Category.belongsToMany(models.Product, {
      through: 'ProductCategory',
      foreignKey: 'categoryId',
      as: 'products',
    });
  };

  return Category;
};

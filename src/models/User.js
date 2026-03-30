const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: { msg: 'El nombre no puede estar vacío' } },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: { msg: 'El email no es válido' } },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.STRING,
      defaultValue: 'user',
      validate: { isIn: { args: [['admin', 'user']], msg: 'El rol debe ser admin o user' } },
    },
    avatar: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
    },
  });

  User.prototype.validatePassword = function (plain) {
    return bcrypt.compare(plain, this.password);
  };

  User.associate = (models) => {
    User.hasOne(models.UserProfile, { foreignKey: 'userId', as: 'profile', onDelete: 'CASCADE' });
    User.hasMany(models.Product, { foreignKey: 'userId', as: 'products', onDelete: 'CASCADE' });
  };

  return User;
};

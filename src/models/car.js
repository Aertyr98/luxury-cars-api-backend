'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Car extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {

    }
  }
  Car.init({
    brand: DataTypes.STRING,
    title: DataTypes.STRING,
    text: DataTypes.TEXT,
    image_url: DataTypes.STRING,
    prices: DataTypes.JSON
  }, {
    sequelize,
    modelName: 'Car',
  });
  return Car;
};
const { Sequelize } = require('sequelize');
const config = require('../../config/config');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Init Sequelize
const sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    dbConfig
);

const db = {};
db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Import models (sequelize-cli searched for car.model.js)
db.Car = require('./car')(sequelize, Sequelize);
db.Order = require('./order')(sequelize, Sequelize);

module.exports = db;
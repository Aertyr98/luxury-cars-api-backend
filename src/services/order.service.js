const { Order } = require('../models');

exports.createOrder = async (orderData) => {
    return await Order.create(orderData);
};
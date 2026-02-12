const orderService = require('../services/order.service');
const asyncHandler = require('../utils/asyncHandler');
const { validateOrderData } = require('../validators/order.validator');

exports.createOrder = asyncHandler(async (req, res) => {
    const orderData = req.body;

    // === VALIDATION ===
    const validationErrors = validateOrderData(orderData);

    // 1. Validation
    if (validationErrors.length > 0) {
        return res.status(400).json({
            message: 'Validation error during order creation.',
            errors: validationErrors
        });
    }

    // 2. Service Call
    const newOrder = await orderService.createOrder(orderData);

    // 3. Response
    res.status(201).json({
        message: 'Order created successfully.',
        orderId: newOrder.id
    });

});
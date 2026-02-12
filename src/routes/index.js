const express = require('express');
const router = express.Router();
const carsRoutes = require('./cars.routes');
const orderRoutes = require('./order.routes');

router.use('/cars', carsRoutes);
router.use('/order', orderRoutes);

router.get('/', (req, res) => {
    res.status(200).json({ message: 'Welcome to Luxury Cars API!', status: 'Online' });
});

module.exports = router;
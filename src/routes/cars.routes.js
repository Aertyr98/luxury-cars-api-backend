const express = require('express');
const router = express.Router();
const carsController = require('../controllers/cars.controller');
const uploadMiddleware = require('../middleware/upload');

// GET /api/cars - user/admin
router.get('/', carsController.getAllCars);

// GET /api/cars/brands - user/admin
router.get('/brands', carsController.getUniqueBrands);

// GET /api/cars/:id - user/admin
router.get('/:id', carsController.getCarById);

// POST /api/cars - admin
router.post('/', uploadMiddleware, carsController.createCar);

// PUT /api/cars/:id - admin
router.put('/:id', uploadMiddleware, carsController.updateCar);

// HARD_DELETE /api/cars/:id - admin
router.delete('/:id', carsController.deleteCar);

module.exports = router;
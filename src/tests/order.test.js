// src/tests/order.test.js
const request = require('supertest');
const app = require('../server');
const db = require('../models');
const redisClient = require('../config/redis.config');

beforeAll(async () => {
    await db.sequelize.authenticate();
});

afterAll(async () => {
    await db.sequelize.close();

    if (redisClient.isOpen) {
        await redisClient.quit();
    }
});

describe('Orders API Integration Tests', () => {

    it('POST /api/order - should create order successfully (Lead Gen mode)', async () => {
        const res = await request(app)
            .post('/api/order')
            .send({
                car_id: 1,
                name: 'John Doe',
                phone: '+48123456789'
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('message', 'Order created successfully.');
    });

    it('POST /api/order - should return 400 for invalid phone number', async () => {
        const res = await request(app)
            .post('/api/order')
            .send({
                car_id: 1,
                name: 'Jane Doe',
                phone: '12345',
                rent_days: 2,
                total_price: 300
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.errors).toContain('Invalid phone number format. Use international format (e.g., +1234567890).');
    });

    it('POST /api/order - should return 400 when fields are missing', async () => {
        const res = await request(app)
            .post('/api/order')
            .send({
                name: 'No Car ID'
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body.errors).toContain('The "car_id" field is required.');
    });
});
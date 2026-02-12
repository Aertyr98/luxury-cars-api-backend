const request = require('supertest');
const app = require('../server');
const db = require('../models');
const redisClient = require('../config/redis.config');
const path = require('path');
const fs = require('fs');

// === CONFIGURATION & HELPERS ===

// Path to a dummy image for testing uploads
const testImagePath = path.join(__dirname, 'test-image.png');
const imagesDir = path.join(__dirname, '../../public/images');

beforeAll(async () => {
    await db.sequelize.authenticate();
    // Create a dummy file for testing multipart uploads
    if (!fs.existsSync(testImagePath)) {
        fs.writeFileSync(testImagePath, 'fake-image-content');
    }
});

afterAll(async () => {
    // Clean up test image and close connection
    if (fs.existsSync(testImagePath)) {
        fs.unlinkSync(testImagePath);
    }

    await db.sequelize.close();

    if (redisClient.isOpen) {
        await redisClient.quit();
    }
});

// === GLOBAL TEST SUITE ===
describe('Cars API Comprehensive Integration Suite', () => {
    let createdCarId;
    let firstFileName;
    let secondFileName;

    // --- SECTION 1: GENERAL READ METHODS ---
    describe('General Read Methods', () => {

        // --- 1. GET: Get brands ---
        it('GET /api/cars/brands - should return 200 and unique brands list', async () => {
            const res = await request(app).get('/api/cars/brands');
            expect(res.statusCode).toEqual(200);
            expect(Array.isArray(res.body)).toBeTruthy();
        });

        // --- 2. GET: Pagination ---
        it('GET /api/cars (Pagination) - should return correct data and meta structure', async () => {
            const res = await request(app).get('/api/cars?page=1&limit=5');
            expect(res.statusCode).toEqual(200);

            // Structure check
            expect(res.body).toHaveProperty('data');
            expect(res.body).toHaveProperty('meta');

            // Logic check
            expect(Array.isArray(res.body.data)).toBeTruthy();
            expect(res.body.data.length).toBeLessThanOrEqual(5);
            expect(res.body.meta.itemsPerPage).toEqual(5);
            expect(res.body.meta.currentPage).toEqual(1);
        });
    });

    // --- SECTION 2: API LOGIC LIFECYCLE (Focus on Logic & Links) ---
    describe('Section 2: API Logic Lifecycle (Standard Logic)', () => {
        let lifecycleCarId;

        it('POST - should create a new car with all fields verified', async () => {
            const res = await request(app)
                .post('/api/cars')
                .field('brand', 'Tesla')
                .field('title', 'Model S Plaid')
                .field('text', 'Fastest accelerating car in production.')
                .field('prices', '[3000, 2500, 2000]')
                .attach('image', testImagePath);

            expect(res.statusCode).toEqual(201);
            expect(res.body).toHaveProperty('id');
            expect(res.body.brand).toBe('Tesla');
            expect(res.body.title).toBe('Model S Plaid');
            expect(res.body.image).toContain('Model_S_Plaid'); // Check slugified name
            lifecycleCarId = res.body.id;
        });

        it('POST - should return 400 if prices are missing (Validation)', async () => {
            const res = await request(app)
                .post('/api/cars')
                .field('brand', 'Tesla')
                .field('title', 'Invalid Car');

            expect(res.statusCode).toEqual(400);
            expect(res.body).toHaveProperty('errors');
            expect(res.body.errors).toContain('The "prices" field is required and must be an array (sent as a JSON string).');
        });

        it('GET - should find the car by ID and check brand list', async () => {
            const resBrands = await request(app).get('/api/cars/brands');
            expect(resBrands.body).toContain('Tesla');

            const resSingle = await request(app).get(`/api/cars/${lifecycleCarId}`);
            expect(resSingle.statusCode).toEqual(200);
            expect(resSingle.body.id).toBe(lifecycleCarId);
            expect(resSingle.body.brand).toBe('Tesla');
        });

        it('PUT - should update via image_url (link) and verify changes', async () => {
            const res = await request(app)
                .put(`/api/cars/${lifecycleCarId}`)
                .field('brand', 'Tesla')
                .field('title', 'Model S Updated')
                .field('text', 'New Updated Text')
                .field('prices', '[3500, 3000, 2500]')
                .field('image_url', '/images/manual_link.png'); // Testing link update

            expect(res.statusCode).toEqual(200);
            expect(res.body.title).toBe('Model S Updated');
            expect(res.body.prices[0]).toBe(3500);
            expect(res.body.image).toContain('manual_link.png');
        });

        it('DELETE - should remove car and verify 404', async () => {
            const res = await request(app).delete(`/api/cars/${lifecycleCarId}`);
            expect(res.statusCode).toEqual(200);

            const check = await request(app).get(`/api/cars/${lifecycleCarId}`);
            expect(check.statusCode).toEqual(404);
        });
    });


    // --- SECTION 3: ULTIMATE FILESYSTEM INTEGRATION ---
    describe('Section 3: Ultimate Lifecycle (Filesystem Check)', () => {
        let integrationCarId;
        let firstFileName;
        let secondFileName;

        it('POST - Should create car and SAVE file A to disk', async () => {
            const res = await request(app)
                .post('/api/cars')
                .field('brand', 'Integration-Test')
                .field('title', 'File A Car')
                .field('text', 'FS Test')
                .field('prices', '[100, 200, 300]')
                .attach('image', testImagePath);

            expect(res.statusCode).toEqual(201);
            integrationCarId = res.body.id;
            firstFileName = res.body.image.split('/').pop();

            // Physical check
            expect(fs.existsSync(path.join(imagesDir, firstFileName))).toBe(true);
        });

        it('PUT - Should replace file A with file B and DELETE file A from disk', async () => {
            const res = await request(app)
                .put(`/api/cars/${integrationCarId}`)
                .field('brand', 'Integration-Test')
                .field('title', 'File B Car')
                .field('text', 'FS Test Replacement')
                .field('prices', '[500, 600, 700]')
                .attach('image', testImagePath); // Re-attach new file

            expect(res.statusCode).toEqual(200);
            secondFileName = res.body.image.split('/').pop();

            // Verify File B exists, File A is physically gone
            expect(fs.existsSync(path.join(imagesDir, secondFileName))).toBe(true);
            expect(fs.existsSync(path.join(imagesDir, firstFileName))).toBe(false);
            expect(firstFileName).not.toBe(secondFileName);
        });

        it('DELETE - Should remove car and DELETE file B from disk', async () => {
            const res = await request(app).delete(`/api/cars/${integrationCarId}`);
            expect(res.statusCode).toEqual(200);

            // Verify DB record is gone
            const check = await request(app).get(`/api/cars/${integrationCarId}`);
            expect(check.statusCode).toEqual(404);

            // Verify File B is physically gone
            expect(fs.existsSync(path.join(imagesDir, secondFileName))).toBe(false);
        });
    });
});


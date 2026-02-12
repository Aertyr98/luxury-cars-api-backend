const swaggerJsdoc = require('swagger-jsdoc');
// Import JSON directly
const swaggerPathsAndComponents = require('./swagger.json');
require('dotenv').config({ path: '../.env' });

// Define base URL using env
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const API_PREFIX = '/api';

// Base structure Open API
const baseDefinition = {
    openapi: '3.0.0',
    info: {
        title: 'Luxury Cars API Documentation',
        version: '1.0.0',
        description: 'API for car data and order processing for the Angular rental app.',
    },
    servers: [
        {
            url: `${BASE_URL}${API_PREFIX}`,
            // url: 'http://localhost:3000/api',
            description: 'API Server',
        },
    ],

    // Merging paths and components from JSON with the base structure
    paths: swaggerPathsAndComponents.paths || {},
    components: swaggerPathsAndComponents.components || {}
};

const options = {
    definition: baseDefinition,
    // Provide an empty array to avoid parsing JSDoc comments
    apis: [],
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
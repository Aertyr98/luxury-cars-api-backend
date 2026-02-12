const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('../swagger');
const {SwaggerTheme} = require('swagger-themes');
require('dotenv').config();

const db = require('./models');

const app = express();
const PORT = process.env.PORT || 3000;

// === THEME SETUP ===
const theme = new SwaggerTheme();
const darkStyle = theme.getBuffer('dark');

const allowedOrigins = [
    'http://localhost:4200', // Local Angular
    'http://127.0.0.1:4200',
    'http://localhost:80',   // Docker Nginx
    'http://localhost',      // Docker Nginx (no port)
    'http://localhost:3000'  // Swagger UI
];

// === MIDDLEWARE ===
app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({extended: true}));

// === STATIC FILE SERVING ===
app.use('/images', express.static(path.join(__dirname, '..', 'public', 'images')));

// === HEALTH CHECK ===
app.get('/health', async (req, res) => {
    const health = {
        uptime: process.uptime(),
        timestamp: new Date(),
        status: 'OK',
        services: {
            db: 'UNKNOWN',
            redis: 'UNKNOWN'
        }
    };

    // 1. Check Database
    try {
        await db.sequelize.authenticate();
        health.services.db = 'UP';
    } catch (e) {
        health.services.db = 'DOWN';
        health.status = 'DEGRADED'; // App is running, but DB is down (Critical)
    }

    // 2. Check Redis
    if (require('./config/redis.config').isReady) {
        // .isOpen implies the socket is open. .isReady implies we can send commands.
        health.services.redis = 'UP';
    } else {
        health.services.redis = 'DOWN';
        // Redis down is NOT critical for basic reads (fallback to DB), so we keep status OK or DEGRADED
        // but we don't switch to 503 unless DB is also down.
    }

    // Determine HTTP Status Code
    // If DB is DOWN -> Service Unavailable (503)
    // If Redis is DOWN -> OK (200) but degraded performance logic handles it internally
    const code = health.status === 'OK' || health.status === 'DEGRADED' ? 200 : 503;
    res.status(code).json(health);
});

// === SWAGGER (API Documentation) ===
const swaggerOptions = {
    customCss: darkStyle,
    customSiteTitle: "Luxury Cars API Docs"
};

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerOptions));

// === ROUTES (Presentation Layer) ===
const apiRoutes = require('./routes/index');
app.use('/api', apiRoutes);

// === SERVER LIFECYCLE ===
// Start server only if file is run directly
if (require.main === module) {
    db.sequelize.authenticate()
        .then(() => {
            console.log('Database connected successfully.');

            const appUrl = process.env.BASE_URL || `http://localhost:${PORT}`;

            app.listen(PORT, () => {
                console.log(`🚀 Server is running on http://localhost:${PORT}`);
                console.log(`API Docs available at: http://localhost:${PORT}/api-docs`);
            });
        })
        .catch(err => {
            console.error('❌ Unable to connect to the database:', err);
            process.exit(1);
        });
}

// Export app for Supertest integration
module.exports = app;
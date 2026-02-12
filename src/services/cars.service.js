const {Op, Sequelize} = require('sequelize');
const db = require('../models');
const {formatCarForResponse} = require('../utils/formatters.util');
const redisClient = require('../config/redis.config');
const { clearCache } = require('../utils/cache.util');
const Car = db.Car;

// === RETRIEVAL SERVICES ===

// Fetch cars with pagination and optional brand filtering
// with Caching
exports.fetchFilteredCars = async (filter, page, limit) => {

    // 1. Generate unique cache key
    const cacheKey = `cars:list:filter=${filter || 'all'}:p=${page}:l=${limit}`;

    // 2. Try Cache
    // Guard Clause
    if (redisClient.isReady) {
        try {
            const cachedData = await redisClient.get(cacheKey);
            if (cachedData) {
                console.log('⚡ Redis: Cache HIT for', cacheKey);
                return JSON.parse(cachedData);
            }
        } catch (err) {
            console.error('Redis GET Error:', err);
        }
    } else {
        console.log('⚠️ Redis is offline. Skipping cache check.');
    }

    console.log('Redis: Cache MISS, fetching from DB...');
    /////CACHE//////

    // 3. Fetch DB
    // Calculate offset for SQL query
    const offset = (page - 1) * limit;
    let whereClause = {};

    const findAllOptions = {
        order: [['id', 'DESC']],
        limit: limit,
        offset: offset
    };

    // Handle brand filter
    if (filter && filter.trim().toLowerCase() !== 'all brands') {
        const cleanFilter = filter.trim().toLowerCase();

        whereClause = {
            [Op.or]: [
                Sequelize.where(Sequelize.fn('lower', Sequelize.col('brand')), {
                    [Op.like]: `%${cleanFilter}%`
                }),
                Sequelize.where(Sequelize.fn('lower', Sequelize.col('title')), {
                    [Op.like]: `%${cleanFilter}%`
                }),
            ]
        };
        findAllOptions.where = whereClause;
    }

    // findAndCountAll is used to get total count for pagination metadata
    const {count, rows} = await Car.findAndCountAll(findAllOptions);
    const formattedCars = rows.map(formatCarForResponse);

    const result = {
        data: formattedCars,
        meta: {
            totalItems: count,
            itemsPerPage: limit,
            currentPage: page,
            totalPages: limit > 0 ? Math.ceil(count / limit) : 1
        }
    };

    // 4. Set Cache for next time
    // Guard Clause
    if (redisClient.isReady) {
        try {
            await redisClient.set(cacheKey, JSON.stringify(result), {
                EX: parseInt(process.env.REDIS_CACHE_TTL) || 3600
            });
        } catch (err) {
            console.error('Redis SET Error:', err);
        }
    }

    return result;
};

// GET (Unique Brands)
exports.fetchUniqueBrands = async () => {
    const brands = await Car.findAll({
        attributes: [
            [Sequelize.fn('DISTINCT', Sequelize.col('brand')), 'brand']
        ],
        order: [['brand', 'ASC']]
    });

    return brands.map(item => item.brand);
};

// GET by ID (Internal use for update/delete file handling)
exports.getCarImageUrl = async (id) => {
    const car = await Car.findByPk(id, {
        attributes: ['id', 'image_url'] // Only fetch necessary fields
    });
    return car ? car.toJSON() : null;
};

// GET by ID (Public API function)
exports.getCarById = async (id) => {
    const car = await Car.findByPk(id);

    if (!car) return null;

    // We use the new helper function to format the response
    return formatCarForResponse(car);
};

// === PERSISTENCE SERVICES ===

// POST
exports.createCar = async (carData) => {
    const newCar = await Car.create(carData);
    await clearCache('cars:*'); // Invalidate cache
    return newCar;
};

// PUT
exports.updateCar = async (id, updateData) => {
    // 1. Update the record
    const [updatedCount] = await Car.update(updateData, {
        where: {id: id}
    });

    if (updatedCount === 0) {
        return null;
    }

    await clearCache('cars:*'); // Invalidate cache

    // 2. Fetch and return updated record
    return await Car.findByPk(id);
};

// HARD_DELETE
exports.deleteCar = async (id) => {
    const deletedCount = await Car.destroy({
        where: {id: id}
    });

    if (deletedCount > 0)
    {
        await clearCache('cars:*');
    } // Invalidate cache

    return deletedCount;
};

// to do
// SOFT_DELETE

exports.formatCarForResponse = formatCarForResponse;
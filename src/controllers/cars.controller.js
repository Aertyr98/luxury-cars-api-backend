const carsService = require('../services/cars.service');
const appConfig = require('../config/app.config');
const {deleteFile} = require('../utils/file.util');
const {parsePrices} = require('../utils/price.util');
const asyncHandler = require('../utils/asyncHandler');
const {validateCarData} = require('../validators/car.validator');
const {formatCarForResponse} = require('../utils/formatters.util');
const { processMediaInput } = require('../utils/media.util');

// === GET METHODS ===

// GET All with Pagination and Filtering
exports.getAllCars = asyncHandler(async (req, res) => {
    // 1. Page: if provided use it, else default from config
    const page = req.query.page ? parseInt(req.query.page) : appConfig.PAGINATION.DEFAULT_PAGE;

    // 2. Limit:
    // If 'limit' param is provided (e.g., ?limit=50), use it.
    // If not provided, use default value from appConfig (10).
    let limit = req.query.limit ? parseInt(req.query.limit) : appConfig.PAGINATION.DEFAULT_LIMIT;

    const filter = req.query.filter;

    // Call service with pagination parameters
    const result = await carsService.fetchFilteredCars(filter, page, limit);

    // Response contains { data: [...], meta: {...} }
    res.json(result);
});

// GET Unique Brands for filtering
exports.getUniqueBrands = asyncHandler(async (req, res) => {
    const brands = await carsService.fetchUniqueBrands();
    res.json(brands);
});

// GET Car by specific ID
exports.getCarById = asyncHandler(async (req, res) => {
    const id = req.params.id;
    const car = await carsService.getCarById(id);

    if (!car) {
        return res.status(404).json({message: `Car with ID ${id} not found.`});
    }
    res.json(car);
});

// === WRITE METHODS ===

// POST - Create a new car entry
exports.createCar = asyncHandler(async (req, res) => {
    const carData = req.body;

    // 1. Process Media (File or URL)
    const mediaResult = processMediaInput(req);
    const image_url_to_save = mediaResult.image_url;
    const uploadedFile = mediaResult.uploadedFile;

    // 2. Parse Prices to array
    carData.prices = parsePrices(carData.prices);

    // 3. Validation
    const validationErrors = validateCarData({...carData, image_url: image_url_to_save});

    if (!image_url_to_save) {
        validationErrors.push('Image file or valid image_url is required.');
    }

    if (validationErrors.length > 0) {
        if (uploadedFile) deleteFile(uploadedFile.path); // Cleanup temp file
        return res.status(400).json({
            message: 'Validation error during car creation.',
            errors: validationErrors
        });
    }

    // 4. Persistence
    const newCarModel = await carsService.createCar({...carData, image_url: image_url_to_save});
    const newCar = carsService.formatCarForResponse(newCarModel);
    res.status(201).json(newCar);
});

// PUT - Update an existing car by ID
exports.updateCar = asyncHandler(async (req, res) => {
    const id = req.params.id;
    const updateData = req.body;
    console.log(`[UpdateCar] Starting update for ID: ${id}`); // LOG

    // 1. Process Media Input
    const mediaResult = processMediaInput(req);
    const newImageUrl = mediaResult.image_url;
    const uploadedFile = mediaResult.uploadedFile;

    let finalUpdateData = {...updateData};

    // 2. Parse Prices
    updateData.prices = parsePrices(updateData.prices);
    finalUpdateData.prices = updateData.prices;

    // 3. Validation
    const validationErrors = validateCarData(updateData);

    // Skip required check only if image is explicitly cleared via empty string
    if (!newImageUrl && newImageUrl !== '') {
        validationErrors.push('Image file or valid image_url is required.');
    }

    // Cleanup if validation fails
    if (validationErrors.length > 0) {
        if (uploadedFile) deleteFile(uploadedFile.path); // Cleanup
        console.error(`[UpdateCar] Validation failed for ID: ${id}`); //LOG
        return res.status(400).json({
            message: 'Validation error during car update.',
            errors: validationErrors
        });
    }

    // 4. File Handling Logic (Replace & Delete Old Local Files)
    const oldCar = await carsService.getCarImageUrl(id);
    const oldImageUrl = oldCar ? oldCar.image_url : null;
    console.log(`[UpdateCar] Old Image URL from DB: ${oldImageUrl}`); //LOG
    console.log(`[UpdateCar] New Image URL from input: ${newImageUrl}`); //LOG

    // --- REPLACE/DELETE IMAGE ---
    if (newImageUrl) {
        finalUpdateData.image_url = newImageUrl;
        console.log(`[UpdateCar] DB update: image_url set to ${newImageUrl}`); //LOG

        // Delete old file if it was local and is being replaced
        if (oldImageUrl && oldImageUrl.startsWith('/images/') && oldImageUrl !== newImageUrl) {
            deleteFile(oldImageUrl); // Delete old local file
            console.log(`[UpdateCar] Action: DELETED old local file: ${oldImageUrl}`); //LOG
        } else if (oldImageUrl && oldImageUrl.startsWith('/images/') && oldImageUrl === newImageUrl) {
            console.log('[UpdateCar] Warning: New URL is same as old local URL. File kept.'); //LOG
        } else if (oldImageUrl && !oldImageUrl.startsWith('/images/')) {
            console.log('[UpdateCar] Old URL was external. Skipping file deletion.'); //LOG
        }
    } else if (newImageUrl === '') { // Case: Set image_url to NULL in DB (explicit clear)
        finalUpdateData.image_url = null;
        console.log(`[UpdateCar] DB update: image_url set to NULL (image cleared).`); //LOG

        // Delete old local file if it existed
        if (oldImageUrl && oldImageUrl.startsWith('/images/')) {
            deleteFile(oldImageUrl);
            console.log(`[UpdateCar] Action: DELETED old local file due to clear request: ${oldImageUrl}`); //LOG
        }
    } else {
        // Keep existing image if no new input provided
        delete finalUpdateData.image_url;
        console.log('[UpdateCar] DB update: image_url field REMOVED from update data (will keep current DB value).'); //LOG
    }
    // ----------------------

    // 5. Update Database Record
    console.log(`[UpdateCar] Final data to DB: ${JSON.stringify(finalUpdateData)}`); //LOG
    const updatedCarModel = await carsService.updateCar(id, finalUpdateData);

    if (updatedCarModel === null) {
        if (uploadedFile) deleteFile(uploadedFile.path); // Cleanup new file if car not found
        console.error(`[UpdateCar] Car with ID ${id} not found.`); //LOG
        return res.status(404).json({message: `Car with ID ${id} not found.`});
    }

    // 6. Response
    console.log(`[UpdateCar] Successfully updated ID: ${id}`); //LOG
    const updatedCar = carsService.formatCarForResponse(updatedCarModel);
    res.status(200).json(updatedCar);
});

// DELETE - Hard delete a car and its local image
exports.deleteCar = asyncHandler(async (req, res) => {
    const id = req.params.id;

    // 1. Get current car info to find file path
    const carToDelete = await carsService.getCarImageUrl(id);

    // 2. Remove record from DB
    const deletedCount = await carsService.deleteCar(id);

    if (deletedCount === 0) {
        return res.status(404).json({message: `Car with ID ${id} not found.`});
    }

    // 3. Clean up physical file if it exists locally
    if (carToDelete && carToDelete.image_url) {
        if (carToDelete.image_url.startsWith('/images/')) {
            deleteFile(carToDelete.image_url);
        }
    }

    res.status(200).json({message: `Car with ID ${id} deleted successfully.`});
});

// to do
// SOFT_DELETE




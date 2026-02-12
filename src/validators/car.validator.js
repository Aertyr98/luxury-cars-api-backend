// --- VALIDATOR: Car Data Validation ---
const validateCarData = (data) => {
    const errors = [];
    const { brand, title, text, prices } = data;

    // --- REQUIRED FIELDS VALIDATION ---

    if (!brand || typeof brand !== 'string' || brand.trim().length === 0) {
        errors.push('The "brand" field is required and must be a non-empty string.');
    } else if (brand.length > 100) {
        errors.push('The "brand" field must not exceed 100 characters.');
    }

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
        errors.push('The "title" field is required and must be a non-empty string.');
    } else if (title.length > 100) {
        errors.push('The "title" field must not exceed 100 characters.');
    }

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
        errors.push('The "text" field is required and must be a non-empty string.');
    } else if (text.length > 500) {
        errors.push('The "text" field must not exceed 500 characters.');
    }

    // --- PRICES VALIDATION ---
    if (!prices || !Array.isArray(prices)) {
        errors.push('The "prices" field is required and must be an array (sent as a JSON string).');
    } else if (prices.length !== 3) {
        errors.push('The "prices" array must contain exactly 3 numeric values.');
    } else if (prices.some(p => typeof p !== 'number' || p <= 0)) {
        errors.push('All values in "prices" must be positive numbers.');
    }

    return errors;
};

module.exports = { validateCarData };
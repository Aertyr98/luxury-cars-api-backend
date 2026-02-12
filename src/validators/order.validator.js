const validateOrderData = (data) => {
    const errors = [];
    const { car_id, name, phone } = data;

    // --- REQUIRED FIELDS ---
    if (!car_id) {
        errors.push('The "car_id" field is required.');
    }

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
        errors.push('The "name" field is required.');
    }

    if (data.rent_days !== undefined && (typeof data.rent_days !== 'number' || data.rent_days <= 0)) {
        errors.push('The "rent_days" field must be a positive number.');
    }


    if (data.total_price !== undefined && (typeof data.total_price !== 'number' || data.total_price <= 0)) {
        errors.push('The "total_price" field must be a positive number.');
    }

    // --- PHONE VALIDATION ---
    // Format: +1234567890 (from 7 to 15 after +)
    const phoneRegex = /^\+\d{7,15}$/;

    if (!phone) {
        errors.push('The "phone" field is required.');
    } else if (!phoneRegex.test(phone)) {
        errors.push('Invalid phone number format. Use international format (e.g., +1234567890).');
    }

    return errors;
};

module.exports = { validateOrderData };
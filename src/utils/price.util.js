// --- HELPER: function for parsing price string to array ---
const parsePrices = (pricesString) => {
    if (!pricesString || typeof pricesString !== 'string') {
        return pricesString; // Return as is (if not a string, it might already be an array)
    }

    let pricesTrimmed = pricesString.trim();

    // 1. Try parsing as JSON (e.g., "[1250, 1150, 1000]")
    try {
        let pricesArray = JSON.parse(pricesTrimmed);

        if (Array.isArray(pricesArray)) {
            const cleanArray = pricesArray
                .map(p => Number(p))
                .filter(p => !isNaN(p) && p > 0);

            if (cleanArray.length === 3) {
                return cleanArray; //JSON SUCCESS
            }
        }
    } catch (e) {
        // JSON parse failed, continue
    }

    // 2. Try comma-separated parsing (e.g., "1250, 1150, 1000")
    // Remove all spaces
    const cleanPricesString = pricesTrimmed.replace(/\s/g, '');

    const priceArray = cleanPricesString
        .split(',')
        .map(p => Number(p))
        .filter(p => !isNaN(p) && p > 0);

    if (priceArray.length === 3) {
        return priceArray; //COMMA SUCCESS
    }

    return null;
};

module.exports = { parsePrices };
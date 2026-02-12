// --- HELPER: Format Car object for API response ---
const formatCarForResponse = (carModel) => {
    if (!carModel) return null;

    const carData = carModel.toJSON();

    // Use BASE_URL from env
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    const imageUrl = carData.image_url;

    // Check for external URL
    const isExternalUrl = imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'));

    // Add full image path
    // If it's an external URL, use as is. If internal, append baseUrl.
    carData.image = isExternalUrl ? imageUrl : `${baseUrl}${imageUrl}`;

    // Remove the raw image_url from the final response
    delete carData.image_url;

    // Enforce field order for consistency
    return {
        id: carData.id,
        brand: carData.brand,
        title: carData.title,
        text: carData.text,
        prices: carData.prices,
        image: carData.image,
        createdAt: carData.createdAt,
        updatedAt: carData.updatedAt
    };
};

module.exports = { formatCarForResponse };
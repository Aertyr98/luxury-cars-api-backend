// --- HELPER: Centralized media input processing ---
// Returns the correct image_url string to save in DB and the file object (if any)
const processMediaInput = (req) => {
    const uploadedFile = req.files && req.files['image'] ? req.files['image'][0] : null;
    const imageUrlField = req.body.image_url;

    let image_url_to_save = null;

    // Priority 1: File uploaded
    if (uploadedFile) {
        image_url_to_save = `/images/${uploadedFile.filename}`;
        console.log(`[Media] Priority 1: File uploaded. URL to save: ${image_url_to_save}`); //LOG
    }
    // Priority 2: Link provided (if no file)
    else if (imageUrlField && typeof imageUrlField === 'string' && imageUrlField.trim().length > 0) {
        const url = imageUrlField.trim();

        // --- NORMALIZATION FIX ---
        const isAbsoluteUrl = url.startsWith('http://') || url.startsWith('https://');
        const isLocalPath = url.startsWith('/images/');

        if (isAbsoluteUrl) {
            image_url_to_save = url; // Save external URL as is
            console.log(`[Media] Priority 2: External URL provided. URL to save: ${image_url_to_save}`);
        } else if (isLocalPath) {
            image_url_to_save = url; // Save local path with prefix as is
            console.log(`[Media] Priority 2: Local path provided. URL to save: ${image_url_to_save}`);
        } else {
            // If it's not an external URL and not a local path with prefix,
            // assume it's a filename/partial path and prepend /images/
            image_url_to_save = `/images/${url}`;
            console.log(`[Media] Priority 2: Non-validated local string provided. Normalized URL to save: ${image_url_to_save}`);
        }
    } else if (imageUrlField === '') {
        // If image_url field is explicitly empty string, treat it as a deliberate removal
        image_url_to_save = '';
        console.log(`[Media] Priority 2: Empty string provided for image_url. URL to save: ''`); //LOG
    } else {
        console.log('[Media] No image file or image_url field found in request body/files.'); //LOG
    }

    return {
        image_url: image_url_to_save,
        uploadedFile: uploadedFile
    };
};

module.exports = { processMediaInput };
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const appConfig = require('../config/app.config');

// Destination for file storage: public/images
const uploadDir = path.join(__dirname, '..', '..', 'public', 'images');

// Ensure the directory exists
if (!fs.existsSync(uploadDir)) {
    console.log(`Creating directory: ${uploadDir}`);
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Get extension
        const ext = path.extname(file.originalname);

        // Use a short random suffix (4 digits) to minimize collisions
        const shortSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit number

        // Slugify title (no need for brand slug here)
        // used titleSlug for cleaner filename
        const titleSlug = (req.body.title || 'car').replace(/\s+/g, '_').replace(/[^\w-]/g, '');

        // Filename: Title_ShortSuffix.ext
        const finalFilename = `${titleSlug}_${shortSuffix}${ext}`;
        console.log(`Multer saving file as: ${finalFilename}`);
        cb(null, finalFilename);
    }
});

// File filter (optional, but highly recommended for security)
const fileFilter = (req, file, cb) => {
    // Check if the file is an image (jpeg, png, webp, etc.)
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        // Reject file
        cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Only image files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        // USE CONFIG
        fileSize: appConfig.MEDIA_MAX_FILE_SIZE_MB * 1024 * 1024
    }
});

const uploadMiddleware = (req, res, next) => {
    // Define allowed fields:
    // 1. 'image': array of files (max 1 based on config)
    // 2. 'image_url': text field (for external links)
    const fields = upload.fields([
        { name: 'image', maxCount: appConfig.MEDIA_MAX_FILES_PER_CAR },
        { name: 'image_url', maxCount: 1 }
    ]);

    fields(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            console.error('Multer error:', err.message);
            return res.status(400).json({
                message: 'File upload error.',
                errors: [err.message]
            });
        } else if (err) {
            console.error('Unknown upload error:', err.message);
            return res.status(500).json({
                message: 'An unknown error occurred during file upload.',
                errors: [err.message]
            });
        }
        next();
    });
};

module.exports = uploadMiddleware;
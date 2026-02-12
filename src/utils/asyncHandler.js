const { deleteFile } = require('./file.util');

// --- HELPER: Wrapper for async controller functions ---
// This handles all try...catch blocks, standardizes error responses,
// and cleans up uploaded files if an error occurs.
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(error => {
        // Centralized error logging
        console.error(`Error in ${fn.name}:`, error);

        // Handle file cleanup if an error occurs after upload
        // We check if Multer populated req.files
        if (req.files && req.files['image']) {
            req.files['image'].forEach(f => deleteFile(f.path));
        }

        // Send generic server error
        res.status(500).json({ message: 'Internal server error.' });
    });
};

module.exports = asyncHandler;
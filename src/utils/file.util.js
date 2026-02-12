const fs = require('fs');
const path = require('path');

// --- HELPER: function for file deletion ---
const deleteFile = (filePath) => {
    if (!filePath) return;

    // FIX FOR WINDOWS: Split string to handle paths correctly cross-platform
    const fileName = filePath.split('/').pop();

    // Construct the full path (assuming this util is in src/utils)
    const fullPath = path.join(__dirname, '..', '..', 'public', 'images', fileName);

    try {
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
            console.log(`[FileUtil] Successfully deleted file: ${fullPath}`);
        } else {
            console.log(`[FileUtil] Warning: File not found, skipping deletion: ${fileName}`);
        }
    } catch (err) {
        console.error(`[FileUtil] Error deleting file: ${fullPath}`, err);
    }
};

module.exports = { deleteFile };
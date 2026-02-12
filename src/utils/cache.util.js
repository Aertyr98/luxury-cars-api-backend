const redisClient = require('../config/redis.config');

// --- HELPER: Invalidate Cache ---
const clearCache = async (pattern) => {
    // Guard Clause: If Redis is offline, skip
    if (!redisClient.isReady) return;

    // Guard Clause: If pattern is missing
    if (!pattern) {
        console.error('[CacheUtil] Error: No pattern provided for cache clearance.');
        return;
    }

    try {
        // Find keys matching the pattern
        const keys = await redisClient.keys(pattern);

        if (keys.length > 0) {
            // Using Promise.all to delete keys individually.
            await Promise.all(keys.map(key => redisClient.unlink(key)));

            console.log(`[CacheUtil] Cleared ${keys.length} keys for pattern: ${pattern}`);
        }
    } catch (err) {
        console.error('[CacheUtil] Error clearing cache:', err);
    }
};

module.exports = { clearCache };
const {createClient} = require('redis');
require('dotenv').config();

const redisUrl = `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`;

// Helper for timestamped logs
const log = (msg) => console.log(`[${new Date().toISOString().split('T')[1].split('.')[0]}] ${msg}`);

const client = createClient({
    url: redisUrl,
    // Fail-Fast Strategy:
    // If the connection is lost, do not queue commands in memory.
    // Throw an error immediately so the app can fall back to the Database.
    disableOfflineQueue: true,
    socket: {
        // Connection Timeout:
        // Abort the connection attempt if it takes longer than 1000ms.
        // Prevents requests from hanging when the network is down.
        connectTimeout: 1000,
        keepAlive: 5000,
        reconnectStrategy: (retries) => {
            // 'retries' implies the number of attempts made so far (0, 1, 2...)

            // 1. Fast Retry Phase (First 5 attempts)
            // Try to reconnect quickly (every 500ms) to handle transient network blips.
            if (retries < 5) {
                const delay = 500;
                log(`⚠️ Redis: Connection lost. Retry #${retries} (Fast mode: ${delay}ms)`);
                return delay;
            }

            // 2. Slow Retry Phase (Infinite)
            // If Redis is down for a while, switch to "Health Check" mode.
            // Retry every 5 seconds to reduce log noise and CPU usage.
            const delay = 5000;
            log(`🛑 Redis: Still offline. Waiting ${delay / 1000}s before next attempt...`);
            return delay;

        }
    }
});

// --- EVENTS ---

client.on('connect', () => {
    // Triggered on every connection attempt
     log('Redis: Initiating connection...');
});

client.on('ready', () => {
    // Triggered only when the client is fully connected and ready to accept commands
    log('🚀 Redis: Ready and connected! (Fail-Fast active)');
});

client.on('end', () => {
     log('Redis: Connection ended.');
});

client.on('error', (err) => {
    // Suppress ECONNREFUSED and ETIMEDOUT logs here,
    // because they are already handled/logged by the reconnectStrategy logic.
    if (err.code !== 'ECONNREFUSED' && err.code !== 'ETIMEDOUT') {
        console.error(`[${new Date().toISOString().split('T')[1].split('.')[0]}] ⚠️ Redis Client Error: ${err.message}`);
    }
});

// --- INITIAL START ---
(async () => {
    try {
        await client.connect();
    } catch (err) {
        // Initial connection failure shouldn't crash the app.
        // The reconnectStrategy will take over from here.
        log('❌ Redis: Initial connection failed. Entering auto-reconnect mode.');
    }
})();

module.exports = client;
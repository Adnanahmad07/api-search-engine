// backend/server.js

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Cache = require('./cache');
const { fetchCityAqi } = require('./aqicnService');




console.log("DEBUG TOKEN:", process.env.AQICN_TOKEN);


const app = express();

const PORT = process.env.PORT || 4000;
const AQICN_TOKEN = process.env.AQICN_TOKEN;
const CACHE_TTL_MS = parseInt(process.env.CACHE_TTL_MS || '300000', 10);
const CACHE_MAX_ENTRIES = parseInt(process.env.CACHE_MAX_ENTRIES || '50', 10);

if (!AQICN_TOKEN) {
    console.warn('⚠️ AQICN_TOKEN is not set in .env. The API will not work correctly.');
}

app.use(cors());
app.use(express.json());

// Initialize cache
const cache = new Cache(CACHE_TTL_MS, CACHE_MAX_ENTRIES);

/**
 * GET /api/air-quality?city=Delhi
 */
app.get('/api/air-quality', async (req, res) => {
    try {
        const city = (req.query.city || '').trim();
        if (!city) {
            return res.status(400).json({
                error: 'Missing required query parameter: city',
            });
        }

        const cacheKey = city.toLowerCase();
        const cached = cache.get(cacheKey);

        if (cached) {
            return res.json({
                ...cached,
                meta: {
                    cached: true,
                    cacheTtlMs: CACHE_TTL_MS,
                },
            });
        }

        if (!AQICN_TOKEN) {
            return res.status(500).json({
                error: 'Server misconfiguration: AQICN token not set',
            });
        }

        const data = await fetchCityAqi(city, AQICN_TOKEN);

        cache.set(cacheKey, data);

        return res.json({
            ...data,
            meta: {
                cached: false,
                cacheTtlMs: CACHE_TTL_MS,
            },
        });
    } catch (err) {
        console.error('Error in /api/air-quality:', err.message);

        if (err.isVendorError) {
            return res.status(502).json({
                error: 'Failed to fetch air quality data from upstream provider',
                details: err.message,
            });
        }

        return res.status(500).json({
            error: 'Internal server error',
            details: err.message,
        });
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        cacheSize: cache.map.size,
    });
});

app.listen(PORT, () => {
    console.log(`✅ Backend server running on http://localhost:${PORT}`);
});


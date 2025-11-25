// backend/aqicnService.js

const axios = require('axios');

function getAqiCategory(aqi) {
    if (aqi == null || isNaN(aqi)) return 'Unknown';
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

function getHealthAdvice(aqi) {
    if (aqi == null || isNaN(aqi)) return 'No health information available.';
    if (aqi <= 50) return 'Air quality is good. Enjoy your day outside!';
    if (aqi <= 100) return 'Air quality is acceptable. Some very sensitive people should limit outdoor exertion.';
    if (aqi <= 150) return 'Sensitive groups should reduce prolonged or heavy outdoor exertion.';
    if (aqi <= 200) return 'Everyone should reduce prolonged or heavy outdoor exertion.';
    if (aqi <= 300) return 'Avoid outdoor exertion. Stay indoors with windows closed if possible.';
    return 'Serious risk. Avoid going outside and follow local health advisories.';
}

async function fetchCityAqi(cityName, token) {
    const url = `https://api.waqi.info/feed/${encodeURIComponent(cityName)}/?token=${token}`;

    const response = await axios.get(url, { timeout: 8000 });

    if (!response.data || response.data.status !== 'ok') {
        const msg = response.data && response.data.data
            ? JSON.stringify(response.data.data)
            : 'Unknown error from AQICN API';
        const err = new Error(`AQICN API error: ${msg}`);
        err.isVendorError = true;
        err.vendorStatus = response.data && response.data.status;
        throw err;
    }

    const raw = response.data.data;

    const aqi = raw.aqi;
    const city = raw.city && raw.city.name;
    const geo = raw.city && raw.city.geo;
    const time = raw.time && raw.time.s;
    const dominantPollutant = raw.dominentpol || raw.dominantpol;

    const pollutants = raw.iaqi || {};

    const normalizedPollutants = Object.fromEntries(
        Object.entries(pollutants).map(([key, val]) => [key, val.v])
    );

    return {
        city,
        aqi,
        category: getAqiCategory(aqi),
        healthAdvice: getHealthAdvice(aqi),
        dominantPollutant,
        pollutants: normalizedPollutants,
        time,
        location: {
            lat: geo && geo[0],
            lon: geo && geo[1],
        },
        source: 'aqicn',
    };
}

module.exports = {
    fetchCityAqi,
};

// backend/cache.js

class Cache {
    constructor(ttlMs, maxEntries) {
        this.ttlMs = ttlMs;
        this.maxEntries = maxEntries;
        this.map = new Map(); // key -> { value, timestamp }
    }

    _isExpired(entry) {
        const now = Date.now();
        return now - entry.timestamp > this.ttlMs;
    }

    get(key) {
        const entry = this.map.get(key);
        if (!entry) return null;

        if (this._isExpired(entry)) {
            this.map.delete(key);
            return null;
        }

        // refresh recency (LRU behavior)
        this.map.delete(key);
        this.map.set(key, { ...entry, timestamp: Date.now() });

        return entry.value;
    }

    set(key, value) {
        if (this.map.has(key)) {
            this.map.delete(key);
        } else if (this.map.size >= this.maxEntries) {
            // delete least recently used (first item in Map)
            const firstKey = this.map.keys().next().value;
            this.map.delete(firstKey);
        }

        this.map.set(key, { value, timestamp: Date.now() });
    }
}

module.exports = Cache;

import React, { useState } from "react";
import axios from "axios";
import "./index.css";
document.documentElement.dataset.theme = "dark";

const getCategory = (aqi) => {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Unhealthy (Sensitive)";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very Unhealthy";
  return "Hazardous";
};

const aqiToColor = (aqi) => {
  if (aqi <= 50) return "#22c55e";
  if (aqi <= 100) return "#eab308";
  if (aqi <= 150) return "#f97316";
  if (aqi <= 200) return "#ef4444";
  if (aqi <= 300) return "#8b5cf6";
  return "#7f1d1d";
};

function App() {
  const [city, setCity] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;

    setLoading(true);
    setError("");
    setData(null);

    try {
      const token = import.meta.env.VITE_AQICN_TOKEN;
      const url = `https://api.waqi.info/feed/${encodeURIComponent(
        trimmed
      )}/?token=${token}`;

      const res = await axios.get(url);

      if (res.data.status !== "ok") {
        setError("City not found / API quota limit.");
        setLoading(false);
        return;
      }

      const raw = res.data.data;

      const normalized = {
        city: raw.city.name,
        aqi: raw.aqi,
        category: getCategory(raw.aqi),
        dominantPollutant: raw.dominentpol,
        pollutants: raw.iaqi
          ? Object.fromEntries(
            Object.entries(raw.iaqi).map(([k, v]) => [k, v.v])
          )
          : {},
        time: raw.time.s,
        location: raw.city.geo
          ? { lat: raw.city.geo[0], lon: raw.city.geo[1] }
          : null,
        meta: { cached: false },
      };

      setData(normalized);

      setHistory((prev) => {
        const exists = prev.find(
          (item) =>
            item.city.toLowerCase() === normalized.city.toLowerCase()
        );
        if (exists) return prev;
        return [
          { city: normalized.city, aqi: normalized.aqi },
          ...prev,
        ].slice(0, 5);
      });
    } catch (err) {
      console.error(err);
      setError("Something went wrong fetching AQI.");
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryClick = (cityName) => {
    setCity(cityName);
  };

  return (
    <div className="app-root">
      <header className="app-header">

        <div
          className="theme-toggle"
          onClick={() =>
            document.documentElement.dataset.theme =
            document.documentElement.dataset.theme === "dark" ? "light" : "dark"
          }
        >
          {document.documentElement.dataset.theme === "dark" ? "☀ Light" : "🌙 Dark"}
        </div>


        <h1>AirWatch – City Air Quality Search</h1>
        <p>Instant real-time air quality results using AQICN API.</p>
      </header>

      <main className="app-main">
        <section className="search-section">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Enter city name (Delhi, Mumbai, London...)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
          </form>

          {error && <div className="error-box">{error}</div>}

          {history.length > 0 && (
            <div className="history">
              <h3>Recent Searches</h3>
              <div className="history-tags">
                {history.map((item) => (
                  <button
                    key={item.city}
                    className="history-tag"
                    onClick={() => handleHistoryClick(item.city)}
                  >
                    {item.city} (AQI: {item.aqi})
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {data && (
          <section className="result-section">
            <div className="aqi-card">
              <div className="aqi-main">
                <div
                  className="aqi-circle"
                  style={{ borderColor: aqiToColor(data.aqi) }}
                >
                  <span className="aqi-value">{data.aqi}</span>
                  <span className="aqi-label">AQI</span>
                </div>
                <div className="aqi-info">
                  <h2>{data.city}</h2>
                  <p
                    className="aqi-category"
                    style={{ color: aqiToColor(data.aqi) }}
                  >
                    {data.category}
                  </p>
                  <p className="aqi-sub">
                    Dominant pollutant:{" "}
                    <strong>
                      {data.dominantPollutant?.toUpperCase() || "Unknown"}
                    </strong>
                  </p>
                  <p className="aqi-sub">
                    Last updated: <strong>{data.time}</strong>
                  </p>

                  {data.location && (
                    <p className="aqi-sub">
                      Coordinates: {data.location.lat},{" "}
                      {data.location.lon}
                    </p>
                  )}

                  <div className="meta">
                    <span>Source: AQICN</span>
                    <span>Cache: No (Live Data)</span>
                  </div>
                </div>
              </div>

              <div className="pollutants-section">
                <h3>Pollutant Breakdown</h3>
                <div className="pollutants-grid">
                  {Object.entries(data.pollutants).map(([key, value]) => (
                    <div key={key} className="pollutant-card">
                      <div className="pollutant-name">
                        {key.toUpperCase()}
                      </div>
                      <div className="pollutant-value">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p>Built using React + AQICN API.</p>
      </footer>
    </div>
  );
}

export default App;

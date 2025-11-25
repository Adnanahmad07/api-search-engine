# 🌍 AirWatch – Real-Time City Air Quality Search Engine

AirWatch is a full-stack Air Quality Index (AQI) search engine that allows users to search any city and get its real-time air quality data.

It uses the **AQICN Open API** for retrieving AQI information and provides a clean, modern user interface with a **Premium Dark/Light theme**, glass-morphism cards, pollutant breakdown, and recent search memory.

This project includes **two components** as required:

- **Backend (Node.js + Express)** → REST API + caching  
- **Frontend (React + Vite)** → modern responsive UI  

---

# 🚀 Features

### 🌐 Frontend
- Search any city and get instant AQI
- Beautiful premium UI (Dark + Light mode)
- Pollutant breakdown (PM2.5, PM10, NO2, SO2, O3, CO, etc.)
- Smooth UX with glassmorphism + animations
- Recent search history (local memory)
- Fully responsive for mobile + desktop

### 🛠 Backend
- REST API built using Node.js + Express
- In-memory LRU caching for repeated queries
- Cache expiry, max size & TTL handling
- Error handling for invalid city / API issues
- Health-check route for system debugging

---

# 🏗️ Project Architecture


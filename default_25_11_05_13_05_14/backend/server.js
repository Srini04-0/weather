require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { getCurrentWeather, getForecast } = require('./weatherService');

const app = express();

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not defined in environment variables');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('MongoDB connected successfully');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// GET /getWeatherData?city=XYZ
app.get('/getWeatherData', async (req, res) => {
  try {
    const city = req.query.city;
    if (!city || city.trim() === '') {
      return res.status(400).json({ error: 'City query parameter is required' });
    }

    const data = await getCurrentWeather(city);
    return res.status(200).json({ city: city.trim(), data });
  } catch (err) {
    if (err.message.includes('not found')) {
      return res.status(404).json({ error: err.message });
    }
    console.error('Error in /getWeatherData:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /forecast?city=XYZ
app.get('/forecast', async (req, res) => {
  try {
    const city = req.query.city;
    if (!city || city.trim() === '') {
      return res.status(400).json({ error: 'City query parameter is required' });
    }

    const data = await getForecast(city);
    return res.status(200).json({ city: city.trim(), data });
  } catch (err) {
    if (err.message.includes('not found')) {
      return res.status(404).json({ error: err.message });
    }
    console.error('Error in /forecast:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

const axios = require('axios');
const mongoose = require('mongoose');

const { Schema } = mongoose;

const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes

const currentWeatherSchema = new Schema({
  city: { type: String, required: true, unique: true, index: true },
  data: {
    temperature: Number,
    humidity: Number,
    windSpeed: Number,
    weatherCondition: String,
    icon: String,
  },
  timestamp: { type: Date, default: Date.now, index: true },
});

const forecastSchema = new Schema({
  city: { type: String, required: true, unique: true, index: true },
  data: [
    {
      date: Date,
      temperature: Number,
      weatherCondition: String,
      icon: String,
    },
  ],
  timestamp: { type: Date, default: Date.now, index: true },
});

const CurrentWeather = mongoose.model('CurrentWeather', currentWeatherSchema);
const Forecast = mongoose.model('Forecast', forecastSchema);

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
if (!OPENWEATHER_API_KEY) {
  throw new Error('OPENWEATHER_API_KEY is not defined in environment variables');
}

const OPENWEATHER_BASE_URL = 'https://api.openweathermap.org/data/2.5';

async function fetchCurrentWeatherFromAPI(city) {
  try {
    const url = `${OPENWEATHER_BASE_URL}/weather`;
    const response = await axios.get(url, {
      params: {
        q: city,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
      },
      timeout: 7000,
    });

    const weather = response.data;
    if (!weather || !weather.main || !weather.weather || !weather.wind) {
      throw new Error('Incomplete weather data from API');
    }

    const data = {
      temperature: weather.main.temp,
      humidity: weather.main.humidity,
      windSpeed: weather.wind.speed,
      weatherCondition: weather.weather[0].description,
      icon: weather.weather[0].icon,
    };

    return data;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      throw new Error(`City "${city}" not found`);
    }
    throw new Error(`Failed to fetch current weather: ${error.message}`);
  }
}

async function fetchForecastFromAPI(city) {
  try {
    const url = `${OPENWEATHER_BASE_URL}/forecast`;
    const response = await axios.get(url, {
      params: {
        q: city,
        appid: OPENWEATHER_API_KEY,
        units: 'metric',
      },
      timeout: 7000,
    });

    const forecastData = response.data;
    if (!forecastData || !forecastData.list || !Array.isArray(forecastData.list)) {
      throw new Error('Incomplete forecast data from API');
    }

    // Extract 5 days forecast at 12:00:00 time each day
    // OpenWeatherMap returns data every 3 hours, so pick ones with time "12:00:00"
    const filtered = forecastData.list.filter((item) =>
      item.dt_txt.includes('12:00:00')
    );

    // Limit to 5 days
    const fiveDayForecast = filtered.slice(0, 5).map((item) => ({
      date: new Date(item.dt * 1000),
      temperature: item.main.temp,
      weatherCondition: item.weather[0].description,
      icon: item.weather[0].icon,
    }));

    return fiveDayForecast;
  } catch (error) {
    if (error.response && error.response.status === 404) {
      throw new Error(`City "${city}" not found`);
    }
    throw new Error(`Failed to fetch forecast: ${error.message}`);
  }
}

async function getCurrentWeather(city) {
  if (!city || typeof city !== 'string' || city.trim() === '') {
    throw new Error('City is required and must be a non-empty string');
  }
  const normalizedCity = city.trim().toLowerCase();

  const cached = await CurrentWeather.findOne({ city: normalizedCity }).exec();

  const now = Date.now();

  if (cached && cached.timestamp && now - cached.timestamp.getTime() < CACHE_DURATION_MS) {
    return cached.data;
  }

  const freshData = await fetchCurrentWeatherFromAPI(city);

  if (cached) {
    cached.data = freshData;
    cached.timestamp = new Date();
    await cached.save();
  } else {
    const newEntry = new CurrentWeather({
      city: normalizedCity,
      data: freshData,
      timestamp: new Date(),
    });
    await newEntry.save();
  }

  return freshData;
}

async function getForecast(city) {
  if (!city || typeof city !== 'string' || city.trim() === '') {
    throw new Error('City is required and must be a non-empty string');
  }
  const normalizedCity = city.trim().toLowerCase();

  const cached = await Forecast.findOne({ city: normalizedCity }).exec();

  const now = Date.now();

  if (cached && cached.timestamp && now - cached.timestamp.getTime() < CACHE_DURATION_MS) {
    return cached.data;
  }

  const freshData = await fetchForecastFromAPI(city);

  if (cached) {
    cached.data = freshData;
    cached.timestamp = new Date();
    await cached.save();
  } else {
    const newEntry = new Forecast({
      city: normalizedCity,
      data: freshData,
      timestamp: new Date(),
    });
    await newEntry.save();
  }

  return freshData;
}

module.exports = {
  getCurrentWeather,
  getForecast,
};

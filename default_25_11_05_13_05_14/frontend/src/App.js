import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import ForecastChart from './components/ForecastChart';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const BACKEND_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

function App() {
  const [city, setCity] = useState('');
  const [query, setQuery] = useState('');
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchWeatherData = useCallback(async (cityName) => {
    if (!cityName || cityName.trim() === '') {
      toast.error('Please enter a city name');
      return;
    }
    setLoading(true);
    try {
      const [weatherRes, forecastRes] = await Promise.all([
        axios.get(`${BACKEND_BASE_URL}/getWeatherData`, {
          params: { city: cityName.trim() },
          timeout: 8000,
        }),
        axios.get(`${BACKEND_BASE_URL}/forecast`, {
          params: { city: cityName.trim() },
          timeout: 8000,
        }),
      ]);

      setCurrentWeather(weatherRes.data.data);
      setForecast(forecastRes.data.data);
      setLastUpdated(new Date());
    } catch (error) {
      if (error.response && error.response.data && error.response.data.error) {
        toast.error(error.response.data.error);
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error('Failed to fetch weather data. Try again later.');
      }
      setCurrentWeather(null);
      setForecast(null);
      setLastUpdated(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = (inputCity) => {
    setQuery(inputCity);
  };

  // Trigger fetch when query changes
  useEffect(() => {
    if (query && query.trim() !== '') {
      fetchWeatherData(query);
      setCity(query);
    }
  }, [query, fetchWeatherData]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    if (!city) return;
    const intervalId = setInterval(() => {
      fetchWeatherData(city);
    }, 5 * 60 * 1000);

    return () => clearInterval(intervalId);
  }, [city, fetchWeatherData]);

  return (
    <div className="min-h-screen flex flex-col items-center px-4 pt-8 pb-12 text-white select-none">
      <header className="mb-8">
        <h1 className="text-5xl font-extrabold drop-shadow-glass text-center tracking-wide">
          Real-Time Weather Dashboard
        </h1>
      </header>

      <SearchBar onSearch={handleSearch} loading={loading} />

      {loading && (
        <p className="mt-6 text-center text-lg font-semibold animate-pulse">
          Loading weather data...
        </p>
      )}

      {!loading && currentWeather && (
        <CurrentWeather city={city} weather={currentWeather} />
      )}

      {!loading && forecast && forecast.length > 0 && (
        <div className="w-full max-w-4xl mt-8">
          <ForecastChart forecast={forecast} />
        </div>
      )}

      {!loading && lastUpdated && (
        <p className="mt-6 text-sm text-center text-gray-300 italic select-text">
          Last updated: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      )}

      <ToastContainer
        position="top-center"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
    </div>
  );
}

export default App;

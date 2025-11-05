import React from 'react';
import PropTypes from 'prop-types';

const ICON_URL = 'https://openweathermap.org/img/wn/';

function CurrentWeather({ city, weather }) {
  if (!weather) return null;

  const {
    temperature,
    humidity,
    windSpeed,
    weatherCondition,
    icon,
  } = weather;

  return (
    <section
      aria-label={`Current weather in ${city}`}
      className="mt-8 bg-glassWhite backdrop-blur-md rounded-3xl shadow-glass max-w-md mx-auto p-8 flex flex-col items-center text-gray-900"
    >
      <h2 className="text-3xl font-semibold mb-4 text-center select-text">{city}</h2>

      <img
        src={`${ICON_URL}${icon}@4x.png`}
        alt={weatherCondition}
        width={128}
        height={128}
        className="mb-4"
        loading="lazy"
        decoding="async"
      />

      <p className="text-6xl font-extrabold mb-2 select-text">
        {Math.round(temperature)}&deg;C
      </p>

      <p className="capitalize text-xl font-semibold mb-6 select-text">
        {weatherCondition}
      </p>

      <div className="flex space-x-8 text-center w-full justify-center">
        <div>
          <p className="text-2xl font-bold select-text">{humidity}%</p>
          <p className="text-sm text-gray-600 select-text">Humidity</p>
        </div>
        <div>
          <p className="text-2xl font-bold select-text">{windSpeed} m/s</p>
          <p className="text-sm text-gray-600 select-text">Wind Speed</p>
        </div>
      </div>
    </section>
  );
}

CurrentWeather.propTypes = {
  city: PropTypes.string.isRequired,
  weather: PropTypes.shape({
    temperature: PropTypes.number.isRequired,
    humidity: PropTypes.number.isRequired,
    windSpeed: PropTypes.number.isRequired,
    weatherCondition: PropTypes.string.isRequired,
    icon: PropTypes.string.isRequired,
  }).isRequired,
};

export default CurrentWeather;

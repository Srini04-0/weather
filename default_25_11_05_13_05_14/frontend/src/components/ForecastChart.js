import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
  Legend
);

function ForecastChart({ forecast }) {
  // Defensive check
  if (!Array.isArray(forecast) || forecast.length === 0) return null;

  const data = useMemo(() => {
    const labels = forecast.map((f) =>
      f.date instanceof Date
        ? f.date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })
        : new Date(f.date).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })
    );

    const temps = forecast.map((f) => Math.round(f.temperature));

    return {
      labels,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: temps,
          fill: true,
          borderColor: '#3b82f6',
          backgroundColor: function (context) {
            const chart = context.chart;
            const {ctx, chartArea} = chart;

            if (!chartArea) {
              // This case happens on initial chart load
              return null;
            }
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(59, 130, 246, 0.5)');
            gradient.addColorStop(1, 'rgba(59, 130, 246, 0)');
            return gradient;
          },
          tension: 0.4,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: '#2563eb',
          borderWidth: 3,
        },
      ],
    };
  }, [forecast]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 700,
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: {
        display: true,
        labels: {
          color: '#e0e7ff',
          font: {
            size: 14,
            weight: '600',
          },
        },
      },
      tooltip: {
        enabled: true,
        backgroundColor: '#2563eb',
        titleColor: '#dbeafe',
        bodyColor: '#dbeafe',
        padding: 10,
        cornerRadius: 6,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#cbd5e1',
          font: { size: 14, weight: '600' },
        },
        grid: {
          display: false,
          drawBorder: false,
        },
      },
      y: {
        beginAtZero: false,
        ticks: {
          color: '#cbd5e1',
          font: { size: 14, weight: '600' },
          stepSize: 2,
        },
        grid: {
          color: 'rgba(203, 213, 225, 0.2)',
          borderDash: [5, 5],
          drawBorder: false,
        },
      },
    },
  }), []);

  return (
    <section
      aria-label="5-day weather forecast"
      className="bg-glassWhite backdrop-blur-md rounded-3xl shadow-glass p-6 h-72 md:h-96"
    >
      <Line data={data} options={options} />
    </section>
  );
}

ForecastChart.propTypes = {
  forecast: PropTypes.arrayOf(
    PropTypes.shape({
      date: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.instanceOf(Date),
      ]).isRequired,
      temperature: PropTypes.number.isRequired,
      weatherCondition: PropTypes.string,
      icon: PropTypes.string,
    })
  ).isRequired,
};

export default ForecastChart;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primaryBlue: '#3b82f6',
        primaryCyan: '#06b6d4',
        glassWhite: 'rgba(255, 255, 255, 0.25)',
        glassBlue: 'rgba(59, 130, 246, 0.15)',
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      },
      dropShadow: {
        glass: '0 4px 30px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
};

import React, { useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import PropTypes from 'prop-types';

function SearchBar({ onSearch, loading }) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading) return;
    const trimmed = inputValue.trim();
    if (trimmed) {
      onSearch(trimmed);
    }
  };

  return (
    <form
      className="w-full max-w-md mx-auto flex items-center bg-glassWhite backdrop-blur-md rounded-full shadow-lg overflow-hidden"
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search city weather"
    >
      <input
        type="search"
        name="city"
        aria-label="City name"
        placeholder="Enter city name"
        className="flex-grow px-4 py-3 bg-transparent text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primaryCyan rounded-l-full"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        disabled={loading}
        autoComplete="off"
      />
      <button
        type="submit"
        aria-label="Search"
        disabled={loading}
        className={`flex items-center justify-center bg-primaryCyan hover:bg-primaryBlue active:bg-blue-700 transition-colors duration-300 px-5 py-3 rounded-r-full focus:outline-none focus:ring-2 focus:ring-primaryBlue disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <FiSearch size={20} color="white" />
      </button>
    </form>
  );
}

SearchBar.propTypes = {
  onSearch: PropTypes.func.isRequired,
  loading: PropTypes.bool,
};

SearchBar.defaultProps = {
  loading: false,
};

export default SearchBar;

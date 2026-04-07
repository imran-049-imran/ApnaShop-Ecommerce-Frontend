import React, { useState } from 'react';
import ProductDisplay from '../../component/ProductDisplay/ProductDisplay';
import './ExploreProduct.css';

const CATEGORIES = [
  "All", "Electronics", "Clothing", "Shoes", "Mobiles",
  "Laptops", "Accessories", "Home & Furniture"
];

const ExploreProduct = () => {
  const [category, setCategory]     = useState('All');
  const [searchText, setSearchText] = useState('');
  const [inputVal, setInputVal]     = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchText(inputVal);
  };

  const handleClear = () => {
    setInputVal('');
    setSearchText('');
  };

  return (
    <div className="ep-wrapper">

      {/* ── Search Bar ── */}
      <div className="ep-search-wrap">
        <form className="ep-form" onSubmit={handleSubmit}>

          {/* Category dropdown */}
          <div className="ep-select-wrap">
            <select
              className="ep-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <span className="ep-chevron" aria-hidden="true">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </span>
          </div>

          {/* Divider */}
          <div className="ep-sep" />

          {/* Search input */}
          <div className="ep-input-wrap">
            <svg className="ep-search-icon" width="16" height="16"
              viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="ep-input"
              placeholder="Search products, brands and more..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              aria-label="Search products"
            />
            {inputVal && (
              <button type="button" className="ep-x" onClick={handleClear} aria-label="Clear">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          {/* Search button */}
          <button className="ep-btn" type="submit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Search</span>
          </button>

        </form>

        {/* Active filter pills */}
        {(category !== 'All' || searchText) && (
          <div className="ep-pills">
            {category !== 'All' && (
              <span className="ep-pill">
                {category}
                <button onClick={() => setCategory('All')}>✕</button>
              </span>
            )}
            {searchText && (
              <span className="ep-pill">
                &ldquo;{searchText}&rdquo;
                <button onClick={handleClear}>✕</button>
              </span>
            )}
            <button
              className="ep-clear-all"
              onClick={() => { setCategory('All'); handleClear(); }}
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* ── Products ── */}
      <div className="ep-products">
        <ProductDisplay category={category} searchText={searchText} />
      </div>

    </div>
  );
};

export default ExploreProduct;
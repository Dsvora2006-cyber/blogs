import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

function Navbar({ searchQuery, onSearchChange }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const value = e.target.value;
    onSearchChange(value);
    // If the user starts searching while reading a single post, return to the dashboard
    if (location.pathname !== '/' && value.trim().length > 0) {
      navigate('/');
    }
  };

  const handleClear = () => {
    onSearchChange('');
  };

  return (
    <header className="app-navbar sticky-top py-2 py-lg-3">
      <div className="container">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
          {/* Brand */}
          <Link to="/" className="text-decoration-none d-flex align-items-center gap-2">
            <span className="brand-mark">
              <i className="bi bi-journal-richtext fs-5"></i>
            </span>
            <div>
              <span className="brand-font fw-bold fs-5 text-dark d-block lh-1">
                BlogSphere
              </span>
              <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                MERN Blog Studio
              </small>
            </div>
          </Link>

          {/* Search Box (centered on desktop, full width on mobile) */}
          <div className="navbar-search-wrap order-3 order-lg-2">
            <i className="bi bi-search search-icon"></i>
            <input
              type="text"
              className="form-control navbar-search-input"
              placeholder="Search blog posts by title..."
              aria-label="Search blog posts by title"
              value={searchQuery}
              onChange={handleInputChange}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={handleClear}
                aria-label="Clear search"
                title="Clear search"
              >
                <i className="bi bi-x-lg" style={{ fontSize: '0.75rem' }}></i>
              </button>
            )}
          </div>

          {/* Right Navigation */}
          <nav className="d-flex align-items-center gap-2 order-2 order-lg-3">
            <Link
              to="/"
              className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                location.pathname === '/'
                  ? 'btn-light border text-dark'
                  : 'btn-outline-secondary border-0'
              }`}
            >
              <i className="bi bi-grid me-1"></i>
              All Posts
            </Link>
            <button
              type="button"
              onClick={() => {
                const scrollToForm = () => {
                  document
                    .getElementById('create-post-form')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                };
                if (location.pathname !== '/') {
                  navigate('/');
                  setTimeout(scrollToForm, 100);
                } else {
                  scrollToForm();
                }
              }}
              className="btn btn-brand btn-sm rounded-pill px-3 d-none d-sm-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-pencil-square"></i>
              Write Post
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Navbar;

import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';
import { assets } from '../../assets/assest';
import './Menubar.css';

// ─── Constants ────────────────────────────────────────────────────────────────
const NAV_LINKS = [
  { label: 'Home',     path: '/'         },
  { label: 'Products', path: '/products' },
  { label: 'Contact',  path: '/contact'  },
];

// ─── Custom hook: active route from URL (no manual state needed) ──────────────
const useActiveRoute = () => {
  const { pathname } = useLocation();
  return pathname;
};

// ─── Component ────────────────────────────────────────────────────────────────
const Menubar = () => {
  const [scrolled,     setScrolled]     = useState(false);
  const [menuOpen,     setMenuOpen]     = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);
  const navigate    = useNavigate();
  const activeRoute = useActiveRoute();

  const { quantities, token, setToken, setQuantities } = useContext(StoreContext);

  // Cart badge count
  const cartCount = Object.values(quantities).filter(qty => qty > 0).length;

  // Navbar shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [activeRoute]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    setToken('');
    setQuantities({});
    setDropdownOpen(false);
    navigate('/');
  };

  const isActive = (path) =>
    path === '/' ? activeRoute === '/' : activeRoute.startsWith(path);

  return (
    <header className={`menubar ${scrolled ? 'menubar--scrolled' : ''}`} role="banner">
      <div className="menubar__container">

        {/* ── LOGO ── */}
        <Link to="/" className="menubar__logo" aria-label="Go to homepage">
          <img src={assets.logo} alt="Store logo" height={40} width={88} loading="eager" />
        </Link>

        {/* ── DESKTOP NAV ── */}
        <nav className="menubar__nav" aria-label="Primary navigation">
          <ul className="menubar__nav-list" role="list">
            {NAV_LINKS.map(({ label, path }) => (
              <li key={path}>
                <Link
                  to={path}
                  className={`menubar__nav-link ${isActive(path) ? 'menubar__nav-link--active' : ''}`}
                  aria-current={isActive(path) ? 'page' : undefined}
                >
                  {label}
                  <span className="menubar__nav-underline" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* ── RIGHT ACTIONS ── */}
        <div className="menubar__actions">

          {/* Cart */}
          <Link to="/cart" className="menubar__cart" aria-label={`Cart, ${cartCount} items`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && (
              <span className="menubar__cart-badge" aria-live="polite">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          {/* Auth */}
          {!token ? (
            <div className="menubar__auth">
              <button className="menubar__btn menubar__btn--ghost" onClick={() => navigate('/login')}>
                Login
              </button>
              <button className="menubar__btn menubar__btn--primary" onClick={() => navigate('/register')}>
                Sign Up
              </button>
            </div>
          ) : (
            <div className="menubar__profile" ref={dropdownRef}>
              <button
                className="menubar__avatar-btn"
                onClick={() => setDropdownOpen(prev => !prev)}
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
                aria-label="User menu"
              >
                <img src={assets.profile} alt="Profile" width={34} height={34} className="menubar__avatar" />
                <svg className={`menubar__chevron ${dropdownOpen ? 'menubar__chevron--open' : ''}`}
                  width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropdownOpen && (
                <ul className="menubar__dropdown" role="menu">
                  <li role="none">
                    <button className="menubar__dropdown-item" role="menuitem"
                      onClick={() => { navigate('/myorders'); setDropdownOpen(false); }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="2" aria-hidden="true">
                        <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                        <rect x="9" y="3" width="6" height="4" rx="1" />
                      </svg>
                      My Orders
                    </button>
                  </li>
                  <li className="menubar__dropdown-divider" role="separator" />
                  <li role="none">
                    <button className="menubar__dropdown-item menubar__dropdown-item--danger"
                      role="menuitem" onClick={handleLogout}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="2" aria-hidden="true">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      Logout
                    </button>
                  </li>
                </ul>
              )}
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            className={`menubar__hamburger ${menuOpen ? 'menubar__hamburger--open' : ''}`}
            onClick={() => setMenuOpen(prev => !prev)}
            aria-expanded={menuOpen}
            aria-label="Toggle mobile menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* ── MOBILE MENU ── */}
      <div className={`menubar__mobile ${menuOpen ? 'menubar__mobile--open' : ''}`}
        aria-hidden={!menuOpen}>
        <nav aria-label="Mobile navigation">
          <ul className="menubar__mobile-list" role="list">
            {NAV_LINKS.map(({ label, path }) => (
              <li key={path}>
                <Link
                  to={path}
                  className={`menubar__mobile-link ${isActive(path) ? 'menubar__mobile-link--active' : ''}`}
                  tabIndex={menuOpen ? 0 : -1}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          {!token ? (
            <div className="menubar__mobile-auth">
              <button className="menubar__btn menubar__btn--ghost menubar__btn--full"
                tabIndex={menuOpen ? 0 : -1} onClick={() => navigate('/login')}>
                Login
              </button>
              <button className="menubar__btn menubar__btn--primary menubar__btn--full"
                tabIndex={menuOpen ? 0 : -1} onClick={() => navigate('/register')}>
                Sign Up
              </button>
            </div>
          ) : (
            <div className="menubar__mobile-auth">
              <button className="menubar__btn menubar__btn--ghost menubar__btn--full"
                tabIndex={menuOpen ? 0 : -1} onClick={() => { navigate('/myorders'); }}>
                My Orders
              </button>
              <button className="menubar__btn menubar__btn--danger menubar__btn--full"
                tabIndex={menuOpen ? 0 : -1} onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Menubar;
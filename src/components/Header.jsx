import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { COMPANY } from '../services/company';
import { useStore } from './StoreContext';
import { buildWaUrl } from '../services/whatsapp';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const { openSampleModal } = useStore();
  const location = useLocation();
  const toggleRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const quoteHref = location.pathname === '/' ? '#quote' : '/contact#quote';
  const waHref = buildWaUrl(
    `Hello ${COMPANY.name}, I would like to enquire about bulk cotton bags.`
  );

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>

      <div className="announcement">
        <span>100% Cotton Bags · Made in India</span>
        <span className="announcement-sep" aria-hidden="true">•</span>
        <span className="announcement-extra">Bulk &amp; custom orders welcome</span>
        <a href={waHref} target="_blank" rel="noopener noreferrer">
          Talk to our team on WhatsApp <span aria-hidden="true">↗</span>
        </a>
      </div>

      <header className="site-header" id="top">
        <div className="container nav-wrap">
          <Link className="brand" to="/" aria-label="SR Master Bags home">
            <span className="brand-mark">
              {logoFailed ? (
                'SR'
              ) : (
                <img
                  src={COMPANY.logoPath}
                  alt="SR Master Bags logo"
                  width="48"
                  height="48"
                  onError={() => setLogoFailed(true)}
                />
              )}
            </span>
            <span className="brand-copy">
              <strong>SR MASTER BAGS</strong>
              <small>cotton · canvas · custom</small>
            </span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/" end>
              Home
            </NavLink>
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/about">
              About
            </NavLink>
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/products">
              Products
            </NavLink>
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/process">
              Our Process
            </NavLink>
            <Link className="nav-link" to="/products#builder">
              Build a Bag
            </Link>
            <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/contact">
              Contact
            </NavLink>
          </nav>

          <div className="nav-actions">
            {location.pathname === '/' ? (
              <a className="button button-dark button-sm nav-cta" href="#quote">
                Request a Quote <span className="btn-arrow" aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link className="button button-dark button-sm nav-cta" to={quoteHref}>
                Request a Quote <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
            )}
            <button
              ref={toggleRef}
              className="menu-toggle"
              id="menuToggle"
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobileMenu"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <div
          ref={menuRef}
          className={`mobile-menu${menuOpen ? ' open' : ''}`}
          id="mobileMenu"
          aria-hidden={!menuOpen}
        >
          <NavLink className={({ isActive }) => (isActive ? 'active' : '')} to="/" end>
            Home
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'active' : '')} to="/about">
            About
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'active' : '')} to="/products">
            Products
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? 'active' : '')} to="/process">
            Our Process
          </NavLink>
          <Link to="/products#builder">Build Your Own Bag</Link>
          <NavLink className={({ isActive }) => (isActive ? 'active' : '')} to="/contact">
            Contact
          </NavLink>
          <div className="mobile-menu-actions">
            {location.pathname === '/' ? (
              <a className="button button-dark" href="#quote" onClick={() => setMenuOpen(false)}>
                Request a Quote <span className="btn-arrow" aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link className="button button-dark" to="/contact#quote">
                Request a Quote <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
            )}
            <button
              className="button button-outline"
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openSampleModal();
              }}
            >
              Request a Sample
            </button>
          </div>
        </div>
      </header>
    </>
  );
}

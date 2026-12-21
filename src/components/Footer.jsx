import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../services/company';

export default function Footer() {
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <footer className="footer">
      <div className="container footer-top">
        <div className="footer-brand-col">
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
              <small>carry a better tomorrow</small>
            </span>
          </Link>
          <p className="footer-tagline">
            100% cotton and canvas bag manufacturing from Vallioor, Tamil Nadu, India. Custom bulk orders, samples and B2B enquiries welcome.
          </p>
        </div>

        <div className="footer-col">
          <strong>Explore</strong>
          <Link to="/">Home</Link>
          <Link to="/about">About us</Link>
          <Link to="/process">Our process</Link>
          <Link to="/products#builder">Build your own bag</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div className="footer-col">
          <strong>Categories</strong>
          <Link to="/products?category=tote">Cotton tote bags</Link>
          <Link to="/products?category=canvas">Canvas tote bags</Link>
          <Link to="/products?category=drawstring">Drawstring bags</Link>
          <Link to="/products?category=grocery">Grocery &amp; shopping</Link>
          <Link to="/products?category=corporate">Corporate gift bags</Link>
        </div>

        <div className="footer-col footer-contact-col">
          <strong>Contact</strong>
          <a href={COMPANY.phoneHref}>{COMPANY.phoneDisplay}</a>
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          <span>
            House No. 8, First Kamarajar Street,
            <br />
            TB Road, Vallioor 627117,
            <br />
            Tamil Nadu, India
          </span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 SR Master Bags. All rights reserved.</span>
        <span>100% Cotton Bags Made in India.</span>
      </div>
    </footer>
  );
}

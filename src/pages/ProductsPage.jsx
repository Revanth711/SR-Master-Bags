import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FILTER_OPTIONS } from '../services/products';
import { useStore } from '../components/StoreContext';
import { usePageMeta } from '../services/usePageMeta';
import ProductCard from '../components/ProductCard';
import BagBuilder from '../components/BagBuilder';

export default function ProductsPage() {
  usePageMeta(
    'Products & Custom Bag Builder | SR Master Bags',
    'Explore cotton tote bags, canvas bags, drawstring pouches, grocery bags, corporate gift bags and build your custom bag specification with SR Master Bags.'
  );

  const { products, openProductModal, openSampleModal } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialParam = searchParams.get('category') || 'all';
  const isValidCat = FILTER_OPTIONS.some((f) => f.id === initialParam);
  const [activeFilter, setActiveFilter] = useState(isValidCat ? initialParam : 'all');

  useEffect(() => {
    const param = searchParams.get('category') || 'all';
    if (FILTER_OPTIONS.some((f) => f.id === param)) {
      setActiveFilter(param);
    }
  }, [searchParams]);

  const handleFilterClick = (id) => {
    setActiveFilter(id);
    if (id === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: id });
    }
  };

  const filtered = products.filter((p) => activeFilter === 'all' || p.category === activeFilter);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div className="page-hero-content">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>Products</span>
            </nav>
            <span className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" /> Core Catalogue
            </span>
            <h1>
              Cotton &amp; canvas bags for <em>every</em> carry.
            </h1>
            <p>
              Filter our core collection across 8 B2B categories, inspect product galleries and specifications, or build your own custom bag brief below.
            </p>
            <div className="hero-actions" style={{ marginBottom: 0 }}>
              <a className="button button-dark" href="#builder">
                Build Your Own Bag <span className="btn-arrow" aria-hidden="true">↓</span>
              </a>
              <button className="button button-outline" type="button" onClick={() => openSampleModal()}>
                Request a Sample
              </button>
            </div>
          </div>
          <div className="page-hero-media">
            <img
              src="/images/5.jpg"
              width="1200"
              height="800"
              fetchPriority="high"
              alt="Collection of natural cotton and canvas tote and grocery bags"
            />
          </div>
        </div>
      </section>

      <section className="section section-linen" id="catalogue">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">Browse by Category</span>
              <h2>
                Explore the full <em>collection.</em>
              </h2>
            </div>
            <p>Click any bag to open its photo gallery, specification list, WhatsApp enquiry button and related styles.</p>
          </div>

          <div className="catalogue-toolbar">
            <div className="filter-row" id="filters" role="toolbar" aria-label="Filter products by category">
              {FILTER_OPTIONS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter${activeFilter === f.id ? ' active' : ''}`}
                  aria-pressed={activeFilter === f.id}
                  onClick={() => handleFilterClick(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <span className="catalogue-count" aria-live="polite">
              {filtered.length
                ? `Showing ${filtered.length} of ${filtered.length} product${filtered.length === 1 ? '' : 's'}`
                : '0 products found'}
            </span>
          </div>

          <div className="product-grid" id="productGrid">
            {filtered.length > 0 ? (
              filtered.map((product) => (
                <ProductCard key={product.id} product={product} onSelect={openProductModal} />
              ))
            ) : (
              <div className="product-empty-state">
                <h3>No products in this view</h3>
                <p>
                  {products.length === 0
                    ? 'The local catalogue is currently empty. Add products in the admin preview or contact our team for custom manufacturing options.'
                    : 'Try selecting another category or send us your custom bag brief.'}
                </p>
                <Link className="button button-dark button-sm" to="/contact#quote">
                  Discuss a custom order <span className="btn-arrow">↗</span>
                </Link>
              </div>
            )}
          </div>

          <div className="catalogue-note">
            <div className="catalogue-note-copy">
              <span className="note-icon" aria-hidden="true">✦</span>
              <div>
                <strong>Need a specification not listed above?</strong>
                <p>Final GSM, exact dimensions, colour dyeing, printing options and MOQs are confirmed per enquiry.</p>
              </div>
            </div>
            <div className="catalogue-note-actions">
              <button className="button button-light" type="button" onClick={() => openSampleModal()}>
                Request a Sample
              </button>
              <Link className="button button-outline-light" to="/contact#quote">
                Send Custom Brief <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-paper" id="builder">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">Interactive Configurator</span>
              <h2>
                Build your own <em>bag.</em>
              </h2>
            </div>
            <p>
              Explore customization possibilities and send your exact specification directly to our team via WhatsApp or as a sample request.
            </p>
          </div>
          <BagBuilder />
        </div>
      </section>
    </>
  );
}

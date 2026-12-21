import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../services/company';
import { FILTER_OPTIONS } from '../services/products';
import { useStore } from '../components/StoreContext';
import { usePageMeta } from '../services/usePageMeta';
import ProductCard from '../components/ProductCard';
import QuoteForm from '../components/QuoteForm';

const HOME_FILTERS = FILTER_OPTIONS.filter((f) => f.id !== 'promotional');

export default function HomePage() {
  usePageMeta(
    'SR Master Bags | 100% Cotton Bags Made in India',
    'SR Master Bags manufactures 100% cotton, canvas and custom reusable bags in Vallioor, Tamil Nadu, India for wholesale, retail, corporate and export enquiries.'
  );

  const { products, openProductModal, openSampleModal } = useStore();
  const [activeFilter, setActiveFilter] = useState('all');

  const filtered = products.filter((p) => activeFilter === 'all' || p.category === activeFilter);
  const visible = filtered.slice(0, 8);

  return (
    <>
      {/* A. HERO SECTION */}
      <section className="hero" id="home">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" /> Cotton bag manufacturer · Vallioor, India
            </div>
            <h1>
              Carry a <em>better</em>
              <br />
              tomorrow.
            </h1>
            <p className="hero-lede">100% Cotton Bags Made in India.</p>
            <p className="hero-copy">
              We manufacture plain, gusseted, drawstring and custom-printed cotton and canvas bags for wholesale buyers, retailers, corporate teams, event organizers and international importers.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#quote">
                Request Wholesale Quote <span className="btn-arrow" aria-hidden="true">↗</span>
              </a>
              <button className="button button-outline" type="button" onClick={() => openSampleModal()}>
                Request a Sample
              </button>
            </div>
            <div className="hero-meta-row" aria-label="Manufacturing focus">
              <div className="hero-meta-item">
                <strong>100% Cotton</strong>
                <span>Natural fabric focus</span>
              </div>
              <div className="hero-meta-item">
                <strong>Made in India</strong>
                <span>Vallioor, Tamil Nadu</span>
              </div>
              <div className="hero-meta-item">
                <strong>B2B Custom</strong>
                <span>Bulk orders to brief</span>
              </div>
            </div>
          </div>

          <div className="hero-media">
            <div className="hero-photo-frame">
              <img
                src="/images/1.jpg"
                width="1954"
                height="977"
                fetchPriority="high"
                alt="Three natural unbleached gusseted cotton tote bags manufactured in India style"
              />
            </div>
            <div className="hero-caption-bar">
              <span>
                <strong>Custom sizes &amp; finishes</strong> — plain or branded
              </span>
              <Link className="text-link" to="/products">Browse catalogue →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* B. COMPANY INTRODUCTION */}
      <section className="section section-paper" id="about">
        <div className="container intro-grid">
          <div className="intro-media">
            <img
              src="/images/8.jpg"
              width="1536"
              height="1024"
              loading="lazy"
              alt="Cotton tote bag stitching process at a sewing station with stacked finished bags"
            />
          </div>
          <div className="intro-content">
            <span className="section-label">About SR Master Bags</span>
            <h2>
              Practical cotton bags crafted for <em>business</em> buyers.
            </h2>
            <p className="large-copy">
              SR Master Bags is a cotton and canvas bag manufacturing unit based in Vallioor, Tamil Nadu, India.
            </p>
            <p>
              Founded by <strong>{COMPANY.founder}</strong> in {COMPANY.foundedYear}, we focus on cutting, stitching, finishing and quality-checking reusable fabric bags for businesses that want reliable, customizable bulk packaging without single-use plastic.
            </p>
            <div className="intro-facts">
              <div className="intro-fact">
                <strong>Core Capabilities</strong>
                <span>Fabric cutting, stitching, finishing &amp; inspection</span>
              </div>
              <div className="intro-fact">
                <strong>Who We Serve</strong>
                <span>Retailers, corporates, events, wholesalers &amp; importers</span>
              </div>
            </div>
            <div className="hero-actions" style={{ marginBottom: 0 }}>
              <Link className="text-link" to="/about">
                Read our company story <span aria-hidden="true">→</span>
              </Link>
              <Link className="text-link" to="/process">
                See our 10-step process <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* C. PRODUCT CATALOGUE PREVIEW */}
      <section className="section section-linen" id="products">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">Product Catalogue</span>
              <h2>
                Made for <em>every</em> kind of carry.
              </h2>
            </div>
            <p>
              Select any style to view full specifications, photo gallery and sample request options. Exact GSM, dimensions and MOQ are confirmed on enquiry.
            </p>
          </div>

          <div className="catalogue-toolbar">
            <div className="filter-row" id="filters" role="toolbar" aria-label="Filter product preview">
              {HOME_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter${activeFilter === f.id ? ' active' : ''}`}
                  aria-pressed={activeFilter === f.id}
                  onClick={() => setActiveFilter(f.id)}
                >
                  {f.shortLabel}
                </button>
              ))}
            </div>
            <span className="catalogue-count" aria-live="polite">
              {filtered.length
                ? `Showing ${visible.length} of ${filtered.length} product${filtered.length === 1 ? '' : 's'}`
                : '0 products found'}
            </span>
          </div>

          <div className="product-grid" id="productGrid">
            {visible.length > 0 ? (
              visible.map((product) => (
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
                <strong>Explore all 12 core styles or configure your own bag.</strong>
                <p>We cut and stitch custom dimensions, handle styles, gussets, pockets and branding to match your brief.</p>
              </div>
            </div>
            <div className="catalogue-note-actions">
              <Link className="button button-light" to="/products">
                View full catalogue <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
              <Link className="button button-outline-light" to="/products#builder">
                Build Your Own Bag
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* D. WHY CHOOSE US */}
      <section className="section section-paper">
        <div className="container strengths-layout">
          <div className="strengths-intro">
            <span className="section-label">Why Choose SR Master Bags</span>
            <h2>
              Honest manufacturing built around your <em>brief.</em>
            </h2>
            <p>
              We focus on clear communication, dependable stitching and flexible customization for B2B buyers — with zero inflated claims.
            </p>
            <div className="strengths-photo">
              <img
                src="/images/4.jpg"
                width="800"
                height="800"
                loading="lazy"
                alt="Rolls of natural unbleached cotton canvas fabric prepared for cutting"
              />
            </div>
          </div>

          <div className="strengths-grid">
            <article className="strength-item">
              <span className="strength-num">01</span>
              <h3>Custom Manufacturing</h3>
              <p>Tailor bag dimensions, fabric selection, handle drop, gusset depth and finishing details to match your product line.</p>
            </article>
            <article className="strength-item">
              <span className="strength-num">02</span>
              <h3>Bulk Order Support</h3>
              <p>Structured workflow designed for wholesale quantities, retail rollouts, corporate gifting kits and event campaigns.</p>
            </article>
            <article className="strength-item">
              <span className="strength-num">03</span>
              <h3>Product Customization</h3>
              <p>Add custom logo prints, pocket panels, optional zippers or cord closures coordinated around your approved artwork.</p>
            </article>
            <article className="strength-item">
              <span className="strength-num">04</span>
              <h3>Cutting &amp; Stitching Focus</h3>
              <p>Dedicated cut-and-sew production using sourced cotton and canvas fabrics prepared to agreed order specifications.</p>
            </article>
            <article className="strength-item">
              <span className="strength-num">05</span>
              <h3>Quality Inspection</h3>
              <p>Each batch goes through stitching checks, thread trimming, measurement verification and careful folding before packing.</p>
            </article>
            <article className="strength-item">
              <span className="strength-num">06</span>
              <h3>Business-Focused Service</h3>
              <p>Direct WhatsApp and email communication from sample approval to final dispatch from Vallioor, Tamil Nadu.</p>
            </article>
          </div>
        </div>
      </section>

      {/* E. MANUFACTURING PROCESS PREVIEW */}
      <section className="section section-cream" id="process">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">How Orders Move</span>
              <h2>
                A clear, careful <em>workflow.</em>
              </h2>
            </div>
            <p>From your initial requirement to final dispatch, every stage is confirmed before moving forward.</p>
          </div>

          <div className="process-preview-grid">
            <article className="step-card">
              <div className="step-card-img">
                <img src="/images/7.jpg" width="1500" height="1500" loading="lazy" alt="Four sizes of natural cotton tote bags lined up for comparison" />
              </div>
              <div className="step-card-body">
                <span className="step-num">STEP 01–02</span>
                <h3>Brief &amp; Specification</h3>
                <p>Confirm bag category, size, fabric weight, handle style, printing brief, quantity and sample requirement.</p>
              </div>
            </article>
            <article className="step-card">
              <div className="step-card-img">
                <img src="/images/4.jpg" width="800" height="800" loading="lazy" alt="Natural cotton canvas fabric rolls ready for cutting" />
              </div>
              <div className="step-card-body">
                <span className="step-num">STEP 03–04</span>
                <h3>Preparation &amp; Cutting</h3>
                <p>Sourced cotton or canvas fabric is inspected and cut accurately to match approved bag patterns and gussets.</p>
              </div>
            </article>
            <article className="step-card">
              <div className="step-card-img">
                <img src="/images/8.jpg" width="1536" height="1024" loading="lazy" alt="Sewing machine stitching cotton tote bags in batch production" />
              </div>
              <div className="step-card-body">
                <span className="step-num">STEP 05–06</span>
                <h3>Stitching &amp; Branding</h3>
                <p>Panels and handles are stitched with reinforcement. Custom printing is coordinated per your artwork brief.</p>
              </div>
            </article>
            <article className="step-card">
              <div className="step-card-img">
                <img src="/images/3.jpg" width="1080" height="1080" loading="lazy" alt="Finished row of natural cotton tote bags ready for inspection and packing" />
              </div>
              <div className="step-card-body">
                <span className="step-num">STEP 07–10</span>
                <h3>Inspection &amp; Dispatch</h3>
                <p>Finished bags are quality checked, trimmed, packed neatly in bulk cartons and dispatched from Vallioor.</p>
              </div>
            </article>
          </div>

          <div style={{ marginTop: 28 }}>
            <Link className="text-link" to="/process">
              View full 10-step manufacturing process <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* F. CUSTOMIZATION / BUILD YOUR OWN BAG */}
      <section className="section section-paper">
        <div className="container">
          <div className="feature-split">
            <div className="feature-split-copy">
              <span className="section-label">Customization Studio</span>
              <h2>
                Put your brand on something <em>worth keeping.</em>
              </h2>
              <p>
                Plan your bag specification before requesting a quote. Explore bag styles, fabrics, handles, colours, gussets, pockets, closures and logo placements interactively.
              </p>
              <ul className="feature-checklist">
                <li>Bag category &amp; dimensions</li>
                <li>Cotton &amp; canvas fabric choices</li>
                <li>Handle style &amp; drop length</li>
                <li>Gussets, pockets &amp; zippers</li>
                <li>Natural &amp; dyed bag colours</li>
                <li>Printing &amp; logo placement</li>
              </ul>
              <div className="feature-split-actions">
                <Link className="button button-light" to="/products#builder">
                  Build Your Own Bag <span className="btn-arrow" aria-hidden="true">↗</span>
                </Link>
                <button className="button button-outline-light" type="button" onClick={() => openSampleModal()}>
                  Request a Sample
                </button>
              </div>
            </div>
            <div className="feature-split-media">
              <img
                src="/images/6.jpg"
                width="1254"
                height="1254"
                loading="lazy"
                alt="Three natural cotton tote bags showing custom logo placement options"
              />
            </div>
          </div>
        </div>
      </section>

      {/* G. REQUEST A SAMPLE HIGHLIGHT */}
      <section className="section section-linen" style={{ paddingTop: 64, paddingBottom: 64 }}>
        <div className="container">
          <div className="sample-banner">
            <div className="sample-banner-media">
              <img
                src="/images/12.jpg"
                width="1672"
                height="941"
                loading="lazy"
                alt="Folded natural cotton fabric with cotton bolls and reusable tote bag on a sunlit table"
              />
            </div>
            <div className="sample-banner-copy">
              <span className="section-label">Evaluate Before Bulk</span>
              <h2>
                Start with a physical <em>sample.</em>
              </h2>
              <p>
                Review fabric weight, stitching quality, handle comfort and sizing firsthand before committing to your wholesale order. Share your sample brief and our team will respond with next steps via WhatsApp or email.
              </p>
              <button className="button button-dark" type="button" onClick={() => openSampleModal()}>
                Request a Sample <span className="btn-arrow" aria-hidden="true">↗</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* H. WHO WE SERVE */}
      <section className="section section-paper">
        <div className="container">
          <div className="section-heading section-heading-center">
            <span className="section-label">Who We Serve</span>
            <h2>
              Reusable packaging for <em>growing</em> businesses.
            </h2>
            <p>We work directly with domestic and international B2B buyers looking for customizable cotton and canvas bags.</p>
          </div>

          <div className="buyers-grid">
            <article className="buyer-card">
              <div className="buyer-card-img">
                <img src="/images/18.jpg" width="1536" height="1024" loading="lazy" alt="Colorful printed cotton tote bags suited for retail businesses" />
              </div>
              <div className="buyer-card-body">
                <h3>Retail Businesses</h3>
                <p>Custom-branded carry bags for apparel boutiques, bookstores, pharmacies, gifting stores and retail chains.</p>
                <div className="buyer-card-examples"><strong>Ideal styles:</strong> Plain Tote, Printed Tote, Gusseted Bag</div>
                <Link className="text-link" to="/products?category=tote">Explore retail bags →</Link>
              </div>
            </article>

            <article className="buyer-card">
              <div className="buyer-card-img">
                <img src="/images/15.jpg" width="1500" height="2000" loading="lazy" alt="Deep forest green dyed canvas tote bag for corporate gifting" />
              </div>
              <div className="buyer-card-body">
                <h3>Corporate Companies</h3>
                <p>Thoughtful reusable bags for employee onboarding kits, client gifts, internal programs and corporate milestones.</p>
                <div className="buyer-card-examples"><strong>Ideal styles:</strong> Corporate Gift Bag, Dyed Canvas Tote</div>
                <Link className="text-link" to="/products?category=corporate">Explore corporate bags →</Link>
              </div>
            </article>

            <article className="buyer-card">
              <div className="buyer-card-img">
                <img src="/images/6.jpg" width="1254" height="1254" loading="lazy" alt="Custom logo printed cotton bags for events and exhibitions" />
              </div>
              <div className="buyer-card-body">
                <h3>Event Organizers</h3>
                <p>Lightweight, high-visibility cotton bags for conferences, trade exhibitions, workshops and promotional drives.</p>
                <div className="buyer-card-examples"><strong>Ideal styles:</strong> Event &amp; Conference Bag, Printed Tote</div>
                <Link className="text-link" to="/products?category=promotional">Explore event bags →</Link>
              </div>
            </article>

            <article className="buyer-card">
              <div className="buyer-card-img">
                <img src="/images/5.jpg" width="1200" height="800" loading="lazy" alt="Natural canvas grocery and market bags for eco-friendly stores" />
              </div>
              <div className="buyer-card-body">
                <h3>Organic &amp; Eco Businesses</h3>
                <p>Unbleached, plastic-free cotton packaging for grocery shops, organic food brands, bakeries and zero-waste stores.</p>
                <div className="buyer-card-examples"><strong>Ideal styles:</strong> Canvas Grocery Bag, Natural Cotton Bag</div>
                <Link className="text-link" to="/products?category=grocery">Explore grocery bags →</Link>
              </div>
            </article>

            <article className="buyer-card">
              <div className="buyer-card-img">
                <img src="/images/3.jpg" width="1080" height="1080" loading="lazy" alt="Bulk row of natural cotton tote bags for wholesale distributors" />
              </div>
              <div className="buyer-card-body">
                <h3>Wholesale Distributors</h3>
                <p>Consistent blank and custom-sized cotton bags ready for resellers, promotional distributors and regional supply.</p>
                <div className="buyer-card-examples"><strong>Ideal styles:</strong> Plain Tote, Heavy-Duty Canvas, Drawstring</div>
                <Link className="text-link" to="/contact#quote">Request wholesale quote →</Link>
              </div>
            </article>

            <article className="buyer-card">
              <div className="buyer-card-img">
                <img src="/images/16.jpg" width="1200" height="1200" loading="lazy" alt="Heavy cotton gusseted canvas bag for international export enquiries" />
              </div>
              <div className="buyer-card-body">
                <h3>International Importers</h3>
                <p>Private-label cut-and-sew enquiries tailored to your specifications, sample approval and bulk packing preferences.</p>
                <div className="buyer-card-examples"><strong>Ideal styles:</strong> Private Label Production, Gusseted Canvas</div>
                <Link className="text-link" to="/products?category=private-label">Discuss private label →</Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* I. FINAL B2B ENQUIRY SECTION */}
      <section className="section section-forest" id="quote">
        <div className="container quote-grid">
          <div className="quote-info">
            <span className="section-label">Start an Enquiry</span>
            <h2>
              Let’s make something <em>worth carrying.</em>
            </h2>
            <p>
              Share your requirement and quantities to discuss fabric choices, sample production, printing options and bulk timelines.
            </p>

            <div className="contact-list">
              <div className="contact-item">
                <span className="contact-item-label">WhatsApp &amp; Phone</span>
                <a href={COMPANY.phoneHref}>{COMPANY.phoneDisplay}</a>
              </div>
              <div className="contact-item">
                <span className="contact-item-label">Email</span>
                <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </div>
              <div className="contact-item">
                <span className="contact-item-label">Manufacturing Address</span>
                <span>
                  {COMPANY.addressLine1},
                  <br />
                  {COMPANY.addressLine2}
                </span>
              </div>
            </div>

            <div className="quote-quick-actions">
              <button className="button button-light button-sm" type="button" onClick={() => openSampleModal()}>
                Request a Sample
              </button>
              <a
                className="button button-outline-light button-sm"
                href={`https://wa.me/${COMPANY.waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Direct WhatsApp ↗
              </a>
            </div>
          </div>

          <QuoteForm idPrefix="q" formId="quoteForm" />
        </div>
      </section>
    </>
  );
}

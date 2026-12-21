import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { COMPANY } from '../services/company';
import { usePageMeta } from '../services/usePageMeta';
import QuoteForm from '../components/QuoteForm';
import SampleForm from '../components/SampleForm';

export default function ContactPage() {
  usePageMeta(
    'Contact SR Master Bags | Request a Quote or Sample',
    'Contact SR Master Bags in Vallioor, Tamil Nadu for cotton bag samples, bulk wholesale quotes, custom printing and export enquiries.'
  );

  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.hash === '#sample' ? 'sample' : 'quote');

  useEffect(() => {
    if (location.hash === '#sample') setActiveTab('sample');
    if (location.hash === '#quote') setActiveTab('quote');
  }, [location.hash]);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div className="page-hero-content">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>Contact</span>
            </nav>
            <span className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" /> Start a Conversation
            </span>
            <h1>
              Let’s discuss your <em>next</em> bag order.
            </h1>
            <p>
              Reach our Vallioor team directly via WhatsApp, phone or email for bulk pricing, custom bag specifications, samples and export enquiries.
            </p>
            <div className="hero-actions" style={{ marginBottom: 0 }}>
              <a
                className="button button-dark"
                href={`https://wa.me/${COMPANY.waNumber}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chat on WhatsApp <span className="btn-arrow" aria-hidden="true">↗</span>
              </a>
              <a className="button button-outline" href={`mailto:${COMPANY.email}`}>
                Email Us
              </a>
            </div>
          </div>
          <div className="page-hero-media">
            <img
              src="/images/1.jpg"
              width="1954"
              height="977"
              fetchPriority="high"
              alt="Natural cotton tote bags from SR Master Bags"
            />
          </div>
        </div>
      </section>

      <section className="section section-linen">
        <div className="container">
          <div className="contact-cards-grid">
            <article className="contact-card">
              <span className="section-label">WhatsApp</span>
              <h3>Fastest Enquiry</h3>
              <a href={`https://wa.me/${COMPANY.waNumber}`} target="_blank" rel="noopener noreferrer">
                {COMPANY.phoneDisplay} ↗
              </a>
              <p>Share bag photos, reference sizes, artwork or order quantities directly.</p>
            </article>
            <article className="contact-card">
              <span className="section-label">Phone</span>
              <h3>Speak With Our Team</h3>
              <a href={COMPANY.phoneHref}>{COMPANY.phoneDisplay}</a>
              <a href={COMPANY.secondaryPhoneHref}>{COMPANY.secondaryPhoneDisplay}</a>
              <p>For wholesale discussions and order follow-ups.</p>
            </article>
            <article className="contact-card">
              <span className="section-label">Email</span>
              <h3>Formal RFQs &amp; Specs</h3>
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              <p>Send tech packs, print artwork or detailed purchase enquiries.</p>
            </article>
            <article className="contact-card">
              <span className="section-label">Location</span>
              <h3>Vallioor, Tamil Nadu</h3>
              <p>
                {COMPANY.addressLine1}, {COMPANY.addressLine2}
              </p>
            </article>
          </div>

          <div className="location-box">
            <h3>Find SR Master Bags in Vallioor</h3>
            <p>
              {COMPANY.addressLine1}, {COMPANY.addressLine2}. Open Google Maps in a new tab for directions (no embedded tracking scripts are loaded on this page).
            </p>
            <a
              className="button button-outline button-sm"
              href={COMPANY.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Google Maps <span className="btn-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <section className="section section-forest" id="quote">
        <div className="container quote-grid">
          <div className="quote-info">
            <span className="section-label" id="sample">Enquiry Forms</span>
            <h2>
              Tell us what you want to <em>make.</em>
            </h2>
            <p>
              Switch between a full Wholesale Quotation request and a dedicated Sample Request. Both forms validate your input and prepare a pre-filled WhatsApp message (plus an email option).
            </p>

            <div className="contact-list">
              <div className="contact-item">
                <span className="contact-item-label">WhatsApp &amp; Primary Phone</span>
                <a href={COMPANY.phoneHref}>{COMPANY.phoneDisplay}</a>
              </div>
              <div className="contact-item">
                <span className="contact-item-label">Secondary Phone</span>
                <a href={COMPANY.secondaryPhoneHref}>{COMPANY.secondaryPhoneDisplay}</a>
              </div>
              <div className="contact-item">
                <span className="contact-item-label">Email</span>
                <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </div>
            </div>

            <Link className="button button-outline-light button-sm" to="/products#builder">
              Prefer to build a bag spec first? →
            </Link>
          </div>

          <div>
            <div className="form-tabs" role="tablist" aria-label="Choose enquiry type">
              <button
                type="button"
                className={`form-tab${activeTab === 'quote' ? ' active' : ''}`}
                role="tab"
                aria-selected={activeTab === 'quote'}
                onClick={() => setActiveTab('quote')}
              >
                Wholesale Quotation
              </button>
              <button
                type="button"
                className={`form-tab${activeTab === 'sample' ? ' active' : ''}`}
                role="tab"
                aria-selected={activeTab === 'sample'}
                onClick={() => setActiveTab('sample')}
              >
                Request a Sample
              </button>
            </div>

            {activeTab === 'quote' ? (
              <QuoteForm idPrefix="cq" formId="quoteForm" />
            ) : (
              <SampleForm idPrefix="cs" formId="sampleFormInline" className="quote-form" />
            )}
          </div>
        </div>
      </section>
    </>
  );
}

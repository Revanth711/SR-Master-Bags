import { Link } from 'react-router-dom';
import { COMPANY } from '../services/company';
import { useStore } from '../components/StoreContext';
import { usePageMeta } from '../services/usePageMeta';

export default function AboutPage() {
  usePageMeta(
    'About SR Master Bags | Cotton Bag Manufacturer',
    'Learn about SR Master Bags, a cotton and canvas bag manufacturing unit in Vallioor, Tamil Nadu, India founded by Pagolu Nataraju Babu in 2026.'
  );

  const { openSampleModal } = useStore();

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero-grid">
          <div className="page-hero-content">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span>About</span>
            </nav>
            <span className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" /> About SR Master Bags
            </span>
            <h1>
              A better bag starts with a <em>better</em> choice.
            </h1>
            <p>
              Based in Vallioor, Tamil Nadu, India, SR Master Bags manufactures reusable cotton and canvas bags for retailers, corporate teams, event organizers, wholesalers and international buyers.
            </p>
            <div className="hero-actions" style={{ marginBottom: 0 }}>
              <Link className="button button-dark" to="/products">
                Explore Products <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
              <button className="button button-outline" type="button" onClick={() => openSampleModal()}>
                Request a Sample
              </button>
            </div>
          </div>
          <div className="page-hero-media">
            <img
              src="/images/8.jpg"
              width="1536"
              height="1024"
              fetchPriority="high"
              alt="Stitching cotton tote bags in batch production"
            />
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container split-copy">
          <div>
            <span className="section-label">Our Story</span>
            <h2>
              Made for businesses that value <em>practical</em> packaging.
            </h2>
          </div>
          <div>
            <p className="large-copy">
              SR Master Bags is a focused cotton bag manufacturing unit located in Vallioor, Tamil Nadu, India.
            </p>
            <p>
              We produce reusable cotton totes, canvas carry bags, drawstring pouches, grocery bags and custom-branded promotional bags tailored to business requirements. Our day-to-day operations center on careful fabric preparation, pattern cutting, stitching, finishing, quality inspection and neat bulk packing.
            </p>
            <p>
              Rather than claiming to own textile mills or unverified certifications, we keep our operations transparent: we source suitable cotton and canvas fabrics to match each buyer&apos;s brief, execute cutting and stitching with care, and coordinate specialized processes such as custom printing with trusted partners when needed.
            </p>
          </div>
        </div>

        <div className="container gallery-strip">
          <figure>
            <img
              src="/images/4.jpg"
              width="800"
              height="800"
              loading="lazy"
              alt="Natural unbleached cotton canvas fabric rolls prepared for bag cutting"
            />
            <figcaption>Sourced cotton and canvas rolls prepared before cutting.</figcaption>
          </figure>
          <figure>
            <img
              src="/images/8.jpg"
              width="1536"
              height="1024"
              loading="lazy"
              alt="Industrial sewing machine stitching cotton tote bags"
            />
            <figcaption>Cut-and-sew assembly and handle reinforcement.</figcaption>
          </figure>
          <figure>
            <img
              src="/images/3.jpg"
              width="1080"
              height="1080"
              loading="lazy"
              alt="Completed natural cotton tote bags lined up for inspection"
            />
            <figcaption>Finished batches checked, folded and prepared for dispatch.</figcaption>
          </figure>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">Capabilities &amp; Approach</span>
              <h2>
                What we focus on <em>every day.</em>
              </h2>
            </div>
            <p>Straightforward cut-and-sew manufacturing designed around clear buyer communication.</p>
          </div>

          <div className="capabilities-grid">
            <article className="capability-card">
              <span className="strength-num">01</span>
              <h3>Cutting &amp; Pattern Sizing</h3>
              <p>Custom dimensions, flat totes, bottom gussets and full box-gusset layouts cut to match approved order briefs.</p>
            </article>
            <article className="capability-card">
              <span className="strength-num">02</span>
              <h3>Stitching &amp; Assembly</h3>
              <p>Neat seams and reinforced handle attachment for cotton totes, heavier canvas bags and drawstring pouches.</p>
            </article>
            <article className="capability-card">
              <span className="strength-num">03</span>
              <h3>Customization Options</h3>
              <p>Flexible choices across handle styles, lengths, pockets, closures and coordinated logo printing per artwork.</p>
            </article>
            <article className="capability-card">
              <span className="strength-num">04</span>
              <h3>Quality Inspection</h3>
              <p>Visual and measurement checks during finishing — checking seams, trimming loose threads and confirming counts.</p>
            </article>
            <article className="capability-card">
              <span className="strength-num">05</span>
              <h3>Bulk Packing &amp; Dispatch</h3>
              <p>Organized folding and protective packing suitable for domestic transport and export-ready enquiry discussions.</p>
            </article>
            <article className="capability-card">
              <span className="strength-num">06</span>
              <h3>Direct Communication</h3>
              <p>Work directly with our Vallioor team via WhatsApp or email from initial sample enquiry through completion.</p>
            </article>
          </div>

          <div className="honesty-callout">
            <strong>Transparency note:</strong> We focus on cut-and-sew bag manufacturing in Vallioor. Raw fabric milling, dyeing and specialized printing treatments are sourced or coordinated per order requirements rather than claimed as in-house vertically integrated mills.
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container values-grid">
          <article className="values-card">
            <span className="section-label">Our Mission</span>
            <h2>Durable, practical bags that replace single-use plastic.</h2>
            <p>We help retail stores, organizations and product brands adopt reusable cotton packaging that customers genuinely keep and reuse.</p>
          </article>
          <article className="values-card">
            <span className="section-label">Our Vision</span>
            <h2>A dependable Indian bag-making partner for B2B buyers.</h2>
            <p>We aim to grow steadily through honest specifications, consistent stitching, clear timelines and long-term buyer relationships.</p>
          </article>
        </div>
      </section>

      <section className="section section-paper" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="founder-card">
            <div>
              <span className="section-label">Founded in {COMPANY.foundedYear}</span>
              <h2>
                Built with purpose by <em>{COMPANY.founder}.</em>
              </h2>
            </div>
            <div>
              <p>
                From Vallioor, Tamil Nadu, SR Master Bags serves retailers, corporate gifting teams, event agencies, eco-conscious brands, wholesale distributors and sourcing partners exploring custom cotton bag manufacturing in India.
              </p>
              <div className="hero-actions" style={{ marginBottom: 0 }}>
                <Link className="button button-light" to="/contact#quote">
                  Talk to our team <span className="btn-arrow" aria-hidden="true">↗</span>
                </Link>
                <button className="button button-outline-light" type="button" onClick={() => openSampleModal()}>
                  Request a Sample
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

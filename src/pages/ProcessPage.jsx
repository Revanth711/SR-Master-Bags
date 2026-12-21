import { Link } from 'react-router-dom';
import { useStore } from '../components/StoreContext';
import { usePageMeta } from '../services/usePageMeta';

const STEPS = [
  {
    num: '01',
    title: 'Customer Requirement',
    desc: 'We review your intended use, target bag category, estimated order quantity, branding needs and delivery timeline.',
    tag: 'Direct Consultation'
  },
  {
    num: '02',
    title: 'Product Design & Specifications',
    desc: 'Bag width, height, gusset depth, handle type, handle drop, pocket/zipper additions and artwork layout are documented.',
    tag: 'Sample Confirmation'
  },
  {
    num: '03',
    title: 'Material Preparation',
    desc: 'Required cotton or canvas fabric, handles/webbing and cords are sourced and checked visually prior to cutting.',
    tag: 'Sourced Fabrics'
  },
  {
    num: '04',
    title: 'Fabric Cutting',
    desc: 'Panels, gussets, pockets and handle strips are measured and cut cleanly according to the approved bag pattern.',
    tag: 'In-House Step'
  },
  {
    num: '05',
    title: 'Stitching',
    desc: 'Bag bodies, hems, gussets, pockets and handles are stitched with focus on neatness and everyday carry strength.',
    tag: 'In-House Step'
  },
  {
    num: '06',
    title: 'Printing & Customization',
    desc: 'If your order includes custom graphics or brand logos, printing is coordinated to match your approved placement and artwork.',
    tag: 'Coordinated per Brief'
  },
  {
    num: '07',
    title: 'Quality Inspection',
    desc: 'Stitched bags are inspected for seam alignment, handle security, print clarity (where applicable) and sizing consistency.',
    tag: 'Batch Check'
  },
  {
    num: '08',
    title: 'Finishing',
    desc: 'Loose threads are trimmed, bags are pressed or smoothed as needed, and final visual appearance is tidied up.',
    tag: 'In-House Step'
  },
  {
    num: '09',
    title: 'Packing',
    desc: 'Approved bags are counted, folded uniformly and packed neatly to protect them during transit.',
    tag: 'Bulk Preparation'
  },
  {
    num: '10',
    title: 'Dispatch',
    desc: 'Packed shipments are coordinated for pickup and delivery from Vallioor, Tamil Nadu based on your agreed logistics plan.',
    tag: 'Domestic & Export Enquiries'
  }
];

export default function ProcessPage() {
  usePageMeta(
    'Manufacturing Process | SR Master Bags',
    'Explore the 10-step cotton bag manufacturing workflow at SR Master Bags, from initial specification to cutting, stitching, inspection and dispatch.'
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
              <span>Our Process</span>
            </nav>
            <span className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" /> Production Workflow
            </span>
            <h1>
              From your brief to finished <em>bulk</em> order.
            </h1>
            <p>
              Every cotton bag order moves through a clear 10-step process with specification checkpoints before bulk production begins.
            </p>
            <div className="hero-actions" style={{ marginBottom: 0 }}>
              <button className="button button-dark" type="button" onClick={() => openSampleModal()}>
                Request a Sample
              </button>
              <Link className="button button-outline" to="/products#builder">
                Plan Specifications <span className="btn-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <div className="page-hero-media">
            <img
              src="/images/4.jpg"
              width="800"
              height="800"
              fetchPriority="high"
              alt="Natural cotton canvas fabric rolls ready for cutting and bag production"
            />
          </div>
        </div>
      </section>

      <section className="section section-linen">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-label">10-Step Workflow</span>
              <h2>
                Careful making at <em>every</em> stage.
              </h2>
            </div>
            <p>Clear checkpoints ensure dimensions, fabric choice, stitching and branding align before dispatch.</p>
          </div>

          <div className="timeline">
            {STEPS.map((step) => (
              <article className="timeline-step" key={step.num}>
                <div className="timeline-badge">{step.num}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                  <span className="timeline-tag">{step.tag}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="honesty-callout">
            <strong>Process transparency:</strong> Fabric weaving, dyeing and specialized printing treatments are sourced or coordinated with external partners depending on order specifications. Every step and lead time is confirmed clearly during quotation.
          </div>

          <div className="gallery-strip">
            <figure>
              <img src="/images/7.jpg" width="1500" height="1500" loading="lazy" alt="Multiple sizes of plain natural cotton tote bags" />
              <figcaption>Custom sizing options from compact pouches to large totes.</figcaption>
            </figure>
            <figure>
              <img src="/images/8.jpg" width="1536" height="1024" loading="lazy" alt="Sewing machine stitching cotton tote bags" />
              <figcaption>Focused cut-and-sew stitching and handle attachment.</figcaption>
            </figure>
            <figure>
              <img src="/images/6.jpg" width="1254" height="1254" loading="lazy" alt="Cotton tote bags with custom logo placement mockups" />
              <figcaption>Coordinated branding placement before bulk production.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="section section-paper">
        <div className="container">
          <div className="feature-split">
            <div className="feature-split-copy">
              <span className="section-label">Start With Confidence</span>
              <h2>
                Review a sample before bulk <em>production.</em>
              </h2>
              <p>
                Confirm dimensions, fabric feel, stitching finish and branding layout firsthand. Share your brief to start a sample or quotation enquiry.
              </p>
              <div className="feature-split-actions">
                <button className="button button-light" type="button" onClick={() => openSampleModal()}>
                  Request a Sample
                </button>
                <Link className="button button-outline-light" to="/contact#quote">
                  Request Wholesale Quote <span className="btn-arrow" aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
            <div className="feature-split-media">
              <img
                src="/images/12.jpg"
                width="1672"
                height="941"
                loading="lazy"
                alt="Natural folded cotton fabric with cotton bolls and reusable tote bag"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

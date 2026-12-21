import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../services/company';
import { useStore } from './StoreContext';
import { buildWaUrl } from '../services/whatsapp';

export default function ProductModal() {
  const { products, selectedProductId, openProductModal, closeProductModal, openSampleModal } = useStore();
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState({});
  const modalRef = useRef(null);
  const lastTriggerRef = useRef(null);

  const product = products.find((p) => p.id === selectedProductId) || null;
  const isOpen = Boolean(product);

  useEffect(() => {
    setActivePhotoIndex(0);
    setFailedSrcs({});
  }, [selectedProductId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    lastTriggerRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';

    const closeBtn = modalRef.current?.querySelector('.modal-close');
    closeBtn?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeProductModal();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = [
          ...modalRef.current.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
          )
        ].filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        if (e.shiftKey && document.activeElement === focusable[0]) {
          e.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
          e.preventDefault();
          focusable[0].focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
      if (lastTriggerRef.current && typeof lastTriggerRef.current.focus === 'function') {
        lastTriggerRef.current.focus();
      }
    };
  }, [isOpen, closeProductModal]);

  if (!product) {
    return <div className="modal" id="productModal" aria-hidden="true" />;
  }

  const gallery = product.gallery?.length ? product.gallery : product.image ? [product.image] : [];
  const mainSrc = gallery[activePhotoIndex] || gallery[0] || '';
  const mainFailed = Boolean(failedSrcs[mainSrc]);

  const specRows = [
    ['Fabric', product.fabric],
    ['Fabric GSM', product.gsm],
    ['Dimensions', product.dimensions],
    ['Handle Type', product.handle],
    ['Handle Length', product.handleLength],
    ['Colours', product.colours],
    ['Printing', product.printing],
    ['Gusset', product.gusset],
    ['Pocket', product.pocket],
    ['Zipper / Closure', product.zipper],
    ['MOQ', product.moq],
    ['Customization', product.customization]
  ];

  const sameCat = products.filter((p) => p.id !== product.id && p.category === product.category);
  const others = products.filter((p) => p.id !== product.id && p.category !== product.category);
  const related = [...sameCat, ...others].slice(0, 3);

  const waHref = buildWaUrl(
    `Hello ${COMPANY.name},\nI am interested in: ${product.title} (${product.tag}).\nPlease share details on available sizes, fabric options, printing and MOQ.`
  );

  return (
    <div className="modal open" id="productModal" aria-hidden="false" ref={modalRef}>
      <div className="modal-backdrop" onClick={closeProductModal} />
      <div
        className="modal-card modal-card-product"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modalTitle"
        aria-describedby="modalDescription"
      >
        <button
          type="button"
          className="modal-close"
          onClick={closeProductModal}
          aria-label="Close product details"
        >
          ×
        </button>

        <div className="modal-gallery">
          <div className="modal-main-image">
            {mainSrc && !mainFailed ? (
              <img
                src={mainSrc}
                width="640"
                height="640"
                alt={`${product.title} — photo ${activePhotoIndex + 1}`}
                onError={() => setFailedSrcs((prev) => ({ ...prev, [mainSrc]: true }))}
              />
            ) : (
              <div className="image-fallback">
                <strong>SR</strong>
                <span>{product.title} — image unavailable</span>
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="modal-thumbs" aria-label="Product photos">
              {gallery.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  className={`modal-thumb${i === activePhotoIndex ? ' active' : ''}`}
                  aria-label={`Show photo ${i + 1} of ${product.title}`}
                  aria-pressed={i === activePhotoIndex}
                  onClick={() => setActivePhotoIndex(i)}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-content">
          <div className="section-label">{product.tag}</div>
          <h2 id="modalTitle">{product.title}</h2>
          <p id="modalDescription">{product.description}</p>
          <div className="modal-meta">{product.meta}</div>

          <dl className="modal-specs">
            {specRows.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="modal-actions">
            <a className="button button-dark button-sm" href={waHref} target="_blank" rel="noopener noreferrer">
              Enquire on WhatsApp <span className="btn-arrow" aria-hidden="true">↗</span>
            </a>
            <button
              className="button button-outline button-sm"
              type="button"
              onClick={() => openSampleModal(product.title, `Requesting sample for ${product.title} (${product.tag}).`)}
            >
              Request a Sample
            </button>
            <Link className="button button-outline button-sm" to="/products#builder" onClick={closeProductModal}>
              Customize Style
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <div className="modal-related">
            <h3>Related products</h3>
            <div className="related-grid">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  className="related-item"
                  onClick={() => openProductModal(rel.id)}
                >
                  {rel.image && <img src={rel.image} alt="" loading="lazy" />}
                  <div>
                    <strong>{rel.title}</strong>
                    <span>{rel.tag}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { useStore } from './StoreContext';
import SampleForm from './SampleForm';

export default function SampleModal() {
  const { sampleModalState, closeSampleModal } = useStore();
  const modalRef = useRef(null);
  const lastTriggerRef = useRef(null);

  useEffect(() => {
    if (!sampleModalState.open) return undefined;
    lastTriggerRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';

    const closeBtn = modalRef.current?.querySelector('.modal-close');
    closeBtn?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeSampleModal();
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
  }, [sampleModalState.open, closeSampleModal]);

  if (!sampleModalState.open) {
    return <div className="modal" id="sampleModal" aria-hidden="true" />;
  }

  return (
    <div className="modal open" id="sampleModal" aria-hidden="false" ref={modalRef}>
      <div className="modal-backdrop" onClick={closeSampleModal} />
      <div className="modal-card modal-card-sample" role="dialog" aria-modal="true" aria-labelledby="sampleModalTitle">
        <button
          type="button"
          className="modal-close"
          onClick={closeSampleModal}
          aria-label="Close sample request form"
        >
          ×
        </button>
        <div className="modal-sample-head">
          <span className="section-label">Sample Request</span>
          <h2 id="sampleModalTitle">Evaluate fabric &amp; <em>stitching.</em></h2>
          <p>
            Tell us which bag style and customization options you want to inspect. Submitting opens WhatsApp so you can send your request directly.
          </p>
        </div>
        <SampleForm
          idPrefix="sm"
          className="quote-form modal-sample-form"
          initialProduct={sampleModalState.productName}
          initialCustomization={sampleModalState.details}
        />
      </div>
    </div>
  );
}

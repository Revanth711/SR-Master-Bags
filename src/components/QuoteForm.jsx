import { useState } from 'react';
import { COMPANY } from '../services/company';
import { useStore } from './StoreContext';
import { buildMailUrl, buildWaUrl, isValidEmail } from '../services/whatsapp';

const INITIAL_FIELDS = {
  name: '',
  company: '',
  email: '',
  phone: '',
  country: '',
  interest: 'Custom cotton bags',
  quantity: '',
  dimensions: '',
  fabric: '',
  printing: '',
  delivery: '',
  message: ''
};

export default function QuoteForm({ idPrefix = 'q', formId = 'quoteForm' }) {
  const { addEnquiry } = useStore();
  const [fields, setFields] = useState(INITIAL_FIELDS);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = Object.fromEntries(
      Object.entries(fields).map(([k, v]) => [k, String(v || '').trim()])
    );

    const nextErrors = {};
    if (trimmed.name.length < 2) nextErrors.name = 'Please enter your name.';
    if (!isValidEmail(trimmed.email)) nextErrors.email = 'Please enter a valid email address.';
    if (!trimmed.interest) nextErrors.interest = 'Please choose a product interest.';
    if (trimmed.message.length < 5) nextErrors.message = 'Please share a brief note about your requirement.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus({
        isError: true,
        message: 'Please review the highlighted required fields above.'
      });
      return;
    }

    const lines = [
      `Hello ${COMPANY.name},`,
      'I would like to request a quotation:',
      '',
      `Name: ${trimmed.name}`,
      `Company: ${trimmed.company || 'Not provided'}`,
      `Email: ${trimmed.email}`,
      `Phone: ${trimmed.phone || 'Not provided'}`,
      `Country: ${trimmed.country || 'Not provided'}`,
      `Product Interest: ${trimmed.interest}`,
      `Quantity: ${trimmed.quantity || 'To be discussed'}`,
      `Bag Dimensions: ${trimmed.dimensions || 'To be discussed'}`,
      `Fabric Requirement: ${trimmed.fabric || 'To be discussed'}`,
      `Printing Requirement: ${trimmed.printing || 'To be discussed'}`,
      `Delivery Location: ${trimmed.delivery || 'Not provided'}`,
      `Message: ${trimmed.message}`
    ];

    const text = lines.join('\n');
    const waUrl = buildWaUrl(text);
    const mailUrl = buildMailUrl(`Quotation Enquiry — ${trimmed.interest} (${trimmed.name})`, text);

    addEnquiry({
      type: 'quote',
      name: trimmed.name,
      company: trimmed.company,
      email: trimmed.email,
      phone: trimmed.phone,
      country: trimmed.country,
      interest: trimmed.interest,
      quantity: trimmed.quantity,
      message: trimmed.message
    });

    const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (win) {
      setStatus({
        isError: false,
        message:
          'WhatsApp has been opened with all your quotation details pre-filled. Please press Send in WhatsApp to deliver your enquiry — your form inputs have been kept below in case you need them.',
        waUrl,
        mailUrl
      });
    } else {
      setStatus({
        isError: true,
        message:
          'Your browser blocked the WhatsApp window. Use the link below to open WhatsApp manually or send your enquiry by email.',
        waUrl,
        mailUrl
      });
    }
  };

  const handleClear = () => {
    setFields(INITIAL_FIELDS);
    setErrors({});
    setStatus(null);
  };

  return (
    <form className="quote-form" id={formId} onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor={`${idPrefix}-name`}>Your name <span className="req-mark">*</span></label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          required
          placeholder="Full name"
          autoComplete="name"
          value={fields.name}
          onChange={handleChange}
          aria-invalid={errors.name ? 'true' : undefined}
        />
        <span className="field-error">{errors.name || ''}</span>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-company`}>Company / business</label>
        <input
          id={`${idPrefix}-company`}
          name="company"
          type="text"
          placeholder="Company name"
          autoComplete="organization"
          value={fields.company}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-email`}>Work email <span className="req-mark">*</span></label>
        <input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          required
          placeholder="you@company.com"
          autoComplete="email"
          value={fields.email}
          onChange={handleChange}
          aria-invalid={errors.email ? 'true' : undefined}
        />
        <span className="field-error">{errors.email || ''}</span>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-phone`}>Phone / WhatsApp</label>
        <input
          id={`${idPrefix}-phone`}
          name="phone"
          type="tel"
          placeholder="+91 ..."
          autoComplete="tel"
          value={fields.phone}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-country`}>Country</label>
        <input
          id={`${idPrefix}-country`}
          name="country"
          type="text"
          placeholder="e.g., India, UK, UAE"
          autoComplete="country-name"
          value={fields.country}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-interest`}>Product interest <span className="req-mark">*</span></label>
        <select
          id={`${idPrefix}-interest`}
          name="interest"
          required
          value={fields.interest}
          onChange={handleChange}
          aria-invalid={errors.interest ? 'true' : undefined}
        >
          <option value="Custom cotton bags">Custom cotton bags</option>
          <option value="Cotton tote bags">Cotton tote bags</option>
          <option value="Canvas tote bags">Canvas tote bags</option>
          <option value="Cotton drawstring bags">Cotton drawstring bags</option>
          <option value="Grocery & shopping bags">Grocery &amp; shopping bags</option>
          <option value="Printed promotional bags">Printed promotional bags</option>
          <option value="Corporate gift bags">Corporate gift bags</option>
          <option value="Private label / export enquiry">Private label / export enquiry</option>
        </select>
        <span className="field-error">{errors.interest || ''}</span>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-qty`}>Quantity</label>
        <input
          id={`${idPrefix}-qty`}
          name="quantity"
          type="text"
          placeholder="e.g., 500 pcs"
          value={fields.quantity}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-dims`}>Bag dimensions</label>
        <input
          id={`${idPrefix}-dims`}
          name="dimensions"
          type="text"
          placeholder="e.g., 14 × 16 in + gusset"
          value={fields.dimensions}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-fabric`}>Fabric requirements</label>
        <input
          id={`${idPrefix}-fabric`}
          name="fabric"
          type="text"
          placeholder="e.g., Natural cotton / canvas"
          value={fields.fabric}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-print`}>Printing requirements</label>
        <input
          id={`${idPrefix}-print`}
          name="printing"
          type="text"
          placeholder="e.g., Plain / 1-colour front logo"
          value={fields.printing}
          onChange={handleChange}
        />
      </div>

      <div className="form-field full">
        <label htmlFor={`${idPrefix}-delivery`}>Delivery location</label>
        <input
          id={`${idPrefix}-delivery`}
          name="delivery"
          type="text"
          placeholder="City / port / destination"
          value={fields.delivery}
          onChange={handleChange}
        />
      </div>

      <div className="form-field full">
        <label htmlFor={`${idPrefix}-msg`}>Additional message <span className="req-mark">*</span></label>
        <textarea
          id={`${idPrefix}-msg`}
          name="message"
          rows="3"
          required
          placeholder="Share timeline, handle style, pocket/zipper needs or packaging details"
          value={fields.message}
          onChange={handleChange}
          aria-invalid={errors.message ? 'true' : undefined}
        />
        <span className="field-error">{errors.message || ''}</span>
      </div>

      <p className="form-helper">
        Submitting opens <strong>WhatsApp</strong> with all entered details (including your email) pre-filled. Please press <strong>Send</strong> inside WhatsApp to deliver your enquiry to SR Master Bags.
      </p>

      <div className="form-actions-row">
        <button className="button button-dark" type="submit">
          Prepare WhatsApp Enquiry <span className="btn-arrow" aria-hidden="true">↗</span>
        </button>
      </div>

      <div className={`form-status${status?.isError ? ' is-error' : ''}`} role="status" aria-live="polite">
        {status && (
          <>
            <div>{status.message}</div>
            {(status.waUrl || status.mailUrl) && (
              <div className="form-status-links">
                {status.waUrl && (
                  <a href={status.waUrl} target="_blank" rel="noopener noreferrer">
                    Open WhatsApp again ↗
                  </a>
                )}
                {status.mailUrl && <a href={status.mailUrl}>Send via Email instead</a>}
                <button type="button" onClick={handleClear}>Clear form</button>
              </div>
            )}
          </>
        )}
      </div>
    </form>
  );
}

import { useEffect, useState } from 'react';
import { COMPANY } from '../services/company';
import { useStore } from './StoreContext';
import { buildMailUrl, buildWaUrl, isValidEmail } from '../services/whatsapp';

const PRODUCT_OPTIONS = [
  'Plain Cotton Tote',
  'Printed Cotton Tote',
  'Gusseted Cotton Bag',
  'Heavy-Duty Canvas Tote',
  'Dyed Canvas Gift Tote',
  'Canvas Grocery & Market Bag',
  'Cotton Drawstring Pouch',
  'Corporate Gift Bag',
  'Event & Conference Bag',
  'Private Label Bulk Production'
];

export default function SampleForm({
  idPrefix = 'sm',
  className = 'quote-form',
  formId,
  initialProduct = '',
  initialCustomization = ''
}) {
  const { addEnquiry } = useStore();
  const [fields, setFields] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    productType: initialProduct || 'Plain Cotton Tote',
    sampleReq: 'Plain unprinted sample',
    customization: initialCustomization || '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);

  useEffect(() => {
    setFields((prev) => ({
      ...prev,
      productType: initialProduct || prev.productType,
      customization: initialCustomization || prev.customization
    }));
    setStatus(null);
  }, [initialProduct, initialCustomization]);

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
    if (trimmed.phone.length < 7) nextErrors.phone = 'Please enter a phone / WhatsApp number.';
    if (trimmed.country.length < 2) nextErrors.country = 'Please enter your country.';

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
      'I would like to request a product sample:',
      '',
      `Name: ${trimmed.name}`,
      `Company: ${trimmed.company || 'Not provided'}`,
      `Email: ${trimmed.email}`,
      `Phone: ${trimmed.phone}`,
      `Country: ${trimmed.country}`,
      `Product Type: ${trimmed.productType || 'Cotton bag'}`,
      `Sample Requirement: ${trimmed.sampleReq || 'Standard sample'}`,
      `Customization Details: ${trimmed.customization || 'To be discussed'}`,
      `Additional Message: ${trimmed.message || 'None'}`
    ];

    const text = lines.join('\n');
    const waUrl = buildWaUrl(text);
    const mailUrl = buildMailUrl(
      `Sample Request — ${trimmed.productType || 'Cotton Bag'} (${trimmed.name})`,
      text
    );

    addEnquiry({
      type: 'sample',
      name: trimmed.name,
      company: trimmed.company,
      email: trimmed.email,
      phone: trimmed.phone,
      country: trimmed.country,
      interest: `Sample: ${trimmed.productType}`,
      message: [trimmed.sampleReq, trimmed.customization, trimmed.message].filter(Boolean).join(' | ')
    });

    const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (win) {
      setStatus({
        isError: false,
        message:
          'WhatsApp has been opened with your sample request. Please press Send in WhatsApp so our team receives it. Your entries remain below until you choose to clear them.',
        waUrl,
        mailUrl
      });
    } else {
      setStatus({
        isError: true,
        message:
          'Popup was blocked by your browser. Please use the WhatsApp or Email link below to send your sample request.',
        waUrl,
        mailUrl
      });
    }
  };

  const handleClear = () => {
    setFields({
      name: '',
      company: '',
      email: '',
      phone: '',
      country: '',
      productType: 'Plain Cotton Tote',
      sampleReq: 'Plain unprinted sample',
      customization: '',
      message: ''
    });
    setErrors({});
    setStatus(null);
  };

  const optionList = PRODUCT_OPTIONS.includes(fields.productType)
    ? PRODUCT_OPTIONS
    : [fields.productType, ...PRODUCT_OPTIONS];

  return (
    <form className={className} id={formId} onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <label htmlFor={`${idPrefix}-name`}>Your name <span className="req-mark">*</span></label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          required
          placeholder="Full name"
          value={fields.name}
          onChange={handleChange}
          aria-invalid={errors.name ? 'true' : undefined}
        />
        <span className="field-error">{errors.name || ''}</span>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-company`}>Company name</label>
        <input
          id={`${idPrefix}-company`}
          name="company"
          type="text"
          placeholder="Business / organization"
          value={fields.company}
          onChange={handleChange}
        />
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-email`}>Email <span className="req-mark">*</span></label>
        <input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          required
          placeholder="you@company.com"
          value={fields.email}
          onChange={handleChange}
          aria-invalid={errors.email ? 'true' : undefined}
        />
        <span className="field-error">{errors.email || ''}</span>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-phone`}>Phone / WhatsApp <span className="req-mark">*</span></label>
        <input
          id={`${idPrefix}-phone`}
          name="phone"
          type="tel"
          required
          placeholder="+91 ..."
          value={fields.phone}
          onChange={handleChange}
          aria-invalid={errors.phone ? 'true' : undefined}
        />
        <span className="field-error">{errors.phone || ''}</span>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-country`}>Country <span className="req-mark">*</span></label>
        <input
          id={`${idPrefix}-country`}
          name="country"
          type="text"
          required
          placeholder="e.g., India"
          value={fields.country}
          onChange={handleChange}
          aria-invalid={errors.country ? 'true' : undefined}
        />
        <span className="field-error">{errors.country || ''}</span>
      </div>

      <div className="form-field">
        <label htmlFor={`${idPrefix}-product`}>Product type</label>
        <select
          id={`${idPrefix}-product`}
          name="productType"
          value={fields.productType}
          onChange={handleChange}
        >
          {optionList.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="form-field full">
        <label htmlFor={`${idPrefix}-req`}>Sample requirements</label>
        <select
          id={`${idPrefix}-req`}
          name="sampleReq"
          value={fields.sampleReq}
          onChange={handleChange}
        >
          <option value="Plain unprinted sample">Plain unprinted sample</option>
          <option value="Custom printed sample (share artwork)">Custom printed sample (share artwork)</option>
          <option value="Multiple size samples">Multiple size samples</option>
          <option value="Discuss fabric & finish options">Discuss fabric &amp; finish options</option>
        </select>
      </div>

      <div className="form-field full">
        <label htmlFor={`${idPrefix}-custom`}>Customization details</label>
        <input
          id={`${idPrefix}-custom`}
          name="customization"
          type="text"
          placeholder="Dimensions, fabric, handle length, colour or print notes"
          value={fields.customization}
          onChange={handleChange}
        />
      </div>

      <div className="form-field full">
        <label htmlFor={`${idPrefix}-msg`}>Additional message</label>
        <textarea
          id={`${idPrefix}-msg`}
          name="message"
          rows="2"
          placeholder="Delivery city, preferred deadline or bulk quantity plan"
          value={fields.message}
          onChange={handleChange}
        />
      </div>

      <p className="form-helper">
        No automatic transmission occurs from this static site. Please press <strong>Send</strong> in WhatsApp (or use the email option shown after submitting).
      </p>

      <div className="form-actions-row">
        <button className="button button-dark" type="submit">
          Prepare Sample Request <span className="btn-arrow" aria-hidden="true">↗</span>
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

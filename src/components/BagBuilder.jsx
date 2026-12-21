import { useState } from 'react';
import { COMPANY } from '../services/company';
import { useStore } from './StoreContext';
import { buildWaUrl } from '../services/whatsapp';

const DEFAULT_STATE = {
  category: 'Cotton Tote Bag',
  fabric: 'Natural 100% Cotton',
  gsm: 'Medium (confirm GSM with team)',
  dimensions: 'Standard (approx. 14 × 16 in)',
  handleType: 'Self-fabric handles',
  handleLength: 'Standard shoulder length',
  colorName: 'Natural Cream',
  colorHex: '#ede3ce',
  colorStroke: '#9c8c6e',
  printing: 'Single-colour logo print',
  logoPlacement: 'Front center',
  gusset: 'Bottom gusset',
  pocket: 'No pocket',
  zipper: 'Open top',
  quantity: '500'
};

const SWATCHES = [
  { name: 'Natural Cream', hex: '#ede3ce', stroke: '#9c8c6e', label: 'Natural Cream' },
  { name: 'Off White', hex: '#f8f6f0', stroke: '#a9a292', label: 'Off White' },
  { name: 'Forest Green', hex: '#123c35', stroke: '#0c2b27', label: 'Forest Green' },
  { name: 'Charcoal Black', hex: '#232826', stroke: '#111413', label: 'Charcoal Black' },
  { name: 'Mustard Gold', hex: '#d8a23c', stroke: '#8f681c', label: 'Mustard Gold' },
  { name: 'Terracotta Coral', hex: '#cb654c', stroke: '#8c3b29', label: 'Terracotta Coral' },
  { name: 'Custom Dyed Shade', hex: '#c9d6cc', stroke: '#6d8572', label: 'Custom Shade' }
];

const QTY_PRESETS = ['100', '250', '500', '1000', '2500'];

function getContrastInk(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.55 ? '#f7f2e9' : '#123c35';
}

export default function BagBuilder() {
  const { openSampleModal, addEnquiry } = useStore();
  const [state, setState] = useState(DEFAULT_STATE);
  const [status, setStatus] = useState(null);

  const updateField = (key) => (e) => {
    setState((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const buildSummaryText = () =>
    [
      `Category: ${state.category}`,
      `Fabric: ${state.fabric}`,
      `Fabric GSM: ${state.gsm}`,
      `Dimensions: ${state.dimensions}`,
      `Handle Type: ${state.handleType}`,
      `Handle Length: ${state.handleLength}`,
      `Colour: ${state.colorName}`,
      `Printing: ${state.printing}`,
      `Logo Placement: ${state.logoPlacement}`,
      `Gusset: ${state.gusset}`,
      `Pocket: ${state.pocket}`,
      `Zipper / Closure: ${state.zipper}`,
      `Estimated Quantity: ${state.quantity || 'To be discussed'}`
    ].join('\n');

  const handleReset = () => {
    setState(DEFAULT_STATE);
    setStatus({ isError: false, text: 'Customization reset to default natural tote specifications.' });
  };

  const handleCustomEnquiry = () => {
    const text = `Hello ${COMPANY.name},\nI built a custom bag brief on your website and would like a quotation:\n\n${buildSummaryText()}\n\nPlease share feasible options, sample process and bulk pricing.`;
    const waUrl = buildWaUrl(text);
    addEnquiry({
      type: 'custom-builder',
      name: 'Custom Bag Builder Lead',
      email: '',
      interest: state.category,
      quantity: state.quantity,
      message: buildSummaryText().replace(/\n/g, ' | ')
    });
    const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (win) {
      setStatus({
        isError: false,
        text: 'WhatsApp opened with your complete specification. Please press Send in WhatsApp to deliver your enquiry.'
      });
    } else {
      setStatus({
        isError: true,
        waUrl,
        text: 'Popup blocked. Use the link below to open WhatsApp with your custom brief.'
      });
    }
  };

  // SVG Geometry
  const isDrawstring = state.category.toLowerCase().includes('drawstring');
  const isWide = state.category.toLowerCase().includes('grocery') || state.dimensions.toLowerCase().includes('large');
  const hasGusset = state.gusset !== 'Flat (no gusset)';
  const hasFullGusset = state.gusset.toLowerCase().includes('full');
  const fill = state.colorHex;
  const stroke = state.colorStroke;
  const ink = getContrastInk(fill);

  const handleColor = state.handleType.toLowerCase().includes('webbing') ? '#d8ccb2' : fill;
  let handleHeight = 64;
  if (state.handleLength.toLowerCase().includes('short')) handleHeight = 42;
  if (state.handleLength.toLowerCase().includes('long')) handleHeight = 82;

  const bodyX = isWide ? 62 : 76;
  const bodyW = isWide ? 176 : 148;
  const bodyY = isDrawstring ? 84 : 112;
  const bodyH = isDrawstring ? 172 : 148;
  const gussetW = hasFullGusset ? 22 : hasGusset ? 10 : 0;

  const hw = bodyW * 0.42;
  const hx1 = bodyX + (bodyW - hw) / 2;
  const hx2 = hx1 + hw;
  const topY = Math.max(18, bodyY - handleHeight);
  const hWidth = state.handleType.toLowerCase().includes('rope')
    ? 6
    : state.handleType.toLowerCase().includes('webbing')
      ? 13
      : 10;

  let logoCoords = { lx: bodyX + bodyW / 2, ly: bodyY + bodyH * 0.5, lw: 76, lh: 34 };
  if (state.logoPlacement === 'Pocket print') {
    logoCoords = { lx: bodyX + bodyW / 2, ly: bodyY + bodyH * 0.7, lw: 58, lh: 24 };
  } else if (state.logoPlacement === 'Small corner') {
    logoCoords = { lx: bodyX + bodyW - 38, ly: bodyY + bodyH - 28, lw: 44, lh: 22 };
  }
  const showLogo = state.printing !== 'Plain (unprinted)' && state.logoPlacement !== 'No print';

  const summaryRows = [
    ['Category', state.category],
    ['Fabric', state.fabric],
    ['Fabric GSM', state.gsm],
    ['Dimensions', state.dimensions],
    ['Handle Type', state.handleType],
    ['Handle Length', state.handleLength],
    ['Bag Colour', state.colorName],
    ['Printing', state.printing],
    ['Logo Placement', state.logoPlacement],
    ['Gusset', state.gusset],
    ['Pocket', state.pocket],
    ['Closure', state.zipper],
    ['Quantity', state.quantity ? `${state.quantity} pcs (est.)` : 'To be discussed']
  ];

  return (
    <div className="builder-layout" id="bagBuilder">
      <div className="builder-preview-col">
        <div className="builder-stage">
          <div className="builder-svg-wrap">
            <svg viewBox="0 0 300 290" role="img" aria-label={`Preview of ${state.category} in ${state.colorName}`}>
              <ellipse cx="150" cy="272" rx={bodyW * 0.52} ry="7" fill="rgba(18,60,53,0.12)" />

              {isDrawstring ? (
                <>
                  <path
                    d={`M ${bodyX + 18} ${bodyY + 26} Q ${bodyX + 2} ${bodyY + 75} ${bodyX + 14} ${bodyY + 128}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${bodyX + bodyW - 18} ${bodyY + 26} Q ${bodyX + bodyW - 2} ${bodyY + 75} ${bodyX + bodyW - 14} ${bodyY + 128}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <line
                    x1={bodyX + 8}
                    y1={bodyY + 22}
                    x2={bodyX + bodyW - 8}
                    y2={bodyY + 22}
                    stroke={stroke}
                    strokeWidth="3.5"
                    strokeDasharray="6 4"
                  />
                </>
              ) : (
                <>
                  <path
                    d={`M ${hx1 + 8} ${bodyY + 6} C ${hx1 + 8} ${topY}, ${hx2 - 8} ${topY}, ${hx2 - 8} ${bodyY + 6}`}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={hWidth + 2}
                    strokeLinecap="round"
                  />
                  <path
                    d={`M ${hx1 + 8} ${bodyY + 6} C ${hx1 + 8} ${topY}, ${hx2 - 8} ${topY}, ${hx2 - 8} ${bodyY + 6}`}
                    fill="none"
                    stroke={handleColor}
                    strokeWidth={hWidth - 1}
                    strokeLinecap="round"
                  />
                </>
              )}

              {!isDrawstring && gussetW > 0 && (
                <polygon
                  points={`${bodyX + bodyW},${bodyY} ${bodyX + bodyW + gussetW},${bodyY + 10} ${bodyX + bodyW + gussetW},${bodyY + bodyH - 8} ${bodyX + bodyW},${bodyY + bodyH}`}
                  fill={fill}
                  fillOpacity="0.78"
                  stroke={stroke}
                  strokeWidth="2"
                />
              )}

              <path
                d={`M ${bodyX} ${bodyY} ${
                  isDrawstring
                    ? `Q ${bodyX + 12} ${bodyY - 12} ${bodyX + 26} ${bodyY} L ${bodyX + bodyW - 26} ${bodyY} Q ${bodyX + bodyW - 12} ${bodyY - 12} ${bodyX + bodyW} ${bodyY}`
                    : `L ${bodyX + bodyW} ${bodyY}`
                } L ${bodyX + bodyW} ${bodyY + bodyH} L ${bodyX} ${bodyY + bodyH} Z`}
                fill={fill}
                stroke={stroke}
                strokeWidth="2.2"
                strokeLinejoin="round"
              />

              {!isDrawstring && (
                <line
                  x1={bodyX + 2}
                  y1={bodyY + 20}
                  x2={bodyX + bodyW - 2}
                  y2={bodyY + 20}
                  stroke={ink}
                  strokeOpacity="0.2"
                  strokeWidth="1.2"
                  strokeDasharray="4 3"
                />
              )}

              {state.zipper.toLowerCase().includes('zipper') && (
                <>
                  <line
                    x1={bodyX + 6}
                    y1={bodyY + 10}
                    x2={bodyX + bodyW - 6}
                    y2={bodyY + 10}
                    stroke={ink}
                    strokeWidth="2"
                    strokeDasharray="4 3"
                    opacity="0.75"
                  />
                  <rect x={bodyX + bodyW / 2 - 5} y={bodyY + 5} width="10" height="11" rx="2" fill={ink} opacity="0.8" />
                </>
              )}

              {state.zipper.toLowerCase().includes('snap') && (
                <circle cx={bodyX + bodyW / 2} cy={bodyY + 16} r="5" fill={ink} opacity="0.75" />
              )}

              {state.pocket === 'Outer front pocket' && (
                <rect
                  x={bodyX + bodyW * 0.28}
                  y={bodyY + bodyH * 0.56}
                  width={bodyW * 0.44}
                  height={bodyH * 0.3}
                  rx="2"
                  fill={fill}
                  stroke={ink}
                  strokeOpacity="0.45"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                />
              )}

              {state.pocket === 'Inner slip pocket' && (
                <rect
                  x={bodyX + bodyW * 0.3}
                  y={bodyY + 18}
                  width={bodyW * 0.4}
                  height="28"
                  rx="2"
                  fill="none"
                  stroke={ink}
                  strokeOpacity="0.35"
                  strokeWidth="1.3"
                  strokeDasharray="3 3"
                />
              )}

              {showLogo && (
                <g opacity="0.9">
                  <rect
                    x={logoCoords.lx - logoCoords.lw / 2}
                    y={logoCoords.ly - logoCoords.lh / 2}
                    width={logoCoords.lw}
                    height={logoCoords.lh}
                    rx="3"
                    fill="none"
                    stroke={ink}
                    strokeWidth="1.4"
                    strokeDasharray="4 2"
                  />
                  <text
                    x={logoCoords.lx}
                    y={logoCoords.ly + 3}
                    textAnchor="middle"
                    fill={ink}
                    fontFamily="system-ui, sans-serif"
                    fontSize={logoCoords.lw < 50 ? 7 : 9}
                    fontWeight="700"
                    letterSpacing="0.08em"
                  >
                    YOUR LOGO
                  </text>
                </g>
              )}
            </svg>
          </div>
          <p className="builder-stage-note">
            Illustrative visual preview of style, shade, handles, gusset, pocket, closure and logo placement. Actual finished bag is confirmed via physical sample.
          </p>
        </div>

        <div className="builder-summary">
          <h3>Selected Specification Summary</h3>
          <dl className="builder-summary-list">
            {summaryRows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="builder-price-note">
            <strong>Pricing note:</strong> This configurator does not calculate a final manufacturing price. Quotes depend on confirmed fabric GSM, exact dimensions, printing artwork and order quantity.
          </div>
          <div className="builder-actions">
            <button type="button" className="button button-dark" onClick={handleCustomEnquiry}>
              Send Custom Enquiry <span className="btn-arrow" aria-hidden="true">↗</span>
            </button>
            <button
              type="button"
              className="button button-outline"
              onClick={() => openSampleModal(state.category, buildSummaryText())}
            >
              Request a Sample
            </button>
            <button type="button" className="button button-outline button-sm" onClick={handleReset}>
              Reset
            </button>
          </div>
          {status && (
            <div className={`builder-status${status.isError ? ' is-error' : ''}`} role="status" aria-live="polite">
              {status.text}{' '}
              {status.waUrl && (
                <a href={status.waUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', fontWeight: 700 }}>
                  Open WhatsApp ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="builder-controls">
        <div className="builder-grid">
          <div className="builder-field">
            <label htmlFor="b-category">1. Bag category</label>
            <select id="b-category" value={state.category} onChange={updateField('category')}>
              <option value="Cotton Tote Bag">Cotton Tote Bag</option>
              <option value="Canvas Tote Bag">Canvas Tote Bag</option>
              <option value="Grocery & Market Bag">Grocery &amp; Market Bag</option>
              <option value="Cotton Drawstring Bag">Cotton Drawstring Bag</option>
              <option value="Corporate Gift Bag">Corporate Gift Bag</option>
              <option value="Promotional Event Bag">Promotional Event Bag</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-fabric">2. Fabric type</label>
            <select id="b-fabric" value={state.fabric} onChange={updateField('fabric')}>
              <option value="Natural 100% Cotton">Natural 100% Cotton</option>
              <option value="Cotton Canvas">Cotton Canvas</option>
              <option value="Dyed Cotton">Dyed Cotton</option>
              <option value="Dyed Canvas">Dyed Canvas</option>
              <option value="Recommend best fabric">Recommend best fabric</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-gsm">3. Fabric GSM preference</label>
            <select id="b-gsm" value={state.gsm} onChange={updateField('gsm')}>
              <option value="Light (confirm GSM with team)">Light (confirm GSM with team)</option>
              <option value="Medium (confirm GSM with team)">Medium (confirm GSM with team)</option>
              <option value="Heavyweight (confirm GSM with team)">Heavyweight (confirm GSM with team)</option>
              <option value="Custom GSM — advise">Custom GSM — advise</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-dimensions">4. Bag dimensions</label>
            <select id="b-dimensions" value={state.dimensions} onChange={updateField('dimensions')}>
              <option value="Small (approx. 10 × 12 in)">Small (approx. 10 × 12 in)</option>
              <option value="Standard (approx. 14 × 16 in)">Standard (approx. 14 × 16 in)</option>
              <option value="Large Grocery (approx. 16 × 15 in)">Large Grocery (approx. 16 × 15 in)</option>
              <option value="Extra Large (approx. 18 × 16 in)">Extra Large (approx. 18 × 16 in)</option>
              <option value="Custom size (specify in message)">Custom size (specify in message)</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-handleType">5. Handle type</label>
            <select id="b-handleType" value={state.handleType} onChange={updateField('handleType')}>
              <option value="Self-fabric handles">Self-fabric handles</option>
              <option value="Cotton webbing handles">Cotton webbing handles</option>
              <option value="Rope / cord handles">Rope / cord handles</option>
              <option value="Drawstring cord">Drawstring cord</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-handleLength">6. Handle length</label>
            <select id="b-handleLength" value={state.handleLength} onChange={updateField('handleLength')}>
              <option value="Short hand-carry">Short hand-carry</option>
              <option value="Standard shoulder length">Standard shoulder length</option>
              <option value="Long shoulder length">Long shoulder length</option>
              <option value="Adjustable / Drawstring">Adjustable / Drawstring</option>
            </select>
          </div>

          <div className="builder-field full">
            <span className="builder-field-label">7. Bag colour</span>
            <div className="swatch-row" role="group" aria-label="Choose bag colour">
              {SWATCHES.map((sw) => (
                <button
                  key={sw.name}
                  type="button"
                  className="swatch-btn"
                  aria-pressed={state.colorName === sw.name}
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      colorName: sw.name,
                      colorHex: sw.hex,
                      colorStroke: sw.stroke
                    }))
                  }
                >
                  <span className="swatch-dot" style={{ background: sw.hex }} />
                  {sw.label}
                </button>
              ))}
            </div>
          </div>

          <div className="builder-field">
            <label htmlFor="b-printing">8. Printing method</label>
            <select id="b-printing" value={state.printing} onChange={updateField('printing')}>
              <option value="Plain (unprinted)">Plain (unprinted)</option>
              <option value="Single-colour logo print">Single-colour logo print</option>
              <option value="Multi-colour graphic print">Multi-colour graphic print</option>
              <option value="Discuss best print option">Discuss best print option</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-logo">9. Logo placement</label>
            <select id="b-logo" value={state.logoPlacement} onChange={updateField('logoPlacement')}>
              <option value="Front center">Front center</option>
              <option value="Both sides">Both sides</option>
              <option value="Pocket print">Pocket print</option>
              <option value="Small corner">Small corner</option>
              <option value="No print">No print</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-gusset">10. Gusset</label>
            <select id="b-gusset" value={state.gusset} onChange={updateField('gusset')}>
              <option value="Flat (no gusset)">Flat (no gusset)</option>
              <option value="Bottom gusset">Bottom gusset</option>
              <option value="Full side & bottom gusset">Full side &amp; bottom gusset</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-pocket">11. Pocket</label>
            <select id="b-pocket" value={state.pocket} onChange={updateField('pocket')}>
              <option value="No pocket">No pocket</option>
              <option value="Inner slip pocket">Inner slip pocket</option>
              <option value="Outer front pocket">Outer front pocket</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-zipper">12. Zipper / closure</label>
            <select id="b-zipper" value={state.zipper} onChange={updateField('zipper')}>
              <option value="Open top">Open top</option>
              <option value="Zipper closure">Zipper closure</option>
              <option value="Magnetic snap button">Magnetic snap button</option>
              <option value="Drawstring cord closure">Drawstring cord closure</option>
            </select>
          </div>

          <div className="builder-field">
            <label htmlFor="b-qty">13. Estimated quantity (pcs)</label>
            <input
              id="b-qty"
              type="number"
              min="1"
              step="10"
              placeholder="500"
              value={state.quantity}
              onChange={updateField('quantity')}
            />
            <div className="qty-presets" role="group" aria-label="Quick quantity presets">
              {QTY_PRESETS.map((qty) => (
                <button
                  key={qty}
                  type="button"
                  className={`qty-chip${String(state.quantity) === qty ? ' active' : ''}`}
                  onClick={() => setState((prev) => ({ ...prev, quantity: qty }))}
                >
                  {Number(qty).toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

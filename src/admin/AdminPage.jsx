import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../services/company';
import { CATEGORY_LABELS } from '../services/products';
import { useStore } from '../components/StoreContext';
import { supabase } from '../lib/supabase';
import { ADMIN_EMAIL, uploadProductImage } from '../services/supabaseData';
import { ADMIN_SESSION_KEY, isSafeUrl, resolvePublicPath } from '../services/storage';
import { usePageMeta } from '../services/usePageMeta';
import './admin.css';

const EMPTY_FORM = {
  id: '',
  title: '',
  category: 'tote',
  description: '',
  meta: '',
  image: '',
  gallery: '',
  fabric: '',
  gsm: '',
  dimensions: '',
  handle: '',
  handleLength: '',
  colours: '',
  printing: '',
  gusset: '',
  pocket: '',
  zipper: '',
  moq: '',
  customization: ''
};

function isSafeAdminInput(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return true;
  if (!isSafeUrl(trimmed)) return false;
  return /^(https?:\/\/|\.\.?\/|\/|[a-zA-Z0-9_\-.\/%]+$)/.test(trimmed);
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const {
    supabaseEnabled,
    products,
    enquiries,
    saveProduct,
    deleteProduct,
    restoreDefaultProducts,
    refreshEnquiries,
    clearEnquiries
  } = useStore();

  usePageMeta(
    supabaseEnabled ? 'SR Master Bags Admin' : 'SR Master Bags Admin (Local Preview)',
    'Catalogue and enquiry workspace for SR Master Bags.'
  );

  const [authChecking, setAuthChecking] = useState(supabaseEnabled);
  const [loggedIn, setLoggedIn] = useState(() =>
    supabaseEnabled ? false : sessionStorage.getItem(ADMIN_SESSION_KEY) === 'preview'
  );
  const [authUserEmail, setAuthUserEmail] = useState('');
  const [loginEmail, setLoginEmail] = useState(supabaseEnabled ? ADMIN_EMAIL : '');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [view, setView] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const [editorOpen, setEditorOpen] = useState(false);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewInfo, setPreviewInfo] = useState({ status: 'empty', text: '' });

  const [confirmState, setConfirmState] = useState(null);

  const showToast = (msg) => setToastMsg(msg);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 3600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Listen for real Supabase Auth session when configured
  useEffect(() => {
    if (!supabaseEnabled || !supabase) {
      setAuthChecking(false);
      return undefined;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const email = data?.session?.user?.email || '';
      if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setLoggedIn(true);
        setAuthUserEmail(email);
        refreshEnquiries();
      } else {
        setLoggedIn(false);
      }
      setAuthChecking(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const email = session?.user?.email || '';
      if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setLoggedIn(true);
        setAuthUserEmail(email);
        refreshEnquiries();
      } else {
        setLoggedIn(false);
        setAuthUserEmail('');
      }
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [supabaseEnabled, refreshEnquiries]);

  // Image preview loader inside Editor
  useEffect(() => {
    const rawVal = formState.image.trim();
    if (!rawVal) {
      setPreviewInfo({
        status: 'empty',
        text: 'Image preview appears here when a valid image path or URL is entered.'
      });
      return undefined;
    }
    if (!isSafeAdminInput(rawVal)) {
      setPreviewInfo({
        status: 'error',
        text: 'Invalid or unsafe image path. Use a project path (e.g., /images/2.jpg) or an https:// URL.'
      });
      return undefined;
    }

    const resolved = resolvePublicPath(rawVal);
    let cancelled = false;
    setPreviewInfo({ status: 'loading', text: 'Loading preview...' });

    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setPreviewInfo({
          status: 'loaded',
          src: resolved,
          text: `Loaded ${img.naturalWidth} × ${img.naturalHeight}px from ${rawVal}`
        });
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setPreviewInfo({
          status: 'error',
          text: `Could not load image from "${resolved}". Check spelling and confirm the file exists.`
        });
      }
    };
    img.src = resolved;

    return () => {
      cancelled = true;
    };
  }, [formState.image]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const email = loginEmail.trim();
    const password = loginPassword.trim();

    if (!email || !password) {
      setLoginError('Please enter your email and password.');
      return;
    }

    if (supabaseEnabled && supabase) {
      setLoginBusy(true);
      setLoginError('');
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setLoginError(error.message);
        } else if (data?.user?.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
          await supabase.auth.signOut();
          setLoginError(`Access is restricted to the authorized admin account (${ADMIN_EMAIL}).`);
        } else {
          setLoggedIn(true);
          setAuthUserEmail(data.user.email);
          refreshEnquiries();
        }
      } catch (err) {
        setLoginError(err?.message || 'Unable to sign in.');
      } finally {
        setLoginBusy(false);
      }
      return;
    }

    setLoginError('');
    sessionStorage.setItem(ADMIN_SESSION_KEY, 'preview');
    setLoggedIn(true);
  };

  const handleLogout = async () => {
    if (supabaseEnabled && supabase) {
      await supabase.auth.signOut();
    } else {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
    setLoggedIn(false);
  };

  const openEditor = (product = null) => {
    setFormError('');
    if (!product) {
      setFormState(EMPTY_FORM);
    } else {
      const extraGallery = Array.isArray(product.gallery)
        ? product.gallery.filter((src) => src !== product.image).join(', ')
        : '';
      setFormState({
        id: product.id || '',
        title: product.title || '',
        category:
          CATEGORY_LABELS[product.category] && product.category !== 'custom'
            ? product.category
            : 'tote',
        description: product.description || '',
        meta: product.meta || '',
        image: product.image || '',
        gallery: extraGallery,
        fabric: product.fabric || '',
        gsm: product.gsm || '',
        dimensions: product.dimensions || '',
        handle: product.handle || '',
        handleLength: product.handleLength || '',
        colours: product.colours || '',
        printing: product.printing || '',
        gusset: product.gusset || '',
        pocket: product.pocket || '',
        zipper: product.zipper || '',
        moq: product.moq || '',
        customization: product.customization || ''
      });
    }
    setEditorOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFormError('');
    try {
      const url = await uploadProductImage(file);
      setFormState((prev) => ({ ...prev, image: url }));
      showToast('Image uploaded to Supabase Storage.');
    } catch (err) {
      setFormError(err?.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormError('');

    const title = formState.title.trim();
    const description = formState.description.trim();
    const image = formState.image.trim();
    const galleryInput = formState.gallery.trim();

    if (title.length < 2) {
      setFormError('Please enter a product name.');
      return;
    }
    if (description.length < 10) {
      setFormError('Please enter a short description (at least 10 characters).');
      return;
    }
    if (!isSafeAdminInput(image)) {
      setFormError('Primary image path is invalid. Use a relative path (e.g., /images/2.jpg) or an https:// URL.');
      return;
    }

    const extraGallery = galleryInput
      ? galleryInput.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    if (extraGallery.some((path) => !isSafeAdminInput(path))) {
      setFormError('One or more gallery image paths are invalid.');
      return;
    }

    const category = formState.category;
    const id = formState.id || `${category}-${Date.now()}`;
    const gallery = [image, ...extraGallery].filter(Boolean);

    const item = {
      id,
      category,
      tag: CATEGORY_LABELS[category] || category,
      title,
      description,
      meta: formState.meta.trim() || 'Custom sizes · Bulk enquiries welcome',
      image,
      gallery: [...new Set(gallery)],
      fabric: formState.fabric.trim() || 'Confirm on enquiry',
      gsm: formState.gsm.trim() || 'Confirm on enquiry',
      dimensions: formState.dimensions.trim() || 'Custom / confirm on enquiry',
      handle: formState.handle.trim() || 'Confirm on enquiry',
      handleLength: formState.handleLength.trim() || 'Confirm on enquiry',
      colours: formState.colours.trim() || 'Natural & custom options',
      printing: formState.printing.trim() || 'Confirm on enquiry',
      gusset: formState.gusset.trim() || 'Confirm on enquiry',
      pocket: formState.pocket.trim() || 'Optional — confirm on enquiry',
      zipper: formState.zipper.trim() || 'Optional — confirm on enquiry',
      moq: formState.moq.trim() || 'Confirm MOQ on enquiry',
      customization: formState.customization.trim() || 'Discuss with our team'
    };

    const exists = products.some((p) => p.id === id);
    setSaving(true);
    try {
      await saveProduct(item);
      setEditorOpen(false);
      showToast(exists ? `Updated "${item.title}".` : `Added "${item.title}" to catalogue.`);
    } catch (err) {
      setFormError(err?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  const triggerDeleteProduct = (product) => {
    setConfirmState({
      title: `Delete "${product.title}"?`,
      message: supabaseEnabled
        ? 'This permanently removes the product from your Supabase database.'
        : 'This removes the product from localStorage (sr_products_v1). Deleting every product will leave the catalogue empty rather than restoring defaults.',
      proceedLabel: 'Delete product',
      onConfirm: async () => {
        try {
          await deleteProduct(product.id);
          showToast(`Deleted "${product.title}".`);
        } catch (err) {
          showToast(err?.message || 'Failed to delete product.');
        }
      }
    });
  };

  const triggerRestoreDefaults = () => {
    setConfirmState({
      title: 'Restore default 12 products?',
      message: supabaseEnabled
        ? 'This will upsert the 12 default SR Master Bags catalogue items into your Supabase products table.'
        : 'This will replace your current local product list in sr_products_v1 with the 12 default SR Master Bags catalogue items.',
      proceedLabel: 'Restore defaults',
      onConfirm: async () => {
        try {
          await restoreDefaultProducts();
          showToast('Restored 12 default catalogue products.');
        } catch (err) {
          showToast(err?.message || 'Failed to restore defaults.');
        }
      }
    });
  };

  const triggerClearEnquiries = () => {
    if (!enquiries.length) {
      showToast('No enquiries to clear.');
      return;
    }
    setConfirmState({
      title: 'Clear all enquiries?',
      message: supabaseEnabled
        ? `This will delete ${enquiries.length} enquiry record(s) from Supabase and localStorage.`
        : `This will remove ${enquiries.length} enquiry record(s) saved in this browser.`,
      proceedLabel: 'Clear enquiries',
      onConfirm: async () => {
        try {
          await clearEnquiries();
          showToast('Cleared enquiries.');
        } catch (err) {
          showToast(err?.message || 'Failed to clear enquiries.');
        }
      }
    });
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = catFilter === 'all' || p.category === catFilter;
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      [p.title, p.id, p.description, p.tag].some((val) =>
        String(val || '').toLowerCase().includes(q)
      );
    return matchCat && matchQuery;
  });

  const viewTitles = {
    overview: 'Overview',
    products: 'Products',
    enquiries: 'Enquiries'
  };

  if (authChecking) {
    return (
      <div className="admin-root">
        <section className="login-screen">
          <div className="login-card">
            <p className="muted">Checking Supabase session...</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-root">
      <a className="skip-link" href="#admin-main">Skip to admin content</a>

      {!loggedIn ? (
        <section className="login-screen">
          <div className="login-card">
            <div className="admin-logo">
              <img src={COMPANY.logoPath} alt="SR Master Bags logo" width="46" height="46" />
              <strong>MASTER BAGS</strong>
            </div>
            <p className="kicker">
              {supabaseEnabled ? 'Supabase Admin Login' : 'Content workspace · Local preview'}
            </p>
            <h1>Manage your catalogue.</h1>
            <p className="muted">
              Update product entries, photography, technical specs and customer enquiries.
            </p>
            {!supabaseEnabled && (
              <div className="security-note" role="note">
                <strong>Development preview — Supabase keys not set yet</strong>
                <span>
                  Add your <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in{' '}
                  <code>.env.local</code> and run <code>supabase/schema.sql</code> to enable live auth &amp; database sync for <code>{ADMIN_EMAIL}</code>.
                </span>
              </div>
            )}
            <form onSubmit={handleLogin} noValidate>
              <label>
                Email
                <input
                  type="email"
                  autoComplete="username"
                  placeholder={ADMIN_EMAIL}
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder={supabaseEnabled ? 'Your Supabase password' : 'Any value for local preview'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </label>
              <button className="primary" type="submit" disabled={loginBusy}>
                {loginBusy
                  ? 'Signing in...'
                  : supabaseEnabled
                    ? 'Sign in with Supabase'
                    : 'Enter preview workspace'}
              </button>
              {loginError && <p className="error" role="alert">{loginError}</p>}
            </form>
            <Link className="back-link" to="/">← Back to public website</Link>
          </div>
        </section>
      ) : (
        <section className="workspace">
          <aside className={`sidebar${sidebarOpen ? ' open' : ''}`} id="adminSidebar">
            <Link className="admin-brand" to="/">
              <img src={COMPANY.logoPath} alt="" width="40" height="40" />
              <div>
                <strong>MASTER BAGS</strong>
                <small>{supabaseEnabled ? 'supabase connected' : 'local preview admin'}</small>
              </div>
            </Link>
            <nav aria-label="Admin navigation">
              {['overview', 'products', 'enquiries'].map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`side-link${view === v ? ' active' : ''}`}
                  onClick={() => {
                    setView(v);
                    setSidebarOpen(false);
                  }}
                >
                  {viewTitles[v]}
                </button>
              ))}
              <Link className="side-link" to="/products" target="_blank" rel="noopener noreferrer">
                View public catalogue ↗
              </Link>
              <Link className="side-link" to="/">Back to website</Link>
            </nav>
            <button type="button" className="logout" onClick={handleLogout}>
              {supabaseEnabled ? 'Sign out' : 'Exit preview'}
            </button>
          </aside>

          <main className="admin-main" id="admin-main">
            <header className="admin-topbar">
              <div>
                <p className="kicker">
                  SR Master Bags / {supabaseEnabled ? authUserEmail || 'Supabase Admin' : 'Admin Preview'}
                </p>
                <h1>{viewTitles[view]}</h1>
              </div>
              <div className="topbar-actions">
                <span className="preview-badge">
                  {supabaseEnabled ? 'SUPABASE LIVE' : 'LOCAL PREVIEW ONLY'}
                </span>
                <button
                  type="button"
                  className="mobile-menu-button"
                  aria-expanded={sidebarOpen}
                  aria-controls="adminSidebar"
                  onClick={() => setSidebarOpen((prev) => !prev)}
                >
                  Menu
                </button>
              </div>
            </header>

            {!supabaseEnabled && (
              <div className="security-banner" role="note">
                <strong>Development mode:</strong> Changes are stored only in this browser via{' '}
                <code>localStorage</code>. Add your Supabase URL &amp; Publishable Key in <code>.env.local</code> to switch to live Supabase Auth &amp; Postgres.
              </div>
            )}

            {toastMsg && (
              <div className="toast" role="status" aria-live="polite">{toastMsg}</div>
            )}

            {/* OVERVIEW */}
            {view === 'overview' && (
              <section>
                <div className="metric-grid">
                  <article className="metric">
                    <span>Catalogue products</span>
                    <strong>{products.length}</strong>
                    <small>{products.filter((p) => Boolean(p.image)).length} with photo paths</small>
                  </article>
                  <article className="metric">
                    <span>Active categories</span>
                    <strong>{new Set(products.map((p) => p.category)).size}</strong>
                    <small>used in public filters</small>
                  </article>
                  <article className="metric">
                    <span>Customer enquiries</span>
                    <strong>{enquiries.length}</strong>
                    <small>quote, sample &amp; builder</small>
                  </article>
                </div>

                <div className="overview-grid">
                  <article className="panel">
                    <div>
                      <p className="kicker">Catalogue readiness</p>
                      <h2>Keep the public site accurate.</h2>
                    </div>
                    <ol className="steps">
                      <li>
                        <span>01</span>
                        <div>
                          <strong>Verify real product photos</strong>
                          <p>Use clean SR Master Bags photography paths (<code>/images/2.jpg</code>) or upload directly to Supabase Storage.</p>
                        </div>
                      </li>
                      <li>
                        <span>02</span>
                        <div>
                          <strong>Publish confirmed specs only</strong>
                          <p>Enter verified GSM, dimensions, MOQ, handle style, gusset, pocket and printing details as they are confirmed.</p>
                        </div>
                      </li>
                      <li>
                        <span>03</span>
                        <div>
                          <strong>Review enquiries</strong>
                          <p>Submissions from the Quote, Sample Request and Custom Bag Builder are recorded alongside WhatsApp handoff.</p>
                        </div>
                      </li>
                    </ol>
                  </article>

                  <article className="panel">
                    <p className="kicker">{supabaseEnabled ? 'Database sync' : 'Browser storage sync'}</p>
                    <h2>Public site sync</h2>
                    <p className="muted">
                      {supabaseEnabled
                        ? `Connected to Supabase as ${authUserEmail}. Product edits are published live for all website visitors.`
                        : 'Product edits saved here sync immediately to the public catalogue in the same browser via sr_products_v1.'}
                    </p>
                    <div className="panel-actions">
                      <Link className="primary" to="/products">Open public catalogue ↗</Link>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => downloadJson(products, 'sr-master-bags-products.json')}
                      >
                        Export catalogue JSON
                      </button>
                    </div>
                  </article>
                </div>
              </section>
            )}

            {/* PRODUCTS */}
            {view === 'products' && (
              <section>
                <div className="view-toolbar">
                  <div>
                    <p className="kicker">Catalogue</p>
                    <h2>Products</h2>
                  </div>
                  <div className="toolbar-actions">
                    <button type="button" className="secondary" onClick={triggerRestoreDefaults}>
                      Restore defaults
                    </button>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => downloadJson(products, 'sr-master-bags-products.json')}
                    >
                      Export JSON
                    </button>
                    <button type="button" className="primary" onClick={() => openEditor(null)}>
                      Add product
                    </button>
                  </div>
                </div>

                <div className="filter-bar">
                  <label className="sr-only" htmlFor="adminProductSearch">Search products</label>
                  <input
                    id="adminProductSearch"
                    type="search"
                    placeholder="Search by name, ID or description..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <label className="sr-only" htmlFor="adminCategoryFilter">Filter by category</label>
                  <select
                    id="adminCategoryFilter"
                    value={catFilter}
                    onChange={(e) => setCatFilter(e.target.value)}
                  >
                    <option value="all">All categories</option>
                    <option value="tote">Cotton Tote Bags</option>
                    <option value="canvas">Canvas Tote Bags</option>
                    <option value="drawstring">Cotton Drawstring Bags</option>
                    <option value="grocery">Grocery &amp; Shopping Bags</option>
                    <option value="promotional">Promotional Bags</option>
                    <option value="corporate">Corporate Gift Bags</option>
                    <option value="printed">Custom Printed Bags</option>
                    <option value="private-label">Private Label Manufacturing</option>
                  </select>
                </div>

                <div className="table-panel">
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Category</th>
                          <th>Photo status</th>
                          <th>MOQ / Fabric</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <div className="product-cell">
                                {p.image ? (
                                  <img className="product-thumb" src={p.image} alt="" />
                                ) : (
                                  <div className="product-thumb-placeholder">SR</div>
                                )}
                                <div>
                                  <strong>{p.title}</strong>
                                  <span>{p.id}</span>
                                </div>
                              </div>
                            </td>
                            <td>{p.tag || CATEGORY_LABELS[p.category] || p.category}</td>
                            <td>
                              {p.image ? (
                                <span className="badge">
                                  Photo set{Array.isArray(p.gallery) && p.gallery.length > 1 ? ` (${p.gallery.length})` : ''}
                                </span>
                              ) : (
                                <span className="badge badge-warn">No photo</span>
                              )}
                            </td>
                            <td>
                              <div>{p.moq || 'Confirm MOQ'}</div>
                              <span style={{ fontSize: 11 }}>{p.fabric || 'Confirm fabric'}</span>
                            </td>
                            <td>
                              <div className="row-actions">
                                <button type="button" onClick={() => openEditor(p)}>Edit</button>
                                <button type="button" className="danger" onClick={() => triggerDeleteProduct(p)}>
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {filteredProducts.length === 0 && (
                    <div className="empty-state">
                      <strong>
                        {products.length === 0 ? 'Catalogue is intentionally empty.' : 'No matching products.'}
                      </strong>
                      <p>
                        {products.length === 0
                          ? 'All products were removed. The public site will stay empty until you add products or restore the 12 defaults.'
                          : 'Try clearing your search term or selecting another category filter.'}
                      </p>
                      <div className="empty-actions">
                        <button type="button" className="primary" onClick={() => openEditor(null)}>
                          Add first product
                        </button>
                        {products.length === 0 && (
                          <button type="button" className="secondary" onClick={triggerRestoreDefaults}>
                            Restore 12 default products
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ENQUIRIES */}
            {view === 'enquiries' && (
              <section>
                <div className="view-toolbar">
                  <div>
                    <p className="kicker">{supabaseEnabled ? 'Supabase Lead Log' : 'Local lead log'}</p>
                    <h2>Enquiries</h2>
                  </div>
                  <div className="toolbar-actions">
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => downloadJson(enquiries, 'sr-master-bags-enquiries.json')}
                    >
                      Export JSON
                    </button>
                    <button type="button" className="secondary" onClick={triggerClearEnquiries}>
                      Clear enquiries
                    </button>
                  </div>
                </div>

                <div className="table-panel">
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Contact</th>
                          <th>Interest &amp; Qty</th>
                          <th>Message</th>
                          <th>Recorded</th>
                        </tr>
                      </thead>
                      <tbody>
                        {enquiries.map((item, idx) => {
                          const type = item.type || 'quote';
                          const badgeClass =
                            type === 'sample'
                              ? 'badge-sample'
                              : type === 'custom-builder'
                                ? 'badge-builder'
                                : '';
                          const typeLabel =
                            type === 'sample' ? 'Sample' : type === 'custom-builder' ? 'Builder' : 'Quote';
                          return (
                            <tr key={item.id || `${item.received || idx}-${idx}`}>
                              <td>
                                <span className={`badge ${badgeClass}`}>{typeLabel}</span>
                              </td>
                              <td>
                                <strong style={{ color: 'var(--forest)', fontFamily: 'var(--serif)', display: 'block', fontSize: 14.5 }}>
                                  {item.name || 'Unnamed'}
                                </strong>
                                {item.company && (
                                  <>
                                    <span>{item.company}</span>
                                    <br />
                                  </>
                                )}
                                <span>{item.email || 'No email'}</span>
                                {item.phone && (
                                  <>
                                    <br />
                                    <span>{item.phone}</span>
                                  </>
                                )}
                              </td>
                              <td>
                                <div><strong>{item.interest || 'General enquiry'}</strong></div>
                                {item.quantity && <span>Qty: {item.quantity}</span>}
                              </td>
                              <td className="msg-cell">{item.message || ''}</td>
                              <td>{formatDate(item.received)}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {enquiries.length === 0 && (
                    <div className="empty-state">
                      <strong>No enquiries recorded yet.</strong>
                      <p>
                        When a visitor submits the Quote form, Sample Request form, or Custom Bag Builder, a copy is logged here before WhatsApp opens.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}
          </main>
        </section>
      )}

      {/* PRODUCT EDITOR MODAL */}
      {editorOpen && (
        <div className="modal open" aria-hidden="false">
          <div className="modal-backdrop" onClick={() => setEditorOpen(false)} />
          <div className="modal-card admin-modal-card" role="dialog" aria-modal="true" aria-labelledby="dialogTitle">
            <form onSubmit={handleSaveProduct} noValidate>
              <div className="dialog-head">
                <div>
                  <p className="kicker">Catalogue editor</p>
                  <h2 id="dialogTitle">{formState.id ? 'Edit product' : 'Add product'}</h2>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Close editor"
                >
                  Close ×
                </button>
              </div>

              {formError && <p className="error" role="alert">{formError}</p>}

              <div className="form-grid">
                <label>
                  Product name <span className="req">*</span>
                  <input
                    required
                    maxLength={80}
                    placeholder="e.g., Plain Cotton Tote"
                    value={formState.title}
                    onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
                  />
                </label>

                <label>
                  Category <span className="req">*</span>
                  <select
                    required
                    value={formState.category}
                    onChange={(e) => setFormState((p) => ({ ...p, category: e.target.value }))}
                  >
                    <option value="tote">Cotton Tote Bags</option>
                    <option value="canvas">Canvas Tote Bags</option>
                    <option value="drawstring">Cotton Drawstring Bags</option>
                    <option value="grocery">Grocery &amp; Shopping Bags</option>
                    <option value="promotional">Promotional Bags</option>
                    <option value="corporate">Corporate Gift Bags</option>
                    <option value="printed">Custom Printed Bags</option>
                    <option value="private-label">Private Label Manufacturing</option>
                  </select>
                </label>

                <label className="full">
                  Short description <span className="req">*</span>
                  <textarea
                    rows={3}
                    required
                    maxLength={260}
                    placeholder="Clear, honest summary for B2B buyers"
                    value={formState.description}
                    onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
                  />
                </label>

                <label className="full">
                  Highlight line / metadata
                  <input
                    maxLength={120}
                    placeholder="Custom sizes · Multiple handle options"
                    value={formState.meta}
                    onChange={(e) => setFormState((p) => ({ ...p, meta: e.target.value }))}
                  />
                </label>

                <label className="full">
                  Primary image URL or project path
                  <input
                    placeholder="/images/2.jpg or https://..."
                    value={formState.image}
                    onChange={(e) => setFormState((p) => ({ ...p, image: e.target.value }))}
                  />
                  <small className="field-hint">
                    Project paths like <code>/images/2.jpg</code> load from <code>public/</code>.
                  </small>
                </label>

                {supabaseEnabled && (
                  <label className="full">
                    Or upload image to Supabase Storage
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={handleImageUpload}
                    />
                    {uploading && <small className="field-hint">Uploading image...</small>}
                  </label>
                )}

                <label className="full">
                  Additional gallery images (comma-separated paths)
                  <input
                    placeholder="/images/7.jpg, /images/3.jpg"
                    value={formState.gallery}
                    onChange={(e) => setFormState((p) => ({ ...p, gallery: e.target.value }))}
                  />
                </label>

                <label>
                  Fabric type
                  <input
                    maxLength={100}
                    placeholder="Confirm on enquiry"
                    value={formState.fabric}
                    onChange={(e) => setFormState((p) => ({ ...p, fabric: e.target.value }))}
                  />
                </label>
                <label>
                  Fabric GSM
                  <input
                    maxLength={80}
                    placeholder="Confirm GSM on enquiry"
                    value={formState.gsm}
                    onChange={(e) => setFormState((p) => ({ ...p, gsm: e.target.value }))}
                  />
                </label>
                <label>
                  Dimensions
                  <input
                    maxLength={100}
                    placeholder="Custom sizes available"
                    value={formState.dimensions}
                    onChange={(e) => setFormState((p) => ({ ...p, dimensions: e.target.value }))}
                  />
                </label>
                <label>
                  Handle type
                  <input
                    maxLength={100}
                    placeholder="Self-fabric / webbing"
                    value={formState.handle}
                    onChange={(e) => setFormState((p) => ({ ...p, handle: e.target.value }))}
                  />
                </label>
                <label>
                  Handle length
                  <input
                    maxLength={80}
                    placeholder="Short or shoulder length"
                    value={formState.handleLength}
                    onChange={(e) => setFormState((p) => ({ ...p, handleLength: e.target.value }))}
                  />
                </label>
                <label>
                  Available colours
                  <input
                    maxLength={100}
                    placeholder="Natural & custom dyed"
                    value={formState.colours}
                    onChange={(e) => setFormState((p) => ({ ...p, colours: e.target.value }))}
                  />
                </label>
                <label>
                  Printing options
                  <input
                    maxLength={120}
                    placeholder="Confirm on enquiry"
                    value={formState.printing}
                    onChange={(e) => setFormState((p) => ({ ...p, printing: e.target.value }))}
                  />
                </label>
                <label>
                  Gusset option
                  <input
                    maxLength={100}
                    placeholder="Flat / bottom / full gusset"
                    value={formState.gusset}
                    onChange={(e) => setFormState((p) => ({ ...p, gusset: e.target.value }))}
                  />
                </label>
                <label>
                  Pocket option
                  <input
                    maxLength={100}
                    placeholder="Optional inner/outer pocket"
                    value={formState.pocket}
                    onChange={(e) => setFormState((p) => ({ ...p, pocket: e.target.value }))}
                  />
                </label>
                <label>
                  Zipper / closure
                  <input
                    maxLength={100}
                    placeholder="Open top / optional zipper"
                    value={formState.zipper}
                    onChange={(e) => setFormState((p) => ({ ...p, zipper: e.target.value }))}
                  />
                </label>
                <label>
                  MOQ
                  <input
                    maxLength={80}
                    placeholder="Confirm MOQ on enquiry"
                    value={formState.moq}
                    onChange={(e) => setFormState((p) => ({ ...p, moq: e.target.value }))}
                  />
                </label>
                <label>
                  Customization details
                  <input
                    maxLength={140}
                    placeholder="Discuss with our team"
                    value={formState.customization}
                    onChange={(e) => setFormState((p) => ({ ...p, customization: e.target.value }))}
                  />
                </label>
              </div>

              <div className={`image-preview${previewInfo.status === 'error' ? ' is-error' : ''}`}>
                {previewInfo.status === 'loaded' ? (
                  <div>
                    <img src={previewInfo.src} alt="Product preview" />
                    <div style={{ marginTop: 8, fontSize: 11.5 }}>{previewInfo.text}</div>
                  </div>
                ) : (
                  previewInfo.text
                )}
              </div>

              <div className="dialog-actions">
                <button type="button" className="secondary" onClick={() => setEditorOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL */}
      {confirmState && (
        <div className="modal open" aria-hidden="false">
          <div className="modal-backdrop" onClick={() => setConfirmState(null)} />
          <div className="modal-card confirm-modal-card" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">
            <h2 id="confirmTitle" style={{ margin: '0 0 8px' }}>{confirmState.title}</h2>
            <p className="muted">{confirmState.message}</p>
            <div className="dialog-actions">
              <button type="button" className="secondary" onClick={() => setConfirmState(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="primary danger-btn"
                onClick={() => {
                  const fn = confirmState.onConfirm;
                  setConfirmState(null);
                  fn?.();
                }}
              >
                {confirmState.proceedLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

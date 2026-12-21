import { CATEGORY_LABELS, defaultProducts } from './products';

export const PRODUCTS_KEY = 'sr_products_v1';
export const ENQUIRIES_KEY = 'sr_inquiries_v1';
export const ADMIN_SESSION_KEY = 'sr_admin_preview_session';

export function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return false;
  return true;
}

export function resolvePublicPath(path) {
  const trimmed = String(path || '').trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|\/)/i.test(trimmed)) return trimmed;
  return `/${trimmed.replace(/^\.\//, '')}`;
}

export function normalizeProduct(product) {
  const category = product.category || 'tote';
  const image = isSafeUrl(product.image) ? resolvePublicPath(product.image) : '';
  const rawGallery = Array.isArray(product.gallery)
    ? product.gallery.filter(isSafeUrl).map(resolvePublicPath)
    : typeof product.gallery === 'string'
      ? product.gallery.split(',').map((s) => s.trim()).filter(isSafeUrl).map(resolvePublicPath)
      : [];
  const gallery = rawGallery.length ? rawGallery : image ? [image] : [];

  return {
    ...product,
    id: product.id || `${category}-${Math.random().toString(36).slice(2, 8)}`,
    category,
    tag: product.tag || CATEGORY_LABELS[category] || 'Cotton Bags',
    title: product.title || 'Cotton Bag',
    description: product.description || 'Customizable cotton bag manufactured to order.',
    meta: product.meta || 'Custom sizes · Bulk enquiries welcome',
    image: image || gallery[0] || '',
    gallery,
    fabric: product.fabric || 'Confirm on enquiry',
    gsm: product.gsm || 'Confirm on enquiry',
    dimensions: product.dimensions || 'Custom / confirm on enquiry',
    handle: product.handle || 'Confirm on enquiry',
    handleLength: product.handleLength || 'Confirm on enquiry',
    colours: product.colours || 'Natural & custom options',
    printing: product.printing || 'Confirm on enquiry',
    gusset: product.gusset || 'Confirm on enquiry',
    pocket: product.pocket || 'Optional — confirm on enquiry',
    zipper: product.zipper || 'Optional — confirm on enquiry',
    moq: product.moq || 'Confirm MOQ on enquiry',
    customization: product.customization || 'Discuss specification with our team'
  };
}

// Distinguish uninitialized (null) from intentionally empty ([])
export function readProducts() {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (raw === null) return defaultProducts.map(normalizeProduct);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultProducts.map(normalizeProduct);
    return parsed.map(normalizeProduct);
  } catch {
    return defaultProducts.map(normalizeProduct);
  }
}

export function writeProducts(list) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(list));
}

export function readEnquiries() {
  try {
    const raw = localStorage.getItem(ENQUIRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEnquiryToStorage(entry) {
  try {
    const list = readEnquiries();
    const next = [{ ...entry, received: new Date().toISOString() }, ...list].slice(0, 100);
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function clearEnquiriesStorage() {
  localStorage.removeItem(ENQUIRIES_KEY);
}

import { COMPANY } from './company';

export function buildWaUrl(text) {
  return `https://wa.me/${COMPANY.waNumber}?text=${encodeURIComponent(text)}`;
}

export function buildMailUrl(subject, body) {
  return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

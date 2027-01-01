import type { Invoice } from '../types/invoice';

export const CURRENT_STORAGE_KEY = 'invoice_app_current';
export const HISTORY_STORAGE_KEY = 'invoice_app_history';
export const THEME_STORAGE_KEY = 'invoice_app_theme';
const MAX_HISTORY = 30;

export function loadCurrentInvoice(): Invoice | null {
  try {
    const raw = localStorage.getItem(CURRENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Invoice;
    if (!parsed || !parsed.business || !parsed.client || !Array.isArray(parsed.items)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveCurrentInvoice(invoice: Invoice): void {
  try {
    localStorage.setItem(CURRENT_STORAGE_KEY, JSON.stringify(invoice));
  } catch {
    // Gracefully ignore storage quota issues (e.g., very large embedded logo)
  }
}

export function loadInvoiceHistory(): Invoice[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Invoice[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveInvoiceHistory(history: Invoice[]): void {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
  } catch {
    // Ignore quota errors
  }
}

export function encodeInvoiceToHash(invoice: Invoice): string {
  // Strip overly large data-URL logos before encoding into a shareable URL fragment
  const shareable: Invoice = {
    ...invoice,
    business: {
      ...invoice.business,
      logoUrl:
        invoice.business.logoUrl && invoice.business.logoUrl.length > 4000
          ? ''
          : invoice.business.logoUrl,
    },
  };
  const json = JSON.stringify(shareable);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `#invoice=${b64}`;
}

export function decodeInvoiceFromHash(hash: string): Invoice | null {
  try {
    if (!hash || !hash.includes('invoice=')) return null;
    const raw = hash.replace(/^#/, '').split('invoice=')[1]?.split('&')[0];
    if (!raw) return null;
    const padded = raw.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Invoice;
    if (!parsed || !parsed.business || !parsed.client || !Array.isArray(parsed.items)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

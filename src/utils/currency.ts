import type {
  CurrencyCode,
  Invoice,
  InvoiceTotals,
  ValidationErrors,
} from '../types/invoice';

export interface CurrencyOption {
  code: CurrencyCode;
  label: string;
  symbol: string;
  decimals: number;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'USD', label: 'USD — US Dollar', symbol: '$', decimals: 2 },
  { code: 'EUR', label: 'EUR — Euro', symbol: '€', decimals: 2 },
  { code: 'GBP', label: 'GBP — British Pound', symbol: '£', decimals: 2 },
  { code: 'PKR', label: 'PKR — Pakistani Rupee', symbol: 'Rs', decimals: 2 },
  { code: 'CAD', label: 'CAD — Canadian Dollar', symbol: 'CA$', decimals: 2 },
  { code: 'AUD', label: 'AUD — Australian Dollar', symbol: 'A$', decimals: 2 },
  { code: 'AED', label: 'AED — UAE Dirham', symbol: 'AED', decimals: 2 },
  { code: 'JPY', label: 'JPY — Japanese Yen', symbol: '¥', decimals: 0 },
];

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const meta = CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0];

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: meta.decimals,
      maximumFractionDigits: meta.decimals,
    }).format(safe);
  } catch {
    return `${meta.symbol} ${safe.toFixed(meta.decimals)}`;
  }
}

export function calculateInvoiceTotals(invoice: Invoice): InvoiceTotals {
  const lineTotals: Record<string, { base: number; tax: number; total: number }> = {};
  let subtotal = 0;

  for (const item of invoice.items) {
    const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
    const price = Math.max(0, Number.isFinite(item.price) ? item.price : 0);
    const taxRate = Math.max(0, Math.min(100, Number.isFinite(item.taxRate) ? item.taxRate : 0));
    const base = qty * price;
    const tax = base * (taxRate / 100);
    lineTotals[item.id] = { base, tax, total: base + tax };
    subtotal += base;
  }

  const discountPct = Math.max(
    0,
    Math.min(100, Number.isFinite(invoice.discountRate) ? invoice.discountRate : 0)
  );
  const discountAmount = subtotal * (discountPct / 100);
  const discountFactor = subtotal > 0 ? (subtotal - discountAmount) / subtotal : 1;

  // Apply discount proportionally before computing effective tax
  let taxAmount = 0;
  for (const item of invoice.items) {
    const row = lineTotals[item.id];
    if (row) {
      taxAmount += row.tax * discountFactor;
    }
  }

  const shipping = Math.max(0, Number.isFinite(invoice.shipping) ? invoice.shipping : 0);
  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const grandTotal = taxableSubtotal + taxAmount + shipping;

  return {
    subtotal,
    discountAmount,
    taxableSubtotal,
    taxAmount,
    shipping,
    grandTotal,
    lineTotals,
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInvoice(invoice: Invoice): {
  valid: boolean;
  errors: ValidationErrors;
  messages: string[];
} {
  const errors: ValidationErrors = { itemErrors: {} };
  const messages: string[] = [];

  if (!invoice.invoiceNumber.trim()) {
    errors.invoiceNumber = 'Invoice number is required.';
    messages.push('Invoice number is required.');
  }

  if (!invoice.business.name.trim()) {
    errors.businessName = 'Business name is required.';
    messages.push('Business name is required.');
  }

  if (invoice.business.email.trim() && !EMAIL_RE.test(invoice.business.email.trim())) {
    errors.businessEmail = 'Enter a valid business email address.';
    messages.push('Enter a valid business email address.');
  }

  if (!invoice.client.name.trim()) {
    errors.clientName = 'Client name is required.';
    messages.push('Client name is required.');
  }

  if (invoice.client.email.trim() && !EMAIL_RE.test(invoice.client.email.trim())) {
    errors.clientEmail = 'Enter a valid client email address.';
    messages.push('Enter a valid client email address.');
  }

  if (invoice.items.length === 0) {
    errors.items = 'Add at least one line item.';
    messages.push('Add at least one line item.');
  } else {
    let validRows = 0;
    for (const item of invoice.items) {
      const desc = item.description.trim();
      if (!desc) {
        errors.itemErrors![item.id] = 'Description is required.';
      } else if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
        errors.itemErrors![item.id] = 'Quantity must be greater than 0.';
      } else if (!Number.isFinite(item.price) || item.price < 0) {
        errors.itemErrors![item.id] = 'Unit price cannot be negative.';
      } else {
        validRows += 1;
      }
    }
    if (validRows === 0) {
      errors.items = 'Include at least one complete line item with positive quantity.';
      messages.push('Include at least one complete line item with positive quantity.');
    } else if (Object.keys(errors.itemErrors!).length > 0) {
      errors.items = 'Review highlighted line items before exporting.';
      messages.push('Review highlighted line items before exporting.');
    }
  }

  return {
    valid: messages.length === 0,
    errors,
    messages,
  };
}

export function formatInvoiceAsSummary(invoice: Invoice, totals: InvoiceTotals): string {
  const lines: string[] = [
    `INVOICE ${invoice.invoiceNumber || 'DRAFT'}`,
    invoice.poNumber ? `PO Number: ${invoice.poNumber}` : '',
    `Issue Date: ${invoice.issueDate} | Due Date: ${invoice.dueDate} (${invoice.paymentTerms})`,
    '',
    `From: ${invoice.business.name || '—'}`,
    invoice.business.email ? `Email: ${invoice.business.email}` : '',
    invoice.business.phone ? `Phone: ${invoice.business.phone}` : '',
    invoice.business.taxId ? `Tax ID: ${invoice.business.taxId}` : '',
    '',
    `Bill To: ${invoice.client.name || '—'}`,
    invoice.client.email ? `Email: ${invoice.client.email}` : '',
    invoice.client.taxId ? `Tax ID: ${invoice.client.taxId}` : '',
    '',
    'Line Items:',
    ...invoice.items.map((item) => {
      const rowTotal = totals.lineTotals[item.id]?.base ?? 0;
      return `- ${item.description || 'Untitled item'} (${item.quantity} x ${formatCurrency(
        item.price,
        invoice.currency
      )}${item.taxRate ? `, ${item.taxRate}% tax` : ''}) = ${formatCurrency(
        rowTotal,
        invoice.currency
      )}`;
    }),
    '',
    `Subtotal: ${formatCurrency(totals.subtotal, invoice.currency)}`,
    totals.discountAmount > 0
      ? `Discount (${invoice.discountRate}%): -${formatCurrency(
          totals.discountAmount,
          invoice.currency
        )}`
      : '',
    `Tax: ${formatCurrency(totals.taxAmount, invoice.currency)}`,
    totals.shipping > 0
      ? `Shipping: ${formatCurrency(totals.shipping, invoice.currency)}`
      : '',
    `Total Due: ${formatCurrency(totals.grandTotal, invoice.currency)}`,
    '',
    invoice.notes ? `Notes: ${invoice.notes}` : '',
  ];

  return lines.filter((line, idx, arr) => {
    if (line !== '') return true;
    return arr[idx - 1] !== '';
  }).join('\n').trim();
}

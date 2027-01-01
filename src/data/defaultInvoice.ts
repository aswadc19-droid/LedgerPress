import type { Invoice } from '../types/invoice';

function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const seq = String(Math.floor(1000 + Math.random() * 8999));
  return `INV-${year}-${seq}`;
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultInvoice(): Invoice {
  const today = new Date();
  const due = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

  return {
    id: createId(),
    invoiceNumber: 'INV-2027-1042',
    poNumber: 'PO-8831',
    issueDate: formatIsoDate(today),
    dueDate: formatIsoDate(due),
    currency: 'USD',
    paymentTerms: 'Net 30',
    notes:
      'Thank you for your partnership. Please remit payment via ACH or wire transfer within the stated terms referencing the invoice number above.',
    business: {
      name: 'Northline Design Studio',
      email: 'billing@northlinestudio.co',
      phone: '+1 (415) 555-0194',
      address: '548 Market Street, Suite 420\nSan Francisco, CA 94104',
      taxId: 'EIN 84-2910447',
      logoUrl: '',
    },
    client: {
      name: 'Kestrel Architecture Group',
      email: 'ap@kestrelarch.com',
      address: '120 NW Flanders Street, Floor 3\nPortland, OR 97209',
      taxId: 'TAX-OR-44028',
    },
    items: [
      {
        id: createId(),
        description: 'Brand identity system & typographic guidelines',
        quantity: 1,
        price: 4200,
        taxRate: 8,
      },
      {
        id: createId(),
        description: 'Interactive web flagship & motion choreography',
        quantity: 28,
        price: 165,
        taxRate: 8,
      },
      {
        id: createId(),
        description: 'Production QA audit & performance tuning',
        quantity: 1,
        price: 950,
        taxRate: 0,
      },
    ],
    discountRate: 5,
    shipping: 0,
    templateStyle: 'editorial',
    updatedAt: new Date().toISOString(),
  };
}

export function createBlankInvoice(): Invoice {
  const today = new Date();
  const due = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

  return {
    id: createId(),
    invoiceNumber: generateInvoiceNumber(),
    poNumber: '',
    issueDate: formatIsoDate(today),
    dueDate: formatIsoDate(due),
    currency: 'USD',
    paymentTerms: 'Net 30',
    notes: 'Payment due within the stated terms. Thank you for your business.',
    business: {
      name: '',
      email: '',
      phone: '',
      address: '',
      taxId: '',
      logoUrl: '',
    },
    client: {
      name: '',
      email: '',
      address: '',
      taxId: '',
    },
    items: [
      {
        id: createId(),
        description: '',
        quantity: 1,
        price: 0,
        taxRate: 0,
      },
    ],
    discountRate: 0,
    shipping: 0,
    templateStyle: 'editorial',
    updatedAt: new Date().toISOString(),
  };
}

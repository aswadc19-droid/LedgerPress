export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
  taxRate: number;
}

export interface BusinessDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  logoUrl: string;
}

export interface ClientDetails {
  name: string;
  email: string;
  address: string;
  taxId: string;
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'PKR' | 'CAD' | 'AUD' | 'JPY' | 'AED';

export type PaymentTerms =
  | 'Due on Receipt'
  | 'Net 7'
  | 'Net 15'
  | 'Net 30'
  | 'Net 45'
  | 'Net 60';

export type InvoiceTemplateStyle =
  | 'editorial'
  | 'minimal'
  | 'ledger'
  | 'monograph'
  | 'studio';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  poNumber: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  paymentTerms: PaymentTerms;
  notes: string;
  business: BusinessDetails;
  client: ClientDetails;
  items: LineItem[];
  discountRate: number;
  shipping: number;
  templateStyle: InvoiceTemplateStyle;
  updatedAt?: string;
}

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableSubtotal: number;
  taxAmount: number;
  shipping: number;
  grandTotal: number;
  lineTotals: Record<string, { base: number; tax: number; total: number }>;
}

export interface ValidationErrors {
  businessName?: string;
  businessEmail?: string;
  clientName?: string;
  clientEmail?: string;
  invoiceNumber?: string;
  items?: string;
  itemErrors?: Record<string, string>;
}

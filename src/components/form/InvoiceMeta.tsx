import { RefreshCw } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { generateInvoiceNumber } from '../../data/defaultInvoice';
import { CURRENCIES } from '../../utils/currency';
import type { CurrencyCode, PaymentTerms } from '../../types/invoice';
import { Input, Textarea } from '../ui/Input';
import { Select } from '../ui/Select';

const PAYMENT_TERMS: PaymentTerms[] = [
  'Due on Receipt',
  'Net 7',
  'Net 15',
  'Net 30',
  'Net 45',
  'Net 60',
];

function computeDueDate(issueDate: string, terms: PaymentTerms): string {
  const daysMap: Record<PaymentTerms, number> = {
    'Due on Receipt': 0,
    'Net 7': 7,
    'Net 15': 15,
    'Net 30': 30,
    'Net 45': 45,
    'Net 60': 60,
  };
  const base = issueDate ? new Date(`${issueDate}T12:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return issueDate;
  base.setDate(base.getDate() + daysMap[terms]);
  return `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(
    base.getDate()
  ).padStart(2, '0')}`;
}

export function InvoiceMeta() {
  const { invoice, dispatch, validation, showValidation } = useInvoice();

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4 items-end">
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input
              label="Invoice number *"
              value={invoice.invoiceNumber}
              onChange={(e) =>
                dispatch({ type: 'UPDATE_META', payload: { invoiceNumber: e.target.value } })
              }
              placeholder="INV-2027-1042"
              className="font-mono-code tabular-nums"
              error={showValidation ? validation.errors.invoiceNumber : undefined}
            />
          </div>
          <button
            type="button"
            onClick={() =>
              dispatch({
                type: 'UPDATE_META',
                payload: { invoiceNumber: generateInvoiceNumber() },
              })
            }
            aria-label="Generate new invoice number"
            title="Generate invoice number"
            className="h-[42px] w-[42px] rounded-xl border border-[var(--lx-border)] bg-[var(--lx-elevated)] flex items-center justify-center text-[var(--lx-muted)] hover:text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        <Input
          label="PO / Reference number"
          value={invoice.poNumber}
          onChange={(e) => dispatch({ type: 'UPDATE_META', payload: { poNumber: e.target.value } })}
          placeholder="Optional PO number"
          className="font-mono-code tabular-nums"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Select
          label="Currency"
          value={invoice.currency}
          onChange={(e) =>
            dispatch({
              type: 'UPDATE_META',
              payload: { currency: e.target.value as CurrencyCode },
            })
          }
          options={CURRENCIES.map((c) => ({ value: c.code, label: c.label }))}
        />

        <Select
          label="Payment terms"
          value={invoice.paymentTerms}
          onChange={(e) => {
            const terms = e.target.value as PaymentTerms;
            dispatch({
              type: 'UPDATE_META',
              payload: {
                paymentTerms: terms,
                dueDate: computeDueDate(invoice.issueDate, terms),
              },
            });
          }}
          options={PAYMENT_TERMS.map((t) => ({ value: t, label: t }))}
        />

        <Input
          label="Issue date"
          type="date"
          value={invoice.issueDate}
          onChange={(e) => {
            const nextIssue = e.target.value;
            dispatch({
              type: 'UPDATE_META',
              payload: {
                issueDate: nextIssue,
                dueDate: computeDueDate(nextIssue, invoice.paymentTerms),
              },
            });
          }}
        />

        <Input
          label="Due date"
          type="date"
          value={invoice.dueDate}
          onChange={(e) => dispatch({ type: 'UPDATE_META', payload: { dueDate: e.target.value } })}
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Discount (%)"
          type="number"
          min={0}
          max={100}
          step="any"
          value={Number.isNaN(invoice.discountRate) ? '' : invoice.discountRate}
          onChange={(e) =>
            dispatch({
              type: 'UPDATE_META',
              payload: {
                discountRate: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)),
              },
            })
          }
          className="font-mono-code tabular-nums"
        />

        <Input
          label={`Shipping / Handling (${invoice.currency})`}
          type="number"
          min={0}
          step="any"
          value={Number.isNaN(invoice.shipping) ? '' : invoice.shipping}
          onChange={(e) =>
            dispatch({
              type: 'UPDATE_META',
              payload: { shipping: Math.max(0, parseFloat(e.target.value) || 0) },
            })
          }
          className="font-mono-code tabular-nums"
        />
      </div>

      <Textarea
        label="Notes & payment instructions"
        rows={3}
        value={invoice.notes}
        onChange={(e) => dispatch({ type: 'UPDATE_META', payload: { notes: e.target.value } })}
        placeholder="Wire details, thank-you note, or late-fee terms"
      />
    </div>
  );
}

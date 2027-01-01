import { useState } from 'react';
import { Save, RotateCcw, AlertCircle } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { formatCurrency } from '../../utils/currency';
import { BusinessDetails } from './BusinessDetails';
import { ClientDetails } from './ClientDetails';
import { LineItems } from './LineItems';
import { InvoiceMeta } from './InvoiceMeta';
import { Button } from '../ui/Button';

type FormTab = 'parties' | 'items' | 'terms';

export function FormContainer() {
  const { invoice, totals, validation, showValidation, saveToHistory, dispatch, notify } =
    useInvoice();
  const [tab, setTab] = useState<FormTab>('parties');

  const tabs: Array<{ id: FormTab; label: string }> = [
    { id: 'parties', label: '01. Details' },
    { id: 'items', label: '02. Line Items' },
    { id: 'terms', label: '03. Terms & Totals' },
  ];

  return (
    <div className="rounded-2xl border border-[var(--lx-border)] bg-[var(--lx-surface)]/92 backdrop-blur-md p-5 sm:p-7 space-y-6 shadow-[var(--lx-shadow-card)]">
      {/* Live balance header strip */}
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 border-b border-[var(--lx-border)]/60">
        <div>
          <p className="text-xs text-[var(--lx-muted)]">Current invoice total</p>
          <p className="text-2xl font-mono-code font-medium tabular-nums text-[var(--lx-text)] mt-0.5">
            {formatCurrency(totals.grandTotal, invoice.currency)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={saveToHistory}>
            <Save className="w-3.5 h-3.5" />
            Save
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              dispatch({ type: 'RESET_INVOICE', payload: 'blank' });
              notify('Started a blank invoice.');
            }}
            aria-label="Reset to blank invoice"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New
          </Button>
        </div>
      </div>

      {/* Validation summary banner */}
      {showValidation && !validation.valid && (
        <div
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs text-red-700 dark:text-red-300 space-y-0.5">
            <p className="font-medium">Complete the following before exporting:</p>
            <p>{validation.messages.join(' ')}</p>
          </div>
        </div>
      )}

      {/* Segmented form tabs */}
      <div
        role="tablist"
        aria-label="Invoice form sections"
        className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--lx-bg)]/80 border border-[var(--lx-border)] overflow-x-auto max-w-full"
      >
        {tabs.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--lx-metal)] text-[#08090B]'
                  : 'text-[var(--lx-muted)] hover:text-[var(--lx-text)]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab panels */}
      <div className="animate-fade-panel" key={tab}>
        {tab === 'parties' && (
          <div className="space-y-8">
            <BusinessDetails />
            <div className="border-t border-[var(--lx-border)]/70 pt-7">
              <p className="font-serif-accent text-xl text-[var(--lx-text)] mb-4">
                Bill <span className="italic text-[var(--lx-metal)]">to</span>
              </p>
              <ClientDetails />
            </div>
          </div>
        )}

        {tab === 'items' && <LineItems />}
        {tab === 'terms' && <InvoiceMeta />}
      </div>
    </div>
  );
}

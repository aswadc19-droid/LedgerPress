import { useState } from 'react';
import { Save, RotateCcw, AlertCircle } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { BusinessDetails } from './BusinessDetails';
import { ClientDetails } from './ClientDetails';
import { LineItems } from './LineItems';
import { InvoiceMeta } from './InvoiceMeta';
import { Button } from '../ui/Button';

type FormTab = 'parties' | 'items' | 'terms';

export function FormContainer() {
  const { validation, showValidation, saveToHistory, dispatch, notify } = useInvoice();
  const [tab, setTab] = useState<FormTab>('parties');

  const tabs: Array<{ id: FormTab; label: string }> = [
    { id: 'parties', label: '01. Details' },
    { id: 'items', label: '02. Line Items' },
    { id: 'terms', label: '03. Terms & Totals' },
  ];

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0b0b0d] p-5 sm:p-7 space-y-6">
      {/* Validation summary banner */}
      {showValidation && !validation.valid && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-950/30 px-4 py-3 flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs text-red-700 dark:text-red-300 space-y-0.5">
            <p className="font-medium">Fix the following before exporting:</p>
            <p>{validation.messages.join(' ')}</p>
          </div>
        </div>
      )}

      {/* Segmented form tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-white/10">
        <div
          role="tablist"
          aria-label="Invoice form sections"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-zinc-100 dark:bg-white/[0.05] overflow-x-auto max-w-full"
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
                    ? 'bg-zinc-950 text-white dark:bg-[#f4f3ee] dark:text-[#050505]'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-[#f4f3ee]/62 dark:hover:text-[#f4f3ee]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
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

      {/* Tab panels */}
      <div className="animate-fade-panel" key={tab}>
        {tab === 'parties' && (
          <div className="space-y-8">
            <BusinessDetails />
            <div className="border-t border-zinc-200 dark:border-white/10 pt-7">
              <p className="text-sm font-medium text-zinc-900 dark:text-[#f4f3ee] mb-4">
                Bill to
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

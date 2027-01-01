import { useEffect } from 'react';
import { Copy, Trash2, X, FileText } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/currency';
import { Button } from '../ui/Button';

export function HistoryModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    history,
    dispatch,
    saveToHistory,
    duplicateFromHistory,
    deleteFromHistory,
    notify,
  } = useInvoice();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Saved invoice history"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#0c0c0e] p-6 md:p-8 max-h-[85vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-zinc-200 dark:border-white/10">
          <div>
            <p className="text-xs text-zinc-500 dark:text-[#f4f3ee]/50 mb-1">
              Local Storage Archive
            </p>
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950 dark:text-[#f4f3ee]">
              Saved Invoices
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history modal"
            className="w-9 h-9 rounded-full border border-zinc-200 dark:border-white/15 flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:text-[#f4f3ee]/65 dark:hover:text-[#f4f3ee] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {history.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <FileText className="w-8 h-8 text-zinc-300 dark:text-[#f4f3ee]/25 mx-auto" />
              <div>
                <p className="text-sm font-medium text-zinc-800 dark:text-[#f4f3ee]/85">
                  No saved invoices yet
                </p>
                <p className="text-xs text-zinc-500 dark:text-[#f4f3ee]/50 mt-1">
                  Save the current draft to revisit, duplicate, or compare it later.
                </p>
              </div>
              <Button size="sm" variant="primary" onClick={saveToHistory}>
                Save current invoice
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-white/10">
              {history.map((item) => {
                const totals = calculateInvoiceTotals(item);
                return (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-[#f4f3ee]/50 tabular-nums">
                        <span className="font-mono-code font-medium text-zinc-900 dark:text-[#f4f3ee]">
                          {item.invoiceNumber || 'DRAFT'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.issueDate}</span>
                      </div>
                      <p className="text-sm font-medium text-zinc-900 dark:text-[#f4f3ee] truncate mt-1">
                        {item.client.name || 'Unnamed client'}
                      </p>
                      <p className="text-xs font-mono-code tabular-nums text-zinc-600 dark:text-[#f4f3ee]/62 mt-0.5">
                        {formatCurrency(totals.grandTotal, item.currency)} · {item.items.length}{' '}
                        {item.items.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          dispatch({ type: 'LOAD_INVOICE', payload: item });
                          notify(`Loaded ${item.invoiceNumber || 'draft'}.`);
                          onClose();
                        }}
                      >
                        Load
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`Duplicate ${item.invoiceNumber}`}
                        onClick={() => duplicateFromHistory(item)}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        aria-label={`Delete ${item.invoiceNumber}`}
                        onClick={() => deleteFromHistory(item.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

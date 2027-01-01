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
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Saved invoice history"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[var(--lx-border)] bg-[var(--lx-surface)] p-6 md:p-8 max-h-[85vh] flex flex-col shadow-[var(--lx-shadow-card)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--lx-border)]/70">
          <div>
            <p className="text-xs text-[var(--lx-muted)] mb-1">Local Browser Archive</p>
            <h2 className="text-3xl font-serif-accent font-normal text-[var(--lx-text)]">
              Saved <span className="italic text-[var(--lx-metal)]">invoices</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close history modal"
            className="w-9 h-9 rounded-full border border-[var(--lx-border)] bg-[var(--lx-elevated)] flex items-center justify-center text-[var(--lx-muted)] hover:text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          {history.length === 0 ? (
            <div className="py-12 text-center space-y-4">
              <FileText className="w-8 h-8 text-[var(--lx-metal)]/55 mx-auto" />
              <div>
                <p className="text-sm font-medium text-[var(--lx-text)]">
                  No saved invoices yet
                </p>
                <p className="text-xs text-[var(--lx-muted)] mt-1">
                  Save the current draft to revisit, duplicate, or compare it later.
                </p>
              </div>
              <Button size="sm" variant="primary" onClick={saveToHistory}>
                Save current invoice
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-[var(--lx-border)]/60">
              {history.map((item) => {
                const totals = calculateInvoiceTotals(item);
                return (
                  <div
                    key={item.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-[var(--lx-muted)] tabular-nums">
                        <span className="font-mono-code font-medium text-[var(--lx-metal)]">
                          {item.invoiceNumber || 'DRAFT'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.issueDate}</span>
                      </div>
                      <p className="text-sm font-medium text-[var(--lx-text)] truncate mt-1">
                        {item.client.name || 'Unnamed client'}
                      </p>
                      <p className="text-xs font-mono-code tabular-nums text-[var(--lx-muted)] mt-0.5">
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

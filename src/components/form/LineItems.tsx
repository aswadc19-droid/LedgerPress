import { Plus, Trash2 } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { formatCurrency } from '../../utils/currency';
import { Button } from '../ui/Button';

export function LineItems() {
  const { invoice, totals, dispatch, validation, showValidation } = useInvoice();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-serif-accent text-xl text-[var(--lx-text)]">
            Line <span className="italic text-[var(--lx-metal)]">items</span>
          </p>
          <p className="text-xs text-[var(--lx-muted)] mt-0.5 tabular-nums">
            {invoice.items.length} {invoice.items.length === 1 ? 'item' : 'items'} · Subtotal{' '}
            <span className="font-mono-code font-medium text-[var(--lx-text)]">
              {formatCurrency(totals.subtotal, invoice.currency)}
            </span>
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => dispatch({ type: 'ADD_LINE_ITEM' })}
          aria-label="Add new line item"
        >
          <Plus className="w-3.5 h-3.5" />
          Add row
        </Button>
      </div>

      {showValidation && validation.errors.items && (
        <p className="text-xs text-red-600 dark:text-red-400" role="alert">
          {validation.errors.items}
        </p>
      )}

      {invoice.items.length === 0 ? (
        <div className="py-10 text-center border border-dashed border-[var(--lx-border-strong)] rounded-xl">
          <p className="text-sm text-[var(--lx-muted)] mb-3">
            No line items added yet.
          </p>
          <Button size="sm" variant="primary" onClick={() => dispatch({ type: 'ADD_LINE_ITEM' })}>
            <Plus className="w-3.5 h-3.5" />
            Add first item
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--lx-border)]/70 border-t border-b border-[var(--lx-border)]/70">
          {invoice.items.map((item, idx) => {
            const rowError = showValidation ? validation.errors.itemErrors?.[item.id] : undefined;
            const rowSubtotal = totals.lineTotals[item.id]?.base ?? 0;

            return (
              <div key={item.id} className="py-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <label className="sr-only" htmlFor={`desc-${item.id}`}>
                      Item {idx + 1} description
                    </label>
                    <input
                      id={`desc-${item.id}`}
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_LINE_ITEM',
                          payload: { id: item.id, patch: { description: e.target.value } },
                        })
                      }
                      placeholder="Service or deliverable description"
                      className={`w-full px-3.5 py-2.5 rounded-xl text-sm border bg-[var(--lx-elevated)] text-[var(--lx-text)] placeholder:text-[var(--lx-muted)]/60 focus:outline-none transition-colors ${
                        rowError
                          ? 'border-red-500'
                          : 'border-[var(--lx-border)] hover:border-[var(--lx-border-strong)] focus:border-[var(--lx-metal)]'
                      }`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'REMOVE_LINE_ITEM', payload: item.id })}
                    aria-label={`Remove line item ${idx + 1}`}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-[var(--lx-muted)] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 items-end">
                  <label className="block">
                    <span className="block text-xs text-[var(--lx-muted)] mb-1">Qty</span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={Number.isNaN(item.quantity) ? '' : item.quantity}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_LINE_ITEM',
                          payload: {
                            id: item.id,
                            patch: { quantity: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-code tabular-nums border border-[var(--lx-border)] bg-[var(--lx-elevated)] text-[var(--lx-text)] focus:outline-none focus:border-[var(--lx-metal)]"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-[var(--lx-muted)] mb-1">Rate</span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={Number.isNaN(item.price) ? '' : item.price}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_LINE_ITEM',
                          payload: {
                            id: item.id,
                            patch: { price: parseFloat(e.target.value) || 0 },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-code tabular-nums border border-[var(--lx-border)] bg-[var(--lx-elevated)] text-[var(--lx-text)] focus:outline-none focus:border-[var(--lx-metal)]"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-[var(--lx-muted)] mb-1">Tax %</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step="any"
                      value={Number.isNaN(item.taxRate) ? '' : item.taxRate}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_LINE_ITEM',
                          payload: {
                            id: item.id,
                            patch: {
                              taxRate: Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)),
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg text-sm font-mono-code tabular-nums border border-[var(--lx-border)] bg-[var(--lx-elevated)] text-[var(--lx-text)] focus:outline-none focus:border-[var(--lx-metal)]"
                    />
                  </label>

                  <div className="col-span-3 sm:col-span-1 flex sm:flex-col items-center sm:items-end justify-between pb-2">
                    <span className="text-xs text-[var(--lx-muted)] sm:hidden">Line total</span>
                    <span className="text-sm font-mono-code font-medium tabular-nums text-[var(--lx-text)]">
                      {formatCurrency(rowSubtotal, invoice.currency)}
                    </span>
                  </div>
                </div>

                {rowError && (
                  <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                    {rowError}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

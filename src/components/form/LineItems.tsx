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
          <p className="text-sm font-medium text-zinc-900 dark:text-[#f4f3ee]">Line items</p>
          <p className="text-xs text-zinc-500 dark:text-[#f4f3ee]/50 mt-0.5 tabular-nums">
            {invoice.items.length} {invoice.items.length === 1 ? 'item' : 'items'} · Subtotal{' '}
            {formatCurrency(totals.subtotal, invoice.currency)}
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
        <div className="py-10 text-center border border-dashed border-zinc-300 dark:border-white/15 rounded-xl">
          <p className="text-sm text-zinc-500 dark:text-[#f4f3ee]/55 mb-3">
            No line items added yet.
          </p>
          <Button size="sm" variant="primary" onClick={() => dispatch({ type: 'ADD_LINE_ITEM' })}>
            <Plus className="w-3.5 h-3.5" />
            Add first item
          </Button>
        </div>
      ) : (
        <div className="divide-y divide-zinc-200 dark:divide-white/10 border-t border-b border-zinc-200 dark:border-white/10">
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
                      className={`w-full px-3 py-2 rounded-xl text-sm border bg-white text-zinc-900 placeholder:text-zinc-400 dark:bg-[#111113] dark:text-[#f4f3ee] dark:placeholder:text-[#f4f3ee]/32 focus:outline-none ${
                        rowError
                          ? 'border-red-500'
                          : 'border-zinc-200 focus:border-zinc-900 dark:border-white/12 dark:focus:border-[#e04f2d]'
                      }`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'REMOVE_LINE_ITEM', payload: item.id })}
                    aria-label={`Remove line item ${idx + 1}`}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:text-[#f4f3ee]/40 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 items-end">
                  <label className="block">
                    <span className="block text-xs text-zinc-500 dark:text-[#f4f3ee]/50 mb-1">
                      Qty
                    </span>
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
                      className="w-full px-3 py-1.5 rounded-lg text-sm font-mono-code tabular-nums border border-zinc-200 bg-white text-zinc-900 dark:border-white/12 dark:bg-[#111113] dark:text-[#f4f3ee] focus:outline-none focus:border-zinc-900 dark:focus:border-[#e04f2d]"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-zinc-500 dark:text-[#f4f3ee]/50 mb-1">
                      Rate
                    </span>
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
                      className="w-full px-3 py-1.5 rounded-lg text-sm font-mono-code tabular-nums border border-zinc-200 bg-white text-zinc-900 dark:border-white/12 dark:bg-[#111113] dark:text-[#f4f3ee] focus:outline-none focus:border-zinc-900 dark:focus:border-[#e04f2d]"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs text-zinc-500 dark:text-[#f4f3ee]/50 mb-1">
                      Tax %
                    </span>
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
                      className="w-full px-3 py-1.5 rounded-lg text-sm font-mono-code tabular-nums border border-zinc-200 bg-white text-zinc-900 dark:border-white/12 dark:bg-[#111113] dark:text-[#f4f3ee] focus:outline-none focus:border-zinc-900 dark:focus:border-[#e04f2d]"
                    />
                  </label>

                  <div className="col-span-3 sm:col-span-1 flex sm:flex-col items-center sm:items-end justify-between pb-1.5">
                    <span className="text-xs text-zinc-500 dark:text-[#f4f3ee]/45 sm:hidden">
                      Line total
                    </span>
                    <span className="text-sm font-mono-code font-medium tabular-nums text-zinc-900 dark:text-[#f4f3ee]">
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

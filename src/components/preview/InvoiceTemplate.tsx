import type { Invoice, InvoiceTotals } from '../../types/invoice';
import { formatCurrency } from '../../utils/currency';

export function InvoiceTemplate({
  invoice,
  totals,
  compact = false,
}: {
  invoice: Invoice;
  totals: InvoiceTotals;
  compact?: boolean;
}) {
  const style = invoice.templateStyle;
  const isEditorial = style === 'editorial';
  const isLedger = style === 'ledger';
  const isMonograph = style === 'monograph';
  const isStudio = style === 'studio';

  const accentText = isEditorial
    ? 'text-[#e04f2d]'
    : isMonograph
    ? 'text-[#8c5d28]'
    : isLedger
    ? 'text-slate-900'
    : 'text-zinc-900';

  const accentBar = isEditorial
    ? 'bg-[#e04f2d]'
    : isMonograph
    ? 'bg-[#9a6b32]'
    : isLedger
    ? 'bg-slate-900'
    : 'bg-zinc-900';

  const sheetBg = isMonograph ? 'bg-[#faf7f2]' : 'bg-white';
  const sheetBgHex = isMonograph ? '#faf7f2' : '#ffffff';
  const accentHex = isEditorial
    ? '#e04f2d'
    : isMonograph
    ? '#9a6b32'
    : isLedger
    ? '#0f172a'
    : '#18181b';

  return (
    <article
      id={compact ? undefined : 'invoice-print-sheet'}
      data-template={style}
      style={{
        backgroundColor: sheetBgHex,
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
      className={`${sheetBg} text-zinc-900 w-full rounded-xl overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.28)] border border-zinc-200/80 print:shadow-none print:border-0 print:rounded-none`}
    >
      {/* Top accent bar for Editorial / Ledger / Monograph */}
      {!isStudio && style !== 'minimal' && (
        <div
          className={`h-1.5 w-full ${accentBar}`}
          style={{
            backgroundColor: accentHex,
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact',
          }}
          aria-hidden="true"
        />
      )}

      {/* Bold dark header band for Studio style */}
      {isStudio && (
        <div
          className="bg-zinc-950 text-[#f4f3ee] px-7 sm:px-10 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: '#09090b',
            color: '#f4f3ee',
            WebkitPrintColorAdjust: 'exact',
            printColorAdjust: 'exact',
          }}
        >
          <div className="space-y-1">
            {invoice.business.logoUrl && (
              <img
                src={invoice.business.logoUrl}
                alt={`${invoice.business.name || 'Business'} logo`}
                className="h-9 w-auto object-contain mb-2 brightness-110"
              />
            )}
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.025em]">
              {invoice.business.name || 'Your Business Name'}
            </h2>
            <p className="text-xs text-[#f4f3ee]/60">
              {invoice.business.email || 'billing@company.com'}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-2xl sm:text-3xl font-serif-accent italic text-[#f4f3ee]">
              Invoice
            </p>
            <p className="font-mono-code text-xs text-[#f4f3ee]/70 mt-1 tabular-nums">
              {invoice.invoiceNumber || 'DRAFT'}
              {invoice.poNumber ? ` · PO ${invoice.poNumber}` : ''}
            </p>
          </div>
        </div>
      )}

      <div className="p-7 sm:p-10 space-y-8">
        {/* Header block (non-Studio styles) */}
        {!isStudio && (
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            <div className="space-y-2.5 sm:max-w-[60%]">
              {invoice.business.logoUrl && (
                <img
                  src={invoice.business.logoUrl}
                  alt={`${invoice.business.name || 'Business'} logo`}
                  className="h-11 w-auto object-contain mb-3"
                />
              )}
              <h2 className="text-xl sm:text-2xl font-bold tracking-[-0.025em] text-zinc-950 font-display">
                {invoice.business.name || 'Your Business Name'}
              </h2>
              <div className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">
                {invoice.business.address || 'Add your business address in Details'}
              </div>
              <div className="text-xs text-zinc-500 space-y-0.5">
                {invoice.business.email && <p>{invoice.business.email}</p>}
                {invoice.business.phone && (
                  <p className="font-mono-code tabular-nums">{invoice.business.phone}</p>
                )}
                {invoice.business.taxId && (
                  <p>
                    Tax ID:{' '}
                    <span className="font-mono-code tabular-nums">{invoice.business.taxId}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="sm:text-right shrink-0">
              <p
                className={`text-3xl sm:text-4xl font-serif-accent italic font-normal tracking-[-0.015em] leading-none ${accentText}`}
              >
                Invoice
              </p>
              <p className="font-mono-code text-xs text-zinc-800 mt-2 tabular-nums">
                {invoice.invoiceNumber || 'DRAFT'}
              </p>
              {invoice.poNumber && (
                <p className="font-mono-code text-[11px] text-zinc-500 mt-0.5 tabular-nums">
                  PO {invoice.poNumber}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Extra contact strip for Studio style */}
        {isStudio && (
          <div className="flex flex-wrap justify-between gap-4 text-xs text-zinc-500 pb-4 border-b border-zinc-200">
            <span className="whitespace-pre-line">{invoice.business.address}</span>
            <div className="sm:text-right space-y-0.5">
              {invoice.business.phone && (
                <p className="font-mono-code tabular-nums">{invoice.business.phone}</p>
              )}
              {invoice.business.taxId && (
                <p>
                  Tax ID:{' '}
                  <span className="font-mono-code tabular-nums">{invoice.business.taxId}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Bill to & Metadata */}
        <div className="grid sm:grid-cols-2 gap-6 py-6 border-t border-b border-zinc-200">
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-zinc-500 tracking-wide">Bill to</p>
            <p className="text-sm font-semibold text-zinc-950">
              {invoice.client.name || 'Client Name'}
            </p>
            {invoice.client.address && (
              <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">
                {invoice.client.address}
              </p>
            )}
            {invoice.client.email && (
              <p className="text-xs text-zinc-500">{invoice.client.email}</p>
            )}
            {invoice.client.taxId && (
              <p className="text-xs text-zinc-500">
                Tax ID: <span className="font-mono-code tabular-nums">{invoice.client.taxId}</span>
              </p>
            )}
          </div>

          <dl className="space-y-2 text-xs sm:justify-self-end sm:min-w-[210px]">
            <div className="flex justify-between gap-6">
              <dt className="text-zinc-500">Issue date</dt>
              <dd className="font-mono-code text-zinc-900 tabular-nums">
                {invoice.issueDate || '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-zinc-500">Due date</dt>
              <dd className="font-mono-code text-zinc-900 tabular-nums">
                {invoice.dueDate || '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-zinc-500">Terms</dt>
              <dd className="text-zinc-900 font-medium">{invoice.paymentTerms}</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-zinc-500">Currency</dt>
              <dd className="font-mono-code text-zinc-900">{invoice.currency}</dd>
            </div>
          </dl>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr
                className={`border-b ${
                  isLedger
                    ? 'bg-slate-50 border-slate-300'
                    : isMonograph
                    ? 'border-[#d6ccb8]'
                    : 'border-zinc-200'
                } text-[11px] font-medium text-zinc-500`}
              >
                <th className="py-2.5 pr-4">Description</th>
                <th className="py-2.5 px-2 text-right whitespace-nowrap">Qty</th>
                <th className="py-2.5 px-2 text-right whitespace-nowrap">Rate</th>
                <th className="py-2.5 px-2 text-right whitespace-nowrap">Tax</th>
                <th className="py-2.5 pl-2 text-right whitespace-nowrap">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/70 text-xs">
              {invoice.items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-400">
                    Add line items to populate this invoice.
                  </td>
                </tr>
              ) : (
                invoice.items.map((item) => {
                  const row = totals.lineTotals[item.id] ?? { base: 0, tax: 0, total: 0 };
                  return (
                    <tr key={item.id} className="break-inside-avoid">
                      <td className="py-3.5 pr-4 text-zinc-900 font-medium align-top">
                        {item.description || 'Untitled line item'}
                      </td>
                      <td className="py-3.5 px-2 text-right font-mono-code tabular-nums text-zinc-600 align-top">
                        {item.quantity}
                      </td>
                      <td className="py-3.5 px-2 text-right font-mono-code tabular-nums text-zinc-600 align-top whitespace-nowrap">
                        {formatCurrency(item.price, invoice.currency)}
                      </td>
                      <td className="py-3.5 px-2 text-right font-mono-code tabular-nums text-zinc-500 align-top">
                        {item.taxRate || 0}%
                      </td>
                      <td className="py-3.5 pl-2 text-right font-mono-code tabular-nums text-zinc-950 font-medium align-top whitespace-nowrap">
                        {formatCurrency(row.base, invoice.currency)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Totals Breakdown */}
        <div className="flex justify-end pt-2">
          <div className="w-full sm:w-64 space-y-2 text-xs">
            <div className="flex justify-between gap-4 text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono-code tabular-nums text-zinc-900">
                {formatCurrency(totals.subtotal, invoice.currency)}
              </span>
            </div>

            {totals.discountAmount > 0 && (
              <div className="flex justify-between gap-4 text-zinc-600">
                <span>Discount ({invoice.discountRate}%)</span>
                <span className="font-mono-code tabular-nums text-zinc-900">
                  −{formatCurrency(totals.discountAmount, invoice.currency)}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-4 text-zinc-600">
              <span>Tax</span>
              <span className="font-mono-code tabular-nums text-zinc-900">
                {formatCurrency(totals.taxAmount, invoice.currency)}
              </span>
            </div>

            {totals.shipping > 0 && (
              <div className="flex justify-between gap-4 text-zinc-600">
                <span>Shipping</span>
                <span className="font-mono-code tabular-nums text-zinc-900">
                  {formatCurrency(totals.shipping, invoice.currency)}
                </span>
              </div>
            )}

            <div className="flex justify-between items-baseline gap-4 pt-3 mt-2 border-t border-zinc-900">
              <span className="text-sm font-semibold text-zinc-950">Total due</span>
              <span
                className={`text-lg font-mono-code font-semibold tabular-nums ${
                  isEditorial
                    ? 'text-[#e04f2d]'
                    : isMonograph
                    ? 'text-[#8c5d28]'
                    : 'text-zinc-950'
                }`}
              >
                {formatCurrency(totals.grandTotal, invoice.currency)}
              </span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {invoice.notes.trim() && (
          <div className="pt-6 border-t border-zinc-200 break-inside-avoid">
            <p className="text-[11px] font-medium text-zinc-500 mb-1.5">
              Notes &amp; payment instructions
            </p>
            <p className="text-xs text-zinc-600 leading-relaxed whitespace-pre-line">
              {invoice.notes}
            </p>
          </div>
        )}

        {/* Quiet Footer */}
        <div className="pt-4 border-t border-zinc-200/70 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-400">
          <span>
            {invoice.business.name || 'Invoice'} ·{' '}
            <span className="font-mono-code tabular-nums">
              {invoice.invoiceNumber || 'DRAFT'}
            </span>
          </span>
          <span>
            Due{' '}
            <span className="font-mono-code tabular-nums">
              {invoice.dueDate || 'upon receipt'}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}

import { Download, Printer } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { ParallaxFrame } from '../MotionPrimitives';
import { InvoiceTemplate } from './InvoiceTemplate';

export function PreviewPane({
  tiltEnabled,
  onPrint,
  onDownloadPdf,
}: {
  tiltEnabled: boolean;
  onPrint: () => void;
  onDownloadPdf: () => void;
}) {
  const { invoice, totals } = useInvoice();

  return (
    <div className="space-y-3.5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2 text-xs text-[var(--lx-muted)]">
          <span>Live document</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize text-[var(--lx-text)]">{invoice.templateStyle}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-code tabular-nums">A4 Portrait</span>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[var(--lx-border)] bg-[var(--lx-surface)] text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </button>
          <button
            type="button"
            onClick={onDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--lx-metal)] text-[#08090B] hover:brightness-110 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            PDF
          </button>
        </div>
      </div>

      {/* Studio framing mat — excluded cleanly on print */}
      <div className="p-2.5 sm:p-4 rounded-2xl border border-[var(--lx-border)] bg-[var(--lx-stage-bg)]/85 print:p-0 print:border-0 print:bg-transparent print:rounded-none">
        {tiltEnabled ? (
          <ParallaxFrame
            intensity={8}
            className="print:!transform-none drop-shadow-[0_32px_60px_rgba(0,0,0,0.34)] print:drop-shadow-none"
          >
            <InvoiceTemplate invoice={invoice} totals={totals} />
          </ParallaxFrame>
        ) : (
          <InvoiceTemplate invoice={invoice} totals={totals} />
        )}
      </div>
    </div>
  );
}

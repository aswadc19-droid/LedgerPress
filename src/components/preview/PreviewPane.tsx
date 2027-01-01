import { useInvoice } from '../../context/InvoiceContext';
import { ParallaxFrame } from '../MotionPrimitives';
import { InvoiceTemplate } from './InvoiceTemplate';

export function PreviewPane({ tiltEnabled }: { tiltEnabled: boolean }) {
  const { invoice, totals } = useInvoice();

  return (
    <div className="space-y-3">
      <div className="no-print flex items-center justify-between text-xs text-zinc-500 dark:text-[#f4f3ee]/55 px-1">
        <span>
          Live 3D Preview · {invoice.templateStyle} layout
        </span>
        <span className="font-mono-code tabular-nums">A4 Portrait</span>
      </div>

      {tiltEnabled ? (
        <ParallaxFrame
          intensity={10}
          className="print:!transform-none drop-shadow-[0_32px_60px_rgba(0,0,0,0.34)] print:drop-shadow-none"
        >
          <InvoiceTemplate invoice={invoice} totals={totals} />
        </ParallaxFrame>
      ) : (
        <InvoiceTemplate invoice={invoice} totals={totals} />
      )}
    </div>
  );
}

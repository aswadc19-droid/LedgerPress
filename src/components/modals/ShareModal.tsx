import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { encodeInvoiceToHash } from '../../utils/storage';
import { Button } from '../ui/Button';

export function ShareModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { invoice, notify } = useInvoice();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const shareUrl = useMemo(() => {
    if (typeof window === 'undefined' || !open) return '';
    const hash = encodeInvoiceToHash(invoice);
    const base = window.location.href.split('#')[0];
    return `${base}${hash}`;
  }, [invoice, open]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      notify('Shareable invoice link copied.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Could not copy link automatically.', 'error');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Share invoice link"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--lx-border)] bg-[var(--lx-surface)] p-6 md:p-8 shadow-[var(--lx-shadow-card)] space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[var(--lx-muted)] mb-1">URL Hash Encoding</p>
            <h2 className="text-3xl font-serif-accent font-normal text-[var(--lx-text)]">
              Share <span className="italic text-[var(--lx-metal)]">invoice</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="w-9 h-9 rounded-full border border-[var(--lx-border)] bg-[var(--lx-elevated)] flex items-center justify-center text-[var(--lx-muted)] hover:text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[var(--lx-muted)] leading-relaxed">
          All invoice fields are encoded directly into the link fragment below. Opening this
          URL loads the exact draft right in the browser with no backend storage.
        </p>

        <div className="rounded-xl border border-[var(--lx-border)] bg-[var(--lx-elevated)] p-3.5">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Shareable invoice link"
            onFocus={(e) => e.target.select()}
            className="w-full bg-transparent text-xs font-mono-code text-[var(--lx-text)] focus:outline-none truncate"
          />
        </div>

        {invoice.business.logoUrl && invoice.business.logoUrl.length > 4000 && (
          <p className="text-xs text-[var(--lx-muted)]">
            Note: Large uploaded logos are omitted from URL links to keep them compact.
          </p>
        )}

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied link
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy link
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

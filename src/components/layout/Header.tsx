import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { MagneticControl, TextRollButton } from '../MotionPrimitives';

export function Header({
  onJumpTemplates,
  onJumpEditor,
  onOpenHistory,
  onOpenShare,
  onPrint,
  onDownloadPdf,
}: {
  onJumpTemplates: () => void;
  onJumpEditor: () => void;
  onOpenHistory: () => void;
  onOpenShare: () => void;
  onPrint: () => void;
  onDownloadPdf: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className="no-print sticky top-0 z-30 border-b border-[var(--lx-border)]/70 backdrop-blur-xl"
      style={{ backgroundColor: 'var(--lx-header-bg)' }}
    >
      <div className="max-w-[1440px] mx-auto px-5 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Ledgerlux wordmark */}
        <a
          href="#top"
          className="text-xl tracking-[-0.02em] text-[var(--lx-text)] whitespace-nowrap shrink-0 font-display font-semibold"
        >
          Ledger<span className="font-serif-accent italic font-normal text-[1.24em] text-[var(--lx-metal)]">lux</span>
        </a>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Invoice navigation"
          className="hidden md:flex items-center gap-7 text-sm text-[var(--lx-muted)]"
        >
          <button
            type="button"
            onClick={onJumpTemplates}
            className="hover:text-[var(--lx-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={onJumpEditor}
            className="hover:text-[var(--lx-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Editor
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            className="hover:text-[var(--lx-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            History
          </button>
          <button
            type="button"
            onClick={onOpenShare}
            className="hover:text-[var(--lx-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Share
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="hover:text-[var(--lx-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Print
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:inline-flex">
            <MagneticControl strength={0.14}>
              <TextRollButton
                label="Download PDF"
                variant="primary"
                onClick={onDownloadPdf}
              />
            </MagneticControl>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden w-10 h-10 rounded-full border border-[var(--lx-border)] bg-[var(--lx-surface)] flex items-center justify-center text-[var(--lx-text)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--lx-border)] bg-[var(--lx-surface)] px-5 py-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJumpTemplates();
            }}
            className="text-left text-sm py-1.5 text-[var(--lx-text)] cursor-pointer"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJumpEditor();
            }}
            className="text-left text-sm py-1.5 text-[var(--lx-text)] cursor-pointer"
          >
            Editor
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenHistory();
            }}
            className="text-left text-sm py-1.5 text-[var(--lx-text)] cursor-pointer"
          >
            History
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenShare();
            }}
            className="text-left text-sm py-1.5 text-[var(--lx-text)] cursor-pointer"
          >
            Share Link
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onPrint();
            }}
            className="text-left text-sm py-1.5 text-[var(--lx-text)] cursor-pointer"
          >
            Print Invoice
          </button>
        </div>
      )}
    </header>
  );
}

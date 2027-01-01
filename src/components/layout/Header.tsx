import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { MagneticControl, TextRollButton } from '../MotionPrimitives';

export function Header({
  onJumpTemplates,
  onOpenHistory,
  onOpenShare,
  onPrint,
  onDownloadPdf,
}: {
  onJumpTemplates: () => void;
  onOpenHistory: () => void;
  onOpenShare: () => void;
  onPrint: () => void;
  onDownloadPdf: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-30 border-b border-zinc-200 dark:border-white/10 bg-[#f7f5f0]/82 dark:bg-[#050505]/76 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-5 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="text-lg font-semibold tracking-[-0.03em] text-zinc-950 dark:text-[#f4f3ee] whitespace-nowrap shrink-0"
        >
          LedgerPress
        </a>

        {/* Zone 2: 4 clean single-line text links */}
        <nav
          aria-label="Invoice navigation"
          className="hidden md:flex items-center gap-7 text-sm text-zinc-600 dark:text-[#f4f3ee]/68"
        >
          <button
            type="button"
            onClick={onJumpTemplates}
            className="hover:text-zinc-950 dark:hover:text-[#f4f3ee] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={onOpenHistory}
            className="hover:text-zinc-950 dark:hover:text-[#f4f3ee] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            History
          </button>
          <button
            type="button"
            onClick={onOpenShare}
            className="hover:text-zinc-950 dark:hover:text-[#f4f3ee] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Share
          </button>
          <button
            type="button"
            onClick={onPrint}
            className="hover:text-zinc-950 dark:hover:text-[#f4f3ee] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Print
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA */}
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
            className="md:hidden w-10 h-10 rounded-full border border-zinc-300 dark:border-white/15 flex items-center justify-center text-zinc-900 dark:text-[#f4f3ee] cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-200 dark:border-white/10 bg-[#f7f5f0] dark:bg-[#09090b] px-5 py-4 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJumpTemplates();
            }}
            className="text-left text-sm py-1.5 text-zinc-800 dark:text-[#f4f3ee]/85 cursor-pointer"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenHistory();
            }}
            className="text-left text-sm py-1.5 text-zinc-800 dark:text-[#f4f3ee]/85 cursor-pointer"
          >
            History
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenShare();
            }}
            className="text-left text-sm py-1.5 text-zinc-800 dark:text-[#f4f3ee]/85 cursor-pointer"
          >
            Share Link
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onPrint();
            }}
            className="text-left text-sm py-1.5 text-zinc-800 dark:text-[#f4f3ee]/85 cursor-pointer"
          >
            Print Invoice
          </button>
        </div>
      )}
    </header>
  );
}

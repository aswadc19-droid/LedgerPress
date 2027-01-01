export function Footer({
  onJumpTemplates,
  onJumpEditor,
  onOpenHistory,
  onOpenShare,
  onPrint,
}: {
  onJumpTemplates: () => void;
  onJumpEditor: () => void;
  onOpenHistory: () => void;
  onOpenShare: () => void;
  onPrint: () => void;
}) {
  return (
    <footer className="no-print relative z-10 border-t border-[var(--lx-border)]/70 bg-[var(--lx-surface)]/45 px-5 lg:px-10 py-10 mt-16">
      <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-2xl font-display font-semibold tracking-[-0.02em] text-[var(--lx-text)]">
              Ledger
              <span className="font-serif-accent italic font-normal text-[1.2em] text-[var(--lx-metal)]">
                lux
              </span>
            </p>
            <p className="text-xs text-[var(--lx-muted)] mt-1.5 max-w-sm leading-relaxed">
              Editorial invoice design studio built for privacy. All drafts, templates, and PDF exports remain entirely inside your browser.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-[var(--lx-muted)]">
            <button type="button" onClick={onJumpTemplates} className="hover:text-[var(--lx-text)] transition-colors cursor-pointer">
              Templates
            </button>
            <button type="button" onClick={onJumpEditor} className="hover:text-[var(--lx-text)] transition-colors cursor-pointer">
              Editor
            </button>
            <button type="button" onClick={onOpenHistory} className="hover:text-[var(--lx-text)] transition-colors cursor-pointer">
              History
            </button>
            <button type="button" onClick={onOpenShare} className="hover:text-[var(--lx-text)] transition-colors cursor-pointer">
              Share
            </button>
            <button type="button" onClick={onPrint} className="hover:text-[var(--lx-text)] transition-colors cursor-pointer">
              Print
            </button>
          </nav>
        </div>

        <div className="pt-5 border-t border-[var(--lx-border)]/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--lx-muted)]">
          <p>Ledgerlux · Local browser persistence · Zero server uploads</p>
          <p className="font-mono-code">Ctrl/Cmd + P for native vector printing</p>
        </div>
      </div>
    </footer>
  );
}

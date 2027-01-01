export function Footer() {
  return (
    <footer className="no-print border-t border-zinc-200 dark:border-white/10 px-5 lg:px-10 py-8 mt-12">
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500 dark:text-[#f4f3ee]/48">
        <p>LedgerPress · Client-side invoicing stored locally in your browser.</p>
        <p>Press Ctrl/Cmd + P for native vector printing · Zero server uploads</p>
      </div>
    </footer>
  );
}

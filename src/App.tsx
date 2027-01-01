/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Copy, Download, Eye, Moon, PenLine, Sun } from 'lucide-react';
import { InvoiceProvider, useInvoice } from './context/InvoiceContext';
import type { InvoiceTemplateStyle } from './types/invoice';
import type { InvoiceTemplatePreset } from './data/invoiceTemplates';
import { formatInvoiceAsSummary } from './utils/currency';
import { exportInvoicePdf } from './utils/pdf';
import { BlurHeadline } from './components/MotionPrimitives';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { FormContainer } from './components/form/FormContainer';
import { PreviewPane } from './components/preview/PreviewPane';
import { HistoryModal } from './components/modals/HistoryModal';
import { ShareModal } from './components/modals/ShareModal';
import { StudioScene3D } from './components/three/StudioScene3D';
import { TemplateShelf3D } from './components/templates/TemplateShelf3D';

const TEMPLATE_STYLES: Array<{ id: InvoiceTemplateStyle; label: string }> = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'ledger', label: 'Ledger' },
  { id: 'monograph', label: 'Monograph' },
  { id: 'studio', label: 'Studio' },
];

function InvoiceStudio() {
  const {
    invoice,
    totals,
    validation,
    setShowValidation,
    theme,
    toggleTheme,
    dispatch,
    saveToHistory,
    notify,
    toast,
  } = useInvoice();

  const [mobileView, setMobileView] = useState<'edit' | 'preview'>('edit');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(true);
  const [scene3dEnabled, setScene3dEnabled] = useState(true);
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>('design-studio');

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectTemplate = (preset: InvoiceTemplatePreset) => {
    const loaded = preset.build();
    dispatch({ type: 'LOAD_INVOICE', payload: loaded });
    setActiveTemplateId(preset.id);
    setShowValidation(false);
    setMobileView('edit');
    notify(`Loaded "${preset.name}" template — edit fields and download PDF.`);
    window.setTimeout(() => scrollTo('editor'), 120);
  };

  const handleDownloadPdf = () => {
    setShowValidation(true);
    if (!validation.valid) {
      notify(validation.messages[0] ?? 'Complete required invoice fields first.', 'error');
      setMobileView('edit');
      return;
    }
    try {
      exportInvoicePdf(invoice, totals);
      saveToHistory();
      notify(`Downloaded ${invoice.invoiceNumber || 'invoice'}.pdf`);
    } catch {
      notify('Unable to generate PDF. Try using Print instead.', 'error');
    }
  };

  const handleCopySummary = async () => {
    setShowValidation(true);
    if (!validation.valid) {
      notify(validation.messages[0] ?? 'Complete required invoice fields first.', 'error');
      return;
    }
    try {
      const summary = formatInvoiceAsSummary(invoice, totals);
      await navigator.clipboard.writeText(summary);
      notify('Copied invoice summary to clipboard.');
    } catch {
      notify('Could not access clipboard.', 'error');
    }
  };

  const handlePrint = () => {
    setMobileView('preview');
    window.setTimeout(() => window.print(), 120);
  };

  return (
    <div
      id="top"
      className="min-h-screen relative bg-[#f7f5f0] dark:bg-[#050505] text-zinc-950 dark:text-[#f4f3ee] transition-colors duration-200 flex flex-col overflow-x-clip"
    >
      {/* Ambient real-time Three.js 3D WebGL stage */}
      {scene3dEnabled && <StudioScene3D theme={theme} />}

      {/* Ambient bottom violet color light */}
      <div
        aria-hidden="true"
        className="no-print fixed inset-x-0 bottom-0 h-[42vh] pointer-events-none z-0"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse 78% 65% at 50% 108%, rgba(139, 92, 246, 0.42) 0%, rgba(109, 40, 217, 0.18) 42%, transparent 78%)'
              : 'radial-gradient(ellipse 78% 65% at 50% 108%, rgba(139, 92, 246, 0.22) 0%, rgba(167, 139, 250, 0.08) 45%, transparent 78%)',
        }}
      />

      {/* Subtle film grain overlay (dark mode only) */}
      <div className="film-grain" aria-hidden="true" />

      <Header
        onJumpTemplates={() => scrollTo('templates')}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadPdf}
      />

      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 lg:px-10 pt-8 pb-24 lg:pb-14">
        {/* Compact MotionSites-styled studio hero band */}
        <section className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-200/80 dark:border-white/10">
          <div className="max-w-2xl">
            <p
              className="text-xs text-zinc-500 dark:text-[#f4f3ee]/58 mb-2.5 animate-blur-rise"
              style={{ animationDelay: '30ms' }}
            >
              3D Client-Side Invoice Studio · Auto-saved locally
            </p>
            <BlurHeadline
              className="text-[clamp(2rem,3.8vw,3.3rem)] font-semibold tracking-[-0.035em] leading-[1.01]"
              segments={[
                { text: 'Select a template,' },
                { text: 'shape it in 3D.', italic: true, muted: true },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setScene3dEnabled((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                scene3dEnabled
                  ? 'border-zinc-900 text-zinc-950 bg-white/90 dark:border-white/25 dark:text-[#f4f3ee] dark:bg-white/[0.08]'
                  : 'border-zinc-200 text-zinc-600 dark:border-white/10 dark:text-[#f4f3ee]/55'
              }`}
            >
              3D Stage {scene3dEnabled ? 'On' : 'Off'}
            </button>

            <button
              type="button"
              onClick={() => setTiltEnabled((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tiltEnabled
                  ? 'border-zinc-900 text-zinc-950 bg-white/90 dark:border-white/25 dark:text-[#f4f3ee] dark:bg-white/[0.08]'
                  : 'border-zinc-200 text-zinc-600 dark:border-white/10 dark:text-[#f4f3ee]/55'
              }`}
            >
              Card Tilt {tiltEnabled ? 'On' : 'Off'}
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-zinc-200 dark:border-white/12 bg-white/75 dark:bg-white/[0.04] text-zinc-700 dark:text-[#f4f3ee]/80 hover:bg-zinc-100 dark:hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy Text
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="w-9 h-9 rounded-full border border-zinc-200 dark:border-white/12 bg-white/80 dark:bg-white/[0.05] flex items-center justify-center text-zinc-700 dark:text-[#f4f3ee]/80 hover:bg-zinc-100 dark:hover:bg-white/[0.1] transition-colors cursor-pointer shrink-0"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </section>

        {/* Curved 3D Draggable Template Shelf (inspired by cloned vhs-archive skill) */}
        <TemplateShelf3D
          activeTemplateId={activeTemplateId}
          onSelectTemplate={handleSelectTemplate}
        />

        {/* Workspace Style Switcher directly above the Editor / Live Preview */}
        <section id="editor" className="pt-10 mt-6 border-t border-zinc-200/80 dark:border-white/10">
          <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-medium tracking-[-0.02em] text-zinc-950 dark:text-[#f4f3ee]">
                Customize &amp; Export
              </h2>
              <p className="text-xs text-zinc-500 dark:text-[#f4f3ee]/55 mt-0.5">
                Edit any field below or switch visual style without losing your data.
              </p>
            </div>

            <div
              role="group"
              aria-label="Invoice visual layout style"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-zinc-200/75 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/10 overflow-x-auto max-w-full"
            >
              {TEMPLATE_STYLES.map((opt) => {
                const active = invoice.templateStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'UPDATE_META', payload: { templateStyle: opt.id } })
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-zinc-950 text-white dark:bg-[#f4f3ee] dark:text-[#050505]'
                        : 'text-zinc-600 hover:text-zinc-950 dark:text-[#f4f3ee]/62 dark:hover:text-[#f4f3ee]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split-pane workspace: Form left, Live 3D Paper Preview right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div
              className={`no-print lg:col-span-6 ${
                mobileView === 'preview' ? 'hidden lg:block' : 'block'
              }`}
            >
              <FormContainer />
            </div>

            <div
              className={`lg:col-span-6 lg:sticky lg:top-24 print:!block print:!static print:!col-span-12 ${
                mobileView === 'edit' ? 'hidden lg:block' : 'block'
              }`}
            >
              <PreviewPane tiltEnabled={tiltEnabled} />
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Mobile sticky bottom bar */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-zinc-200 dark:border-white/12 bg-[#f7f5f0]/92 dark:bg-[#080809]/92 backdrop-blur-xl px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-zinc-200/80 dark:bg-white/[0.07]">
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              mobileView === 'edit'
                ? 'bg-zinc-950 text-white dark:bg-[#f4f3ee] dark:text-[#050505]'
                : 'text-zinc-600 dark:text-[#f4f3ee]/65'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileView('preview')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              mobileView === 'preview'
                ? 'bg-zinc-950 text-white dark:bg-[#f4f3ee] dark:text-[#050505]'
                : 'text-zinc-600 dark:text-[#f4f3ee]/65'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-zinc-950 text-white dark:bg-[#f4f3ee] dark:text-[#050505] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          PDF
        </button>
      </div>

      {/* Modals */}
      <HistoryModal open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} />

      {/* Subtle status toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-20 lg:bottom-6 right-5 z-50 px-4 py-2.5 rounded-full text-xs font-medium border shadow-xl transition-all ${
            toast.tone === 'error'
              ? 'bg-red-600 text-white border-red-500'
              : 'bg-zinc-950 text-[#f4f3ee] border-white/15 dark:bg-[#141416]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <InvoiceProvider>
      <InvoiceStudio />
    </InvoiceProvider>
  );
}

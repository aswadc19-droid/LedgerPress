/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useState } from 'react';
import { Copy, Download, Eye, Moon, PenLine, Sun } from 'lucide-react';
import { InvoiceProvider, useInvoice } from './context/InvoiceContext';
import type { InvoiceTemplateStyle } from './types/invoice';
import type { InvoiceTemplatePreset } from './data/invoiceTemplates';
import { formatInvoiceAsSummary } from './utils/currency';
import { exportInvoicePdf, getInvoicePdfFilename } from './utils/pdf';
import { BlurHeadline, MagneticControl, TextRollButton } from './components/MotionPrimitives';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { FormContainer } from './components/form/FormContainer';
import { PreviewPane } from './components/preview/PreviewPane';
import { HistoryModal } from './components/modals/HistoryModal';
import { ShareModal } from './components/modals/ShareModal';
import { TemplateShelf3D } from './components/templates/TemplateShelf3D';

const StudioScene3D = React.lazy(() => import('./components/three/StudioScene3D'));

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
      const filename = exportInvoicePdf(invoice, totals);
      saveToHistory();
      notify(`Downloaded ${filename}`);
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
    const previousTitle = document.title;
    const printName = getInvoicePdfFilename(invoice).replace(/\.pdf$/i, '');
    document.title = printName;

    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.print();
      });
    });
  };

  return (
    <div
      id="top"
      className="min-h-screen relative bg-[var(--lx-bg)] text-[var(--lx-text)] transition-colors duration-300 flex flex-col overflow-x-clip"
    >
      {/* Lazy-loaded Three.js Obsidian Aurora / Ivory Atelier stage */}
      {scene3dEnabled && (
        <Suspense fallback={null}>
          <StudioScene3D theme={theme} />
        </Suspense>
      )}

      {/* Ambient Aurora & Champagne light washes */}
      <div
        aria-hidden="true"
        className="no-print fixed inset-x-0 bottom-0 h-[44vh] pointer-events-none z-0 transition-opacity duration-500"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse 68% 60% at 32% 108%, rgba(149, 117, 205, 0.30) 0%, transparent 70%), radial-gradient(ellipse 56% 52% at 72% 108%, rgba(199, 168, 120, 0.16) 0%, transparent 70%)'
              : 'radial-gradient(ellipse 68% 60% at 32% 108%, rgba(136, 116, 168, 0.16) 0%, transparent 70%), radial-gradient(ellipse 56% 52% at 72% 108%, rgba(164, 123, 79, 0.10) 0%, transparent 70%)',
        }}
      />

      {/* Subtle film grain (Obsidian Aurora only) */}
      <div className="film-grain" aria-hidden="true" />

      <Header
        onJumpTemplates={() => scrollTo('templates')}
        onJumpEditor={() => scrollTo('editor')}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onPrint={handlePrint}
        onDownloadPdf={handleDownloadPdf}
      />

      <main className="relative z-10 flex-1 max-w-[1440px] w-full mx-auto px-5 lg:px-10 pt-10 lg:pt-14 pb-24 lg:pb-12">
        {/* Editorial Hero Section */}
        <section className="no-print flex flex-col gap-8 pb-10 border-b border-[var(--lx-border)]/70">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="max-w-3xl">
              <p
                className="text-xs tracking-wide text-[var(--lx-muted)] mb-4 animate-blur-rise"
                style={{ animationDelay: '30ms' }}
              >
                {theme === 'dark' ? 'Obsidian Aurora' : 'Ivory Atelier'} · Client-side luxury invoicing
              </p>

              <BlurHeadline
                className="font-serif-accent font-normal text-[clamp(2.9rem,6vw,5.4rem)] leading-[0.96] tracking-[-0.02em]"
                segments={[
                  { text: 'Create invoices.' },
                  { text: 'Leave an impression.', italic: true, accent: true },
                ]}
              />

              <p
                className="text-sm sm:text-base text-[var(--lx-muted)] leading-relaxed max-w-xl mt-5 animate-blur-rise"
                style={{ animationDelay: '220ms' }}
              >
                Curate every document with editorial typography, inspect templates in a
                reflective 3D gallery, and export vector PDFs directly from your browser.
              </p>
            </div>

            {/* Hero Calls to Action */}
            <div
              className="flex flex-wrap items-center gap-3 shrink-0 animate-blur-rise"
              style={{ animationDelay: '300ms' }}
            >
              <MagneticControl strength={0.14}>
                <TextRollButton
                  label="Start editing"
                  variant="primary"
                  onClick={() => scrollTo('editor')}
                />
              </MagneticControl>
              <TextRollButton
                label="Explore templates"
                variant="glass"
                onClick={() => scrollTo('templates')}
              />
            </div>
          </div>

          {/* Quiet Utility Controls Row (preserves all existing controls & theme switch) */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-[var(--lx-border)]/45">
            <p className="text-xs text-[var(--lx-muted)]">
              Private local storage · 6 curated templates · 5 document layouts · Vector PDF &amp; native print
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setScene3dEnabled((v) => !v)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scene3dEnabled
                    ? 'border-[var(--lx-metal)]/60 text-[var(--lx-text)] bg-[var(--lx-metal-soft)]'
                    : 'border-[var(--lx-border)] text-[var(--lx-muted)] bg-[var(--lx-surface)] hover:text-[var(--lx-text)]'
                }`}
              >
                3D Stage {scene3dEnabled ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                onClick={() => setTiltEnabled((v) => !v)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tiltEnabled
                    ? 'border-[var(--lx-metal)]/60 text-[var(--lx-text)] bg-[var(--lx-metal-soft)]'
                    : 'border-[var(--lx-border)] text-[var(--lx-muted)] bg-[var(--lx-surface)] hover:text-[var(--lx-text)]'
                }`}
              >
                Card Tilt {tiltEnabled ? 'On' : 'Off'}
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[var(--lx-border)] bg-[var(--lx-surface)] text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Text
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === 'dark' ? 'Ivory Atelier light' : 'Obsidian Aurora dark'} theme`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border border-[var(--lx-border)] bg-[var(--lx-surface)] text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-[var(--lx-metal)]" />
                    Ivory Atelier
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[var(--lx-aurora)]" />
                    Obsidian Aurora
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Signature 3D Template Gallery */}
        <TemplateShelf3D
          activeTemplateId={activeTemplateId}
          onSelectTemplate={handleSelectTemplate}
        />

        {/* Refined Split-Pane Invoice Editor & Live Document Preview */}
        <section
          id="editor"
          className="pt-12 mt-4 border-t border-[var(--lx-border)]/70"
        >
          <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7">
            <div>
              <p className="text-xs tracking-wide text-[var(--lx-muted)] mb-1.5">
                Live Workspace · Auto-saved locally
              </p>
              <h2 className="text-3xl sm:text-4xl font-serif-accent font-normal tracking-[-0.015em] text-[var(--lx-text)]">
                Craft &amp;{' '}
                <span className="italic text-[var(--lx-metal)]">export.</span>
              </h2>
            </div>

            <div
              role="group"
              aria-label="Invoice visual layout style"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--lx-surface)] border border-[var(--lx-border)] overflow-x-auto max-w-full"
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
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--lx-metal)] text-[#08090B]'
                        : 'text-[var(--lx-muted)] hover:text-[var(--lx-text)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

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
              <PreviewPane
                tiltEnabled={tiltEnabled}
                onPrint={handlePrint}
                onDownloadPdf={handleDownloadPdf}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer
        onJumpTemplates={() => scrollTo('templates')}
        onJumpEditor={() => scrollTo('editor')}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenShare={() => setShareOpen(true)}
        onPrint={handlePrint}
      />

      {/* Mobile sticky bottom action bar */}
      <div
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--lx-border)] backdrop-blur-xl px-4 py-2.5 flex items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--lx-header-bg)' }}
      >
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[var(--lx-surface)] border border-[var(--lx-border)]">
          <button
            type="button"
            onClick={() => setMobileView('edit')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer ${
              mobileView === 'edit'
                ? 'bg-[var(--lx-metal)] text-[#08090B]'
                : 'text-[var(--lx-muted)]'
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
                ? 'bg-[var(--lx-metal)] text-[#08090B]'
                : 'text-[var(--lx-muted)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-[var(--lx-metal)] text-[#08090B] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          PDF
        </button>
      </div>

      {/* Modals */}
      <HistoryModal open={historyOpen} onClose={() => setHistoryOpen(false)} />
      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} />

      {/* Status toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-20 lg:bottom-6 right-5 z-50 px-4 py-2.5 rounded-full text-xs font-medium border shadow-2xl transition-all ${
            toast.tone === 'error'
              ? 'bg-red-700 text-white border-red-500'
              : 'bg-[var(--lx-elevated)] text-[var(--lx-text)] border-[var(--lx-metal)]/50'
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

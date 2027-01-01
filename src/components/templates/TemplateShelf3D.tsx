import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Pause, Play } from 'lucide-react';
import {
  INVOICE_TEMPLATES,
  type InvoiceTemplatePreset,
} from '../../data/invoiceTemplates';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/currency';

const AUTO_INTERVAL_MS = 3000;

/**
 * Curved 3D interactive invoice template shelf.
 * - Follows mouse horizontal direction smoothly on the inner stage (no transition conflict).
 * - Automatically advances every 3 seconds right-to-left (incoming template enters from right).
 * - Guards click events after drag gestures so dragging never accidentally loads a card.
 */
export function TemplateShelf3D({
  activeTemplateId,
  onSelectTemplate,
}: {
  activeTemplateId: string | null;
  onSelectTemplate: (preset: InvoiceTemplatePreset) => void;
}) {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [cycleKey, setCycleKey] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const dragDistRef = useRef(0);
  const didDragRef = useRef(false);
  const targetMouseX = useRef(0);
  const currentMouseX = useRef(0);

  const previews = useMemo(
    () =>
      INVOICE_TEMPLATES.map((preset) => {
        const sample = preset.build();
        const totals = calculateInvoiceTotals(sample);
        return { preset, sample, totals };
      }),
    []
  );

  const total = previews.length;
  const activeEntry = previews[index] ?? previews[0];

  const step = (delta: number) => {
    setIndex((prev) => (prev + delta + total) % total);
    setCycleKey((k) => k + 1);
  };

  // Auto-advance right-to-left every 3 seconds using clean setTimeout
  useEffect(() => {
    if (!autoPlay) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % total);
      setCycleKey((k) => k + 1);
    }, AUTO_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [autoPlay, total, cycleKey]);

  // Butter-smooth 60fps mouse-direction follow directly on the inner 3D wrapper
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    const tick = () => {
      currentMouseX.current += (targetMouseX.current - currentMouseX.current) * 0.1;
      if (trackRef.current) {
        const tx = currentMouseX.current * 96;
        const ry = currentMouseX.current * 10;
        trackRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0) rotateY(${ry.toFixed(2)}deg)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current !== null) {
      const dx = e.clientX - dragStartX.current;
      dragDistRef.current = dx;
      setDragOffset(dx);
      return;
    }
    if (e.pointerType !== 'mouse' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    // Right pointer -> shifts right (+); Left pointer -> shifts left (-)
    targetMouseX.current = Math.max(-1, Math.min(1, nx));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    dragDistRef.current = 0;
    didDragRef.current = false;
    setIsDragging(true);
    setDragOffset(0);
  };

  const finishDrag = () => {
    if (dragStartX.current === null) return;
    const dx = dragDistRef.current;
    if (Math.abs(dx) > 12) {
      didDragRef.current = true;
      window.setTimeout(() => {
        didDragRef.current = false;
      }, 60);
    }
    if (dx < -50) step(1);
    else if (dx > 50) step(-1);
    dragStartX.current = null;
    dragDistRef.current = 0;
    setIsDragging(false);
    setDragOffset(0);
  };

  const handlePointerLeave = () => {
    finishDrag();
    targetMouseX.current = 0;
  };

  return (
    <section
      id="templates"
      aria-label="3D invoice template gallery"
      className="no-print relative z-10 py-8 lg:py-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs text-zinc-500 dark:text-[#f4f3ee]/55 mb-1.5">
            Template Archive · Follows mouse · Auto-rotates every 3s
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-[#f4f3ee]">
            Pick a{' '}
            <span className="font-serif-accent italic font-normal text-zinc-500 dark:text-[#f4f3ee]/60">
              ready-to-edit
            </span>{' '}
            template.
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause auto-rotation' : 'Resume auto-rotation'}
            title={autoPlay ? 'Pause 3s auto-rotation' : 'Resume 3s auto-rotation'}
            className="w-9 h-9 rounded-full border border-zinc-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] flex items-center justify-center text-zinc-800 dark:text-[#f4f3ee] hover:border-zinc-900 dark:hover:border-white/40 transition-colors cursor-pointer"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous template"
            className="w-9 h-9 rounded-full border border-zinc-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] flex items-center justify-center text-zinc-800 dark:text-[#f4f3ee] hover:border-zinc-900 dark:hover:border-white/40 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono-code tabular-nums text-zinc-500 dark:text-[#f4f3ee]/55 min-w-[46px] text-center">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next template"
            className="w-9 h-9 rounded-full border border-zinc-300 dark:border-white/15 bg-white/80 dark:bg-white/[0.05] flex items-center justify-center text-zinc-800 dark:text-[#f4f3ee] hover:border-zinc-900 dark:hover:border-white/40 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Curved 3D Perspective Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerLeave={handlePointerLeave}
        className="relative h-[340px] sm:h-[372px] w-full flex items-center justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing overflow-hidden"
        style={{ perspective: '1400px' }}
      >
        <div
          ref={trackRef}
          className="relative w-full h-full flex items-center justify-center will-change-transform"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {previews.map(({ preset, sample, totals }, idx) => {
            let offset = idx - index;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const abs = Math.abs(offset);
            const dragShift = isDragging ? dragOffset * 0.28 : 0;
            const translateX = offset * 234 + dragShift;
            const translateZ = -abs * 155 + (offset === 0 ? 74 : 0);
            const translateY = abs * abs * 14;
            const rotateY = -offset * 24;
            const scale = Math.max(0.72, 1 - abs * 0.11);
            const opacity = abs > 2 ? 0 : 1 - abs * 0.24;
            const isCenter = offset === 0;
            const isLoaded = activeTemplateId === preset.id;

            const isMonograph = preset.style === 'monograph';
            const isStudio = preset.style === 'studio';

            return (
              <div
                key={preset.id}
                role="button"
                tabIndex={abs <= 2 ? 0 : -1}
                aria-label={`${preset.name} invoice template`}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (isCenter) {
                    onSelectTemplate(preset);
                  } else {
                    setIndex(idx);
                    setCycleKey((k) => k + 1);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isCenter) onSelectTemplate(preset);
                    else {
                      setIndex(idx);
                      setCycleKey((k) => k + 1);
                    }
                  }
                }}
                style={{
                  transform: `translate3d(${translateX.toFixed(1)}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: 20 - abs,
                  transition: isDragging
                    ? 'none'
                    : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
                }}
                className={`absolute w-[236px] sm:w-[258px] h-[306px] sm:h-[324px] rounded-xl overflow-hidden border text-left cursor-pointer will-change-transform ${
                  isMonograph ? 'bg-[#faf7f2]' : 'bg-white'
                } text-zinc-900 ${
                  isCenter
                    ? 'border-zinc-900/20 shadow-[0_36px_80px_rgba(0,0,0,0.42)]'
                    : 'border-zinc-300/70 shadow-[0_18px_40px_rgba(0,0,0,0.22)]'
                }`}
              >
                {isStudio ? (
                  <div className="bg-zinc-950 text-[#f4f3ee] px-4 py-3.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold truncate max-w-[130px]">
                      {sample.business.name}
                    </span>
                    <span className="font-serif-accent italic text-sm">Invoice</span>
                  </div>
                ) : (
                  <>
                    {preset.style !== 'minimal' && (
                      <div
                        className="h-1.5 w-full"
                        style={{ backgroundColor: preset.accentHex }}
                      />
                    )}
                    <div className="px-4 pt-4 pb-2.5 flex items-start justify-between gap-2">
                      <span className="text-[11px] font-semibold text-zinc-950 leading-tight truncate">
                        {sample.business.name}
                      </span>
                      <span
                        className={`text-sm shrink-0 ${
                          preset.style === 'editorial' || isMonograph
                            ? 'font-serif-accent italic'
                            : 'font-semibold'
                        }`}
                        style={{ color: preset.accentHex }}
                      >
                        Invoice
                      </span>
                    </div>
                  </>
                )}

                <div className="px-4 py-2 flex flex-col justify-between h-[calc(100%-64px)]">
                  <div className="space-y-3">
                    <div className="flex justify-between text-[9px] text-zinc-500 border-t border-b border-zinc-200/80 py-2">
                      <div>
                        <p className="text-[8px] text-zinc-400">Bill to</p>
                        <p className="font-medium text-zinc-800 truncate max-w-[115px]">
                          {sample.client.name}
                        </p>
                      </div>
                      <div className="text-right font-mono-code tabular-nums">
                        <p className="text-[8px] text-zinc-400">{sample.paymentTerms}</p>
                        <p className="text-zinc-800">{sample.currency}</p>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      {sample.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-[8.5px]"
                        >
                          <span className="text-zinc-600 truncate max-w-[138px]">
                            {item.description}
                          </span>
                          <span className="font-mono-code tabular-nums text-zinc-900 shrink-0">
                            {formatCurrency(item.quantity * item.price, sample.currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-zinc-900 flex items-baseline justify-between mb-1">
                    <span className="text-[9px] font-medium text-zinc-500">
                      {isLoaded ? 'Loaded in editor' : preset.industry}
                    </span>
                    <span
                      className="text-xs font-mono-code font-semibold tabular-nums"
                      style={{
                        color:
                          preset.style === 'editorial' || isMonograph
                            ? preset.accentHex
                            : '#18181b',
                      }}
                    >
                      {formatCurrency(totals.grandTotal, sample.currency)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle 3s auto-advance progress hairline (sweeps right-to-left) */}
      <div className="relative h-[2px] w-full bg-zinc-200 dark:bg-white/10 overflow-hidden mb-4">
        {autoPlay && (
          <div
            key={cycleKey}
            className="absolute inset-y-0 right-0 bg-violet-500 origin-right"
            style={{
              width: '100%',
              animation: `shelfCountdown ${AUTO_INTERVAL_MS}ms linear forwards`,
            }}
          />
        )}
      </div>

      {/* Active Template Caption & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-[#f4f3ee]/50">
            <span>{activeEntry.preset.industry}</span>
            <span aria-hidden="true">·</span>
            <span>{activeEntry.sample.currency}</span>
            <span aria-hidden="true">·</span>
            <span>{activeEntry.preset.style} style</span>
          </div>
          <p className="text-base font-medium text-zinc-950 dark:text-[#f4f3ee] mt-0.5">
            {activeEntry.preset.name}{' '}
            <span className="text-sm font-normal text-zinc-500 dark:text-[#f4f3ee]/55">
              — {activeEntry.preset.description}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectTemplate(activeEntry.preset)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-zinc-950 text-[#f7f5f0] hover:bg-zinc-800 dark:bg-[#f4f3ee] dark:text-[#050505] dark:hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {activeTemplateId === activeEntry.preset.id ? (
            <>
              <Check className="w-4 h-4" />
              Reload template
            </>
          ) : (
            <>
              Use this template
              <ArrowUpRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </section>
  );
}

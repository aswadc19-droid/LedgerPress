import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Pause, Play } from 'lucide-react';
import {
  INVOICE_TEMPLATES,
  type InvoiceTemplatePreset,
} from '../../data/invoiceTemplates';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/currency';

const AUTO_INTERVAL_MS = 3000;
const LENS_RADIUS = 62;
const LENS_ZOOM = 1.42;

type TemplatePreviewEntry = {
  preset: InvoiceTemplatePreset;
  sample: ReturnType<InvoiceTemplatePreset['build']>;
  totals: ReturnType<typeof calculateInvoiceTotals>;
};

function TemplateCardSurface({
  entry,
  isLoaded,
}: {
  entry: TemplatePreviewEntry;
  isLoaded: boolean;
}) {
  const { preset, sample, totals } = entry;
  const isMonograph = preset.style === 'monograph';
  const isStudio = preset.style === 'studio';

  return (
    <div
      className={`w-full h-full ${
        isMonograph ? 'bg-[#faf7f2]' : 'bg-white'
      } text-zinc-900`}
    >
      {isStudio ? (
        <div className="bg-[#0B0C10] text-[#EAE7E0] px-4 py-3.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold truncate max-w-[130px]">
            {sample.business.name}
          </span>
          <span className="font-serif-accent italic text-[15px] text-[#C7A878]">Invoice</span>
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
              className="text-[16px] font-serif-accent italic font-normal shrink-0 leading-none"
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
            {isLoaded ? 'Active in editor' : preset.industry}
          </span>
          <span
            className="text-xs font-mono-code font-medium tabular-nums"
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
}

/**
 * Signature Ledgerlux 3D Template Gallery.
 * - Deep obsidian (or ivory atelier) pavilion stage with soft reflective floor plane.
 * - Champagne and aurora violet lighting washes frame floating document cards.
 * - Follows mouse horizontal direction smoothly and pauses cleanly while inspecting.
 * - Activates an optical focus lens (magnifier loupe + depth-of-field defocus) on hover.
 * - Preserves drag scrubbing, Pause/Play, Prev/Next, keyboard focus, and template loading.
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
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [lensActive, setLensActive] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragStartX = useRef<number | null>(null);
  const dragDistRef = useRef(0);
  const didDragRef = useRef(false);
  const targetMouseX = useRef(0);
  const currentMouseX = useRef(0);
  const hoveredIdxRef = useRef<number | null>(null);

  const lensClipRef = useRef<HTMLDivElement>(null);
  const lensZoomRef = useRef<HTMLDivElement>(null);
  const lensRingRef = useRef<HTMLDivElement>(null);
  const lensSpotRef = useRef<HTMLDivElement>(null);
  const lensPosRef = useRef({ x: 129, y: 162 });

  useEffect(() => {
    hoveredIdxRef.current = hoveredIdx;
  }, [hoveredIdx]);

  const previews = useMemo<TemplatePreviewEntry[]>(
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
  const isFocusPaused = hoveredIdx !== null && lensActive;

  const step = (delta: number) => {
    setIndex((prev) => (prev + delta + total) % total);
    setCycleKey((k) => k + 1);
  };

  const applyLensPosition = (x: number, y: number) => {
    lensPosRef.current = { x, y };
    if (lensClipRef.current) {
      lensClipRef.current.style.clipPath = `circle(${LENS_RADIUS}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
    }
    if (lensZoomRef.current) {
      lensZoomRef.current.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      lensZoomRef.current.style.transform = `scale(${LENS_ZOOM})`;
    }
    if (lensRingRef.current) {
      lensRingRef.current.style.transform = `translate3d(${(x - LENS_RADIUS).toFixed(1)}px, ${(y - LENS_RADIUS).toFixed(1)}px, 0)`;
    }
    if (lensSpotRef.current) {
      lensSpotRef.current.style.background = `radial-gradient(155px circle at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(199,168,120,0.20), rgba(149,117,205,0.12) 48%, transparent 74%)`;
    }
  };

  useEffect(() => {
    if (lensActive && hoveredIdx !== null) {
      applyLensPosition(lensPosRef.current.x, lensPosRef.current.y);
    }
  }, [lensActive, hoveredIdx]);

  // Controlled right-to-left 3-second auto-advance
  useEffect(() => {
    if (!autoPlay || isFocusPaused || isDragging) return;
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
  }, [autoPlay, isFocusPaused, isDragging, total, cycleKey]);

  // Smooth mouse-direction following on the inner 3D track
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    const tick = () => {
      const damping = hoveredIdxRef.current !== null ? 0.055 : 0.09;
      currentMouseX.current += (targetMouseX.current - currentMouseX.current) * damping;
      if (trackRef.current) {
        const tx = currentMouseX.current * 88;
        const ry = currentMouseX.current * 9;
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
    const scaleFactor = hoveredIdxRef.current !== null ? 0.2 : 1;
    targetMouseX.current = Math.max(-1, Math.min(1, nx)) * scaleFactor;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
    dragDistRef.current = 0;
    didDragRef.current = false;
    setIsDragging(true);
    setDragOffset(0);
    setLensActive(false);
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
    setHoveredIdx(null);
    setLensActive(false);
  };

  const handleCardPointerEnter = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    if (dragStartX.current !== null || e.pointerType !== 'mouse') return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * card.offsetWidth;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * card.offsetHeight;
    lensPosRef.current = { x, y };
    setHoveredIdx(idx);
    setLensActive(true);
  };

  const handleCardPointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    idx: number
  ) => {
    if (dragStartX.current !== null || e.pointerType !== 'mouse') return;
    if (hoveredIdxRef.current !== idx) {
      setHoveredIdx(idx);
    }
    if (!lensActive) setLensActive(true);
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = Math.max(
      0,
      Math.min(
        card.offsetWidth,
        ((e.clientX - rect.left) / Math.max(1, rect.width)) * card.offsetWidth
      )
    );
    const y = Math.max(
      0,
      Math.min(
        card.offsetHeight,
        ((e.clientY - rect.top) / Math.max(1, rect.height)) * card.offsetHeight
      )
    );
    applyLensPosition(x, y);
  };

  const handleCardPointerLeave = (idx: number) => {
    if (hoveredIdxRef.current === idx) {
      setHoveredIdx(null);
      setLensActive(false);
    }
  };

  return (
    <section
      id="templates"
      aria-label="3D invoice template gallery"
      className="no-print relative z-10 py-10 lg:py-14"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-7">
        <div>
          <p className="text-xs tracking-wide text-[var(--lx-muted)] mb-2">
            Curated Archive · Drag or hover to inspect · Auto-advances every 3s
          </p>
          <h2 className="text-3xl sm:text-4xl font-serif-accent font-normal tracking-[-0.015em] text-[var(--lx-text)] leading-[1.08]">
            The gallery{' '}
            <span className="italic text-[var(--lx-metal)]">collection.</span>
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause auto-rotation' : 'Resume auto-rotation'}
            title={autoPlay ? 'Pause 3s auto-rotation' : 'Resume 3s auto-rotation'}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[var(--lx-border)] bg-[var(--lx-surface)] text-xs font-medium text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer whitespace-nowrap"
          >
            {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoPlay ? 'Pause' : 'Play'}
          </button>

          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous template"
            className="w-9 h-9 rounded-full border border-[var(--lx-border)] bg-[var(--lx-surface)] flex items-center justify-center text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <span className="text-xs font-mono-code tabular-nums text-[var(--lx-muted)] min-w-[48px] text-center">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next template"
            className="w-9 h-9 rounded-full border border-[var(--lx-border)] bg-[var(--lx-surface)] flex items-center justify-center text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Signature Obsidian Aurora / Ivory Atelier Gallery Stage */}
      <div className="relative rounded-2xl border border-[var(--lx-border)] bg-[var(--lx-stage-bg)] overflow-hidden shadow-[var(--lx-shadow-card)]">
        {/* Soft aurora violet & champagne overhead studio light washes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 52% 48% at 22% 88%, var(--lx-aurora-soft), transparent 72%), radial-gradient(ellipse 46% 42% at 78% 18%, var(--lx-metal-soft), transparent 72%), radial-gradient(ellipse 65% 32% at 50% 98%, var(--lx-metal-soft), transparent 75%)',
          }}
        />

        {/* Curved 3D Perspective Stage */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerLeave={handlePointerLeave}
          className="relative h-[400px] sm:h-[448px] w-full flex items-center justify-center select-none touch-pan-y cursor-grab active:cursor-grabbing overflow-x-clip"
          style={{ perspective: '1450px' }}
        >
          {/* Reflective architectural floor plane */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[108px] border-t border-[var(--lx-border)]/40"
            style={{
              background:
                'linear-gradient(180deg, rgba(199,168,120,0.06) 0%, rgba(149,117,205,0.06) 42%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-2 w-[300px] sm:w-[440px] h-14 rounded-full blur-2xl opacity-45"
            style={{
              background:
                'radial-gradient(ellipse at center, var(--lx-aurora) 0%, var(--lx-metal) 52%, transparent 80%)',
            }}
          />

          <div
            ref={trackRef}
            className="relative w-full h-full flex items-center justify-center will-change-transform pb-6"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {previews.map((entry, idx) => {
              const { preset } = entry;
              let offset = idx - index;
              if (offset > total / 2) offset -= total;
              if (offset < -total / 2) offset += total;

              const abs = Math.abs(offset);
              const dragShift = isDragging ? dragOffset * 0.28 : 0;
              const isHovered = !isDragging && hoveredIdx === idx;
              const hasFocusTarget = !isDragging && hoveredIdx !== null;
              const isDimmed = hasFocusTarget && !isHovered;

              const translateX = offset * 244 + dragShift;
              const translateZ = isHovered
                ? 116
                : -abs * 160 + (offset === 0 ? 78 : 0);
              const translateY = isHovered ? -10 : abs * abs * 13;
              const rotateY = isHovered ? 0 : -offset * 24;
              const baseScale = Math.max(0.7, 1 - abs * 0.11);
              const scale = isHovered ? Math.max(1.06, baseScale * 1.12) : baseScale;
              const baseOpacity = abs > 2 ? 0 : 1 - abs * 0.26;
              const opacity = isHovered
                ? 1
                : isDimmed
                  ? Math.max(0.24, baseOpacity * 0.48)
                  : baseOpacity;
              const blurPx = isDimmed ? Math.min(4.8, 2 + abs * 0.9) : 0;
              const isCenter = offset === 0;
              const isLoaded = activeTemplateId === preset.id;
              const showLens = isHovered && lensActive;

              return (
                <div
                  key={preset.id}
                  role="button"
                  tabIndex={abs <= 2 ? 0 : -1}
                  aria-label={`${preset.name} invoice template`}
                  onPointerEnter={(e) => handleCardPointerEnter(e, idx)}
                  onPointerMove={(e) => handleCardPointerMove(e, idx)}
                  onPointerLeave={() => handleCardPointerLeave(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => {
                    if (hoveredIdxRef.current === idx) {
                      setHoveredIdx(null);
                      setLensActive(false);
                    }
                  }}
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
                    transform: `translate3d(${translateX.toFixed(1)}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale.toFixed(3)})`,
                    opacity,
                    filter: blurPx > 0 ? `blur(${blurPx.toFixed(1)}px)` : 'blur(0px)',
                    zIndex: isHovered ? 40 : 20 - abs,
                    transition: isDragging
                      ? 'none'
                      : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease, filter 0.38s ease, box-shadow 0.35s ease',
                    boxShadow: isHovered
                      ? '0 0 0 1px rgba(199, 168, 120, 0.7), 0 42px 92px rgba(0, 0, 0, 0.55), 0 0 44px rgba(149, 117, 205, 0.28)'
                      : isCenter
                        ? '0 38px 80px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(199, 168, 120, 0.22)'
                        : '0 18px 42px rgba(0, 0, 0, 0.24)',
                  }}
                  className={`absolute w-[238px] sm:w-[262px] h-[306px] sm:h-[328px] rounded-xl text-left will-change-transform ${
                    showLens ? 'cursor-none' : 'cursor-pointer'
                  } ${
                    isHovered
                      ? 'border border-[#C7A878]/80'
                      : isCenter
                        ? 'border border-[#C7A878]/35'
                        : 'border border-zinc-300/60'
                  }`}
                >
                  {/* Clipped base template card */}
                  <div className="relative w-full h-full rounded-[11px] overflow-hidden">
                    <TemplateCardSurface entry={entry} isLoaded={isLoaded} />

                    {isHovered && (
                      <div
                        ref={lensSpotRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 mix-blend-multiply opacity-55"
                      />
                    )}

                    {/* Optical Focus Lens magnified layer */}
                    {showLens && (
                      <div
                        ref={lensClipRef}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10 will-change-[clip-path]"
                        style={{
                          clipPath: `circle(${LENS_RADIUS}px at ${lensPosRef.current.x}px ${lensPosRef.current.y}px)`,
                        }}
                      >
                        <div
                          ref={lensZoomRef}
                          className="w-full h-full will-change-transform"
                          style={{
                            transformOrigin: `${lensPosRef.current.x}px ${lensPosRef.current.y}px`,
                            transform: `scale(${LENS_ZOOM})`,
                          }}
                        >
                          <TemplateCardSurface entry={entry} isLoaded={isLoaded} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Subtle mirrored reflection beneath center card on reflective floor */}
                  {isCenter && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[calc(100%+10px)] inset-x-0 h-[76px] rounded-xl overflow-hidden opacity-[0.18] dark:opacity-[0.22]"
                      style={{
                        transform: 'scaleY(-1)',
                        maskImage: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 90%)',
                        WebkitMaskImage:
                          'linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 90%)',
                      }}
                    >
                      <div className="w-full h-[328px]">
                        <TemplateCardSurface entry={entry} isLoaded={isLoaded} />
                      </div>
                    </div>
                  )}

                  {/* Floating optical focus glass lens ring */}
                  {showLens && (
                    <div
                      ref={lensRingRef}
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-0 z-20 rounded-full will-change-transform"
                      style={{
                        width: `${LENS_RADIUS * 2}px`,
                        height: `${LENS_RADIUS * 2}px`,
                        transform: `translate3d(${lensPosRef.current.x - LENS_RADIUS}px, ${lensPosRef.current.y - LENS_RADIUS}px, 0)`,
                        border: '1.5px solid rgba(199, 168, 120, 0.90)',
                        background:
                          'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 42%, rgba(149,117,205,0.12) 76%, rgba(8,9,11,0.22) 100%)',
                        boxShadow:
                          'inset 0 1px 10px rgba(255,255,255,0.38), inset 0 -4px 12px rgba(149,117,205,0.28), 0 0 0 1px rgba(149,117,205,0.35), 0 14px 34px rgba(8,9,11,0.48)',
                      }}
                    >
                      <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-[1px] h-2 bg-[#C7A878]/85" />
                      <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[1px] h-2 bg-[#C7A878]/85" />
                      <span className="absolute left-1.5 top-1/2 -translate-y-1/2 h-[1px] w-2 bg-[#C7A878]/85" />
                      <span className="absolute right-1.5 top-1/2 -translate-y-1/2 h-[1px] w-2 bg-[#C7A878]/85" />
                      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-[#C7A878] shadow-[0_0_0_1px_rgba(255,255,255,0.65)]" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3s auto-advance champagne-to-aurora hairline */}
        <div className="relative h-[2px] w-full bg-[var(--lx-border)]/50 overflow-hidden">
          {autoPlay && !isFocusPaused && !isDragging && (
            <div
              key={cycleKey}
              className="absolute inset-y-0 right-0 origin-right"
              style={{
                width: '100%',
                background: 'linear-gradient(90deg, var(--lx-aurora) 0%, var(--lx-metal) 100%)',
                animation: `shelfCountdown ${AUTO_INTERVAL_MS}ms linear forwards`,
              }}
            />
          )}
          {autoPlay && isFocusPaused && (
            <div
              className="absolute inset-0 opacity-65"
              style={{
                background: 'linear-gradient(90deg, var(--lx-aurora) 0%, var(--lx-metal) 100%)',
              }}
            />
          )}
        </div>

        {/* Refined Active Template Metadata & CTA Bar */}
        <div className="px-6 py-5 bg-[var(--lx-surface)]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--lx-muted)]">
              <span>{activeEntry.preset.industry}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-code">{activeEntry.sample.currency}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{activeEntry.preset.style} layout</span>
            </div>
            <p className="text-lg font-serif-accent text-[var(--lx-text)] mt-0.5 tracking-[-0.01em]">
              {activeEntry.preset.name}{' '}
              <span className="font-display text-xs sm:text-sm font-normal text-[var(--lx-muted)] ml-1.5">
                — {activeEntry.preset.description}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectTemplate(activeEntry.preset)}
            className="btn-sheen inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-[var(--lx-metal)] text-[#08090B] hover:brightness-110 transition-all whitespace-nowrap shrink-0 cursor-pointer"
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
      </div>
    </section>
  );
}

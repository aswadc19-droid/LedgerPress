import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Word-by-word staggered blur-rise headline (motionsites type-and-text-motion.md #3)
 */
export function BlurHeadline({
  segments,
  className = '',
}: {
  segments: Array<{ text: string; italic?: boolean; muted?: boolean }>;
  className?: string;
}) {
  let wordIndex = 0;
  return (
    <h1 className={className} style={{ textWrap: 'balance' }}>
      {segments.map((seg, sIdx) => {
        const words = seg.text.split(' ');
        return (
          <React.Fragment key={sIdx}>
            {words.map((word, wIdx) => {
              const current = wordIndex++;
              return (
                <span
                  key={`${sIdx}-${wIdx}`}
                  className={`inline-block animate-blur-rise mr-[0.22em] last:mr-0 ${
                    seg.italic ? 'font-serif-accent italic font-normal' : ''
                  } ${
                    seg.muted
                      ? 'text-zinc-500 dark:text-[#f4f3ee]/58'
                      : 'text-zinc-950 dark:text-[#f4f3ee]'
                  }`}
                  style={{ animationDelay: `${120 + current * 68}ms` }}
                >
                  {word}
                </span>
              );
            })}
            {sIdx < segments.length - 1 ? ' ' : null}
          </React.Fragment>
        );
      })}
    </h1>
  );
}

/**
 * Magnetic drift wrapper (motionsites depth-and-interaction.md #2)
 */
export function MagneticControl({
  children,
  strength = 0.18,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    ref.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-flex transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Pointer parallax 3D tilt frame (motionsites depth-and-interaction.md #3)
 */
export function ParallaxFrame({
  children,
  className = '',
  intensity = 8,
}: {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = ((py - 0.5) * -intensity).toFixed(2);
    const ry = ((px - 0.5) * intensity * 1.15).toFixed(2);
    ref.current.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.01,1.01,1.01)`;
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Text-roll primary/secondary button with rotating arrow (surfaces-and-buttons.md #4)
 */
export function TextRollButton({
  label,
  onClick,
  variant = 'primary',
  className = '',
  type = 'button',
}: {
  label: string;
  onClick?: () => void;
  variant?: 'primary' | 'glass' | 'ghost';
  className?: string;
  type?: 'button' | 'submit';
}) {
  const base =
    'group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 text-sm font-medium rounded-full whitespace-nowrap shrink-0 transition-all duration-200 active:scale-[0.97] cursor-pointer';
  const styles =
    variant === 'primary'
      ? 'btn-sheen bg-zinc-950 text-[#f7f5f0] hover:bg-zinc-800 dark:bg-[#f4f3ee] dark:text-[#050505] dark:hover:bg-white'
      : variant === 'glass'
      ? 'liquid-glass text-[#f4f3ee] hover:bg-white/10'
      : 'text-zinc-700 hover:text-zinc-950 dark:text-[#f4f3ee]/80 dark:hover:text-[#f4f3ee] px-2';

  return (
    <button type={type} onClick={onClick} className={`${base} ${styles} ${className}`}>
      <span className="text-roll-wrap">
        <span className="text-roll-inner">{label}</span>
        <span className="text-roll-inner text-roll-clone" aria-hidden="true">
          {label}
        </span>
      </span>
      <span
        className={`inline-flex items-center justify-center w-5 h-5 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
          variant === 'primary'
            ? 'bg-white/15 text-[#f7f5f0] dark:bg-[#050505]/10 dark:text-[#050505]'
            : 'bg-zinc-900/10 text-zinc-900 dark:bg-white/10 dark:text-[#f4f3ee]'
        }`}
      >
        <ArrowUpRight className="w-3.5 h-3.5" />
      </span>
    </button>
  );
}

/**
 * Scroll-linked word-by-word opacity reveal (type-and-text-motion.md #10)
 */
export function ScrollWordReveal({ text, className = '' }: { text: string; className?: string }) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setProgress(1);
      return;
    }

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.88;
      const end = vh * 0.34;
      const raw = (start - rect.top) / Math.max(1, start - end);
      setProgress(Math.min(1, Math.max(0, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const words = text.split(' ');
  const total = words.length;

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, idx) => {
        const start = idx / total;
        const span = Math.max(0.08, 1.8 / total);
        const local = Math.min(1, Math.max(0, (progress - start) / span));
        const opacity = 0.22 + local * 0.78;
        return (
          <span
            key={idx}
            className="inline-block mr-[0.26em] last:mr-0 transition-opacity duration-150"
            style={{ opacity }}
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}

/**
 * Count-up statistic (type-and-text-motion.md #13)
 */
export function CountUpStat({
  value,
  pad = 2,
  suffix = '',
}: {
  value: number;
  pad?: number;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(value);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started.current) {
          started.current = true;
          const t0 = performance.now();
          const duration = 900;
          const tick = (now: number) => {
            const p = Math.min(1, (now - t0) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(eased * value));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {String(display).padStart(pad, '0')}
      {suffix}
    </span>
  );
}

/**
 * Cursor-following spotlight reveal mask (depth-and-interaction.md #4)
 */
export function SpotlightMask({
  imageSrc,
  imageAlt,
  className = '',
}: {
  imageSrc: string;
  imageAlt: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 54, y: 48, active: false });
  const [imgError, setImgError] = useState(false);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    setPos({ x, y, active: true });
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden rounded-2xl bg-[#0e0e0f] select-none cursor-crosshair ${className}`}
    >
      {/* Base monochrome structural frame */}
      {!imgError ? (
        <img
          src={imageSrc}
          alt={imageAlt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover grayscale contrast-125 brightness-[0.36]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#161618] to-[#080809]" />
      )}

      {/* Subtle architectural blueprint grid over base layer */}
      <div
        className="absolute inset-0 pointer-events-none opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(244,243,238,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(244,243,238,0.12) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Revealed graded cinematic layer via radial mask */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          maskImage: `radial-gradient(circle ${pos.active ? 190 : 145}px at ${pos.x}% ${pos.y}%, #000 0%, rgba(0,0,0,0.92) 55%, transparent 100%)`,
          WebkitMaskImage: `radial-gradient(circle ${pos.active ? 190 : 145}px at ${pos.x}% ${pos.y}%, #000 0%, rgba(0,0,0,0.92) 55%, transparent 100%)`,
        }}
      >
        {!imgError && (
          <img
            src={imageSrc}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover scale-[1.01]"
          />
        )}
      </div>

      {/* Measured subtle bottom caption scrim */}
      <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex items-end justify-between gap-4 pointer-events-none">
        <div>
          <p className="text-xs text-[#f4f3ee]/65">Interactive Spotlight Reveal</p>
          <p className="text-sm font-medium text-[#f4f3ee] mt-0.5">
            Move your cursor to illuminate the graded frame
          </p>
        </div>
        <span className="text-xs font-mono-code text-[#f4f3ee]/70 tabular-nums whitespace-nowrap">
          {Math.round(pos.x)}% · {Math.round(pos.y)}%
        </span>
      </div>
    </div>
  );
}

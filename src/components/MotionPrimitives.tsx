import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Word-by-word staggered blur-rise headline in Instrument Serif.
 */
export function BlurHeadline({
  segments,
  className = '',
}: {
  segments: Array<{ text: string; italic?: boolean; accent?: boolean; muted?: boolean }>;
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
                  className={`inline-block animate-blur-rise mr-[0.2em] last:mr-0 ${
                    seg.italic ? 'italic' : ''
                  } ${
                    seg.accent
                      ? 'text-[var(--lx-metal)]'
                      : seg.muted
                        ? 'text-[var(--lx-muted)]'
                        : 'text-[var(--lx-text)]'
                  }`}
                  style={{ animationDelay: `${100 + current * 65}ms` }}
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
 * Subtle magnetic drift wrapper for primary actions.
 */
export function MagneticControl({
  children,
  strength = 0.14,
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
 * Pointer-responsive 3D parallax tilt frame for the live invoice preview.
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
    ref.current.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg) scale3d(1.01,1.01,1.01)`;
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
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
 * Text-roll primary/secondary button aligned to Obsidian Aurora & Ivory Atelier tokens.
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
      ? 'btn-sheen bg-[var(--lx-metal)] text-[#08090B] hover:brightness-110'
      : variant === 'glass'
        ? 'lx-glass text-[var(--lx-text)] hover:border-[var(--lx-metal)]'
        : 'text-[var(--lx-muted)] hover:text-[var(--lx-text)] px-2';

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
            ? 'bg-[#08090B]/15 text-[#08090B]'
            : 'bg-[var(--lx-border)]/40 text-[var(--lx-text)]'
        }`}
      >
        <ArrowUpRight className="w-3.5 h-3.5" />
      </span>
    </button>
  );
}

import React, { useEffect, useRef, useState } from 'react';

export type RevealVariant = 'up' | 'left' | 'right' | 'scale';

interface RevealProps {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
  yOffset?: number;
  variant?: RevealVariant;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  delayMs = 0,
  className = '',
  yOffset = 28,
  variant = 'up',
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = (() => {
    switch (variant) {
      case 'left':
        return 'translate3d(-32px, 0, 0)';
      case 'right':
        return 'translate3d(32px, 0, 0)';
      case 'scale':
        return 'translate3d(0, 20px, 0) scale(0.96)';
      case 'up':
      default:
        return `translate3d(0, ${yOffset}px, 0)`;
    }
  })();

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        filter: visible ? 'blur(0px)' : 'blur(4px)',
        transitionProperty: 'opacity, transform, filter',
        transitionDuration: '760ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: `${delayMs}ms`,
        willChange: visible ? 'auto' : 'opacity, transform, filter',
      }}
    >
      {children}
    </div>
  );
};

interface ScrollParallaxProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const ScrollParallax: React.FC<ScrollParallaxProps> = ({
  children,
  className = '',
  strength = 18,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Normalized progress from -1 (below viewport) to +1 (above viewport)
      const center = rect.top + rect.height / 2;
      const progress = Math.max(-1, Math.min(1, (vh / 2 - center) / (vh * 0.75)));
      setOffsetY(Math.round(progress * strength * 10) / 10);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [strength]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div
        className="w-full h-full"
        style={{
          transform: `translate3d(0, ${offsetY}px, 0) scale(1.04)`,
          transition: 'transform 120ms ease-out',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface HeroAnimatedHeadlineProps {
  text: string;
  className?: string;
}

export const HeroAnimatedHeadline: React.FC<HeroAnimatedHeadlineProps> = ({
  text,
  className = '',
}) => {
  // Split smoothly on commas or word groups so Korean sentences animate phrase-by-phrase
  const clauses = text
    .split(/(?<=,)\s*/)
    .filter((part) => part.trim().length > 0);

  let tokenIndex = 0;

  return (
    <h1 className={className} aria-label={text}>
      {clauses.map((clause, cIdx) => {
        const words = clause.trim().split(/\s+/);
        const isLastClause = cIdx === clauses.length - 1;
        return (
          <span key={cIdx} className={clauses.length > 1 ? 'block' : 'inline'}>
            {words.map((word, wIdx) => {
              const currentIdx = tokenIndex++;
              const isHighlight = isLastClause && wIdx === words.length - 2 && words.length >= 2;
              return (
                <span
                  key={`${cIdx}-${wIdx}`}
                  className="inline-block overflow-hidden align-bottom mr-[0.26em] pb-[0.06em]"
                >
                  <span
                    className={`animate-hero-word relative ${
                      isHighlight ? 'text-[#1D4ED8] dark:text-[#60A5FA]' : ''
                    }`}
                    style={{ animationDelay: `${80 + currentIdx * 75}ms` }}
                  >
                    {word}
                    {isHighlight && (
                      <span
                        aria-hidden="true"
                        className="animate-accent-sweep absolute left-0 right-0 bottom-0 h-[3px] rounded-full bg-[#1D4ED8]/35 dark:bg-[#60A5FA]/45"
                      />
                    )}
                  </span>
                </span>
              );
            })}
          </span>
        );
      })}
    </h1>
  );
};

interface AnimatedMetricValueProps {
  value: string;
  durationMs?: number;
  delayMs?: number;
  className?: string;
}

function parseNumericToken(raw: string): {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
  hasComma: boolean;
} | null {
  const match = raw.match(/^([^0-9-]*)(-?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const [, leading, sign, numPart, trailing] = match;
  const cleaned = numPart.replace(/,/g, '');
  const numeric = parseFloat(cleaned);
  if (Number.isNaN(numeric)) return null;
  const dotIdx = cleaned.indexOf('.');
  const decimals = dotIdx >= 0 ? cleaned.length - dotIdx - 1 : 0;
  return {
    prefix: `${leading}${sign}`,
    target: numeric,
    decimals,
    suffix: trailing,
    hasComma: numPart.includes(','),
  };
}

function formatZeroState(raw: string): string {
  const parsed = parseNumericToken(raw);
  if (!parsed) return raw;
  const zeroNum = parsed.decimals > 0 ? (0).toFixed(parsed.decimals) : '0';
  return `${parsed.prefix}${zeroNum}${parsed.suffix}`;
}

export const AnimatedMetricValue: React.FC<AnimatedMetricValueProps> = ({
  value,
  durationMs = 1550,
  delayMs = 0,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<string>(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return prefersReduced ? value : formatZeroState(value);
  });
  const [triggered, setTriggered] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTriggered(false);
    setSettled(false);
    setDisplay(prefersReduced ? value : formatZeroState(value));
  }, [value]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      setSettled(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTriggered(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value]);

  useEffect(() => {
    if (!triggered) return;
    const parsed = parseNumericToken(value);
    if (!parsed) {
      setDisplay(value);
      setSettled(true);
      return;
    }

    let rafId = 0;
    let timerId: number | undefined;

    const formatCurrent = (n: number) => {
      const fixed = parsed.decimals > 0 ? n.toFixed(parsed.decimals) : String(Math.round(n));
      if (!parsed.hasComma) return fixed;
      const [intPart, decPart] = fixed.split('.');
      const withComma = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return decPart !== undefined ? `${withComma}.${decPart}` : withComma;
    };

    const startCounting = () => {
      const startTime = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / durationMs, 1);
        // easeOutQuart for unmistakable, rhythmic counting motion
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = parsed.target * eased;
        setDisplay(`${parsed.prefix}${formatCurrent(current)}${parsed.suffix}`);
        if (progress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          setDisplay(value);
          setSettled(true);
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    timerId = window.setTimeout(startCounting, 180 + delayMs);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [triggered, value, durationMs, delayMs]);

  return (
    <span
      ref={ref}
      className={`inline-block transition-transform duration-300 ${
        settled ? 'scale-100' : 'scale-[1.02]'
      } ${className}`}
    >
      {display}
    </span>
  );
};

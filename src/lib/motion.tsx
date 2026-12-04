import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type MouseEvent } from 'react' ;

/** SaaS motion system — lightweight, no extra dependency.
 *  One easing curve + duration scale live in index.css (.reveal, .page-enter,
 *  .btn-motion, .lift, .press, .nav-link, .hero-word, .ring-anim, .bar-fill).
 *  All motion respects prefers-reduced-motion (see index.css) and the
 *  user's in-app animations toggle via `progress.animationsOn` where relevant.
 */

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)' ).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)' );
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change' , on);
    return () => mq.removeEventListener('change' , on);
  }, []);
  return reduced;
}

/** Scroll-triggered reveal. Wraps children in a div that fades/slides up
 *  when it enters the viewport (once). `delay` staggers siblings. */
export function Reveal({
  children,
  delay = 0,
  variant = 'up' ,
  className = '' ,
  style,
}: {
  children: ReactNode;
  delay?: number;
  variant?: 'up' | 'left' | 'scale' | 'none' ;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)' ).matches) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const cls = variant === 'none' ? '' : `reveal reveal-${variant} ${visible ? 'is-visible' : '' }`;
  return (
    <div ref={ref} className={`${cls} ${className}`} style={{ transitionDelay: `${delay}ms`, ...style }}>
      {children}
    </div>
  );
}

/** Animated number that counts up from 0 to `value` once visible. */
export function CountUp({
  value,
  prefix = '' ,
  suffix = '' ,
  duration = 900,
  className = '' ,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      setShown(value);
      return;
    }
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let started = false;
    const io = new IntersectionObserver(
      entries => {
        if (started || !entries[0].isIntersecting) return;
        started = true;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setShown(Math.round(value * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration, reduced]);
  return (
    <span ref={ref} className={className}>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}

/** Gentle hero parallax: returns a style for a layer that drifts with the
 *  mouse (depth 0..1). Pointer movement is cheap — transform only. */
export function useHeroParallax() {
  const ref = useRef<HTMLElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const onMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };
  const layer = (depth: number): CSSProperties => ({
    transform: `translate3d(${pos.x * depth * 24}px, ${pos.y * depth * 18}px, 0)`,
  });
  return { ref, onMove, layer };
}

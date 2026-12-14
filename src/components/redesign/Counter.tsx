import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Counter — animated number that counts up when scrolled into view
 * (demo behaviour: 1.7s, easeOutCubic, runs once).
 *
 * Digits render in Bangla (০১২৩৪৫৬৭৮৯) when the i18n language is `bn`,
 * Latin otherwise. Digits inside `prefix`/`suffix` are converted too.
 * `prefers-reduced-motion` shows the final value immediately.
 */
export interface CounterProps {
  /** Final value to count up to. */
  value?: number;
  /** Alias for `value` (either prop works; `value` wins if both given). */
  to?: number;
  prefix?: string;
  suffix?: string;
  /** Animation length in ms. Default 1700 (demo value). */
  duration?: number;
  className?: string;
  /** Class for the suffix span (e.g. gold accent). */
  suffixClassName?: string;
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export function toBanglaDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function Counter({
  value,
  to,
  prefix = "",
  suffix = "",
  duration = 1700,
  className,
  suffixClassName,
}: CounterProps) {
  const target = value ?? to ?? 0;
  const { i18n } = useTranslation();
  const isBn = (i18n.language ?? "en").startsWith("bn");

  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    const run = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDisplay(target);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(Math.round(target * eased));
        if (progress < 1) rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          run();
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [target, duration]);

  const format = (text: string | number): string =>
    isBn ? toBanglaDigits(text) : String(text);

  return (
    <span ref={ref} className={className}>
      {format(prefix)}
      {format(display)}
      {suffix ? <span className={suffixClassName}>{format(suffix)}</span> : null}
    </span>
  );
}

export default Counter;

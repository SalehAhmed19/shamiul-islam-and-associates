import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Reveal — fade-up on scroll into view (framer-motion `whileInView`),
 * matching the demo's `.rv` reveal (36px rise, ~0.85s, easeOutExpo-ish).
 *
 * Stagger siblings by passing increasing `delay` values (e.g. index * 0.07).
 * Respects `prefers-reduced-motion` (renders in place, no transform).
 */
export interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Seconds to wait after entering the viewport. Default 0. */
  delay?: number;
  /** Rise distance in px. Default 36 (demo value). */
  y?: number;
  /** Animate only the first time it enters view. Default true. */
  once?: boolean;
}

export function Reveal({ children, className, delay = 0, y = 36, once = true }: RevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.12 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default Reveal;

import { useEffect, useRef, useState } from "react";

/**
 * ScalesAnimation — SVG scales of justice, ported from the redesign demo.
 *
 * Strokes draw themselves in (stroke-dashoffset) when scrolled into view,
 * then the beam and pans sway gently. Animation styles live in
 * `src/styles/redesign.css` under `.rd-scales*` (including the
 * `prefers-reduced-motion` fallback that shows the finished drawing).
 */
export interface ScalesAnimationProps {
  className?: string;
  /** Rendered size in px (square). Default 92, as in the demo. */
  size?: number;
}

export function ScalesAnimation({ className = "", size = 92 }: ScalesAnimationProps) {
  const ref = useRef<SVGSVGElement | null>(null);
  const [go, setGo] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGo(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setGo(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className={`rd-scales shrink-0 ${go ? "rd-scales--go" : ""} ${className}`}
    >
      <circle className="rd-scales-draw rd-scales-d4" cx="50" cy="14" r="4" />
      <path className="rd-scales-draw" d="M50 18 V78" />
      <path className="rd-scales-draw rd-scales-d3" d="M34 86 H66 M42 78 H58" />
      <g className="rd-scales-beam">
        <path className="rd-scales-draw rd-scales-d2" d="M14 26 H86" />
      </g>
      <g className="rd-scales-pan-l">
        <path className="rd-scales-draw rd-scales-d3" d="M16 26 L7 46 M16 26 L25 46" />
        <path className="rd-scales-draw rd-scales-d4" d="M4 46 Q16 58 28 46 Z" />
      </g>
      <g className="rd-scales-pan-r">
        <path className="rd-scales-draw rd-scales-d3" d="M84 26 L75 46 M84 26 L93 46" />
        <path className="rd-scales-draw rd-scales-d4" d="M72 46 Q84 58 96 46 Z" />
      </g>
    </svg>
  );
}

export default ScalesAnimation;

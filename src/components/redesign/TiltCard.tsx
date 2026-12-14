import { useRef, useState, type PointerEvent, type ReactNode } from "react";

/**
 * TiltCard — 3D mouse-tilt + gold glare wrapper, ported from the demo's
 * `.tilt` cards (rotateX ±5.5°, rotateY ±6.5°, lift -5px, radial glare
 * following the cursor via --gx/--gy).
 *
 * Only active for fine pointers (mouse/trackpad) and disabled under
 * `prefers-reduced-motion`. The outer div provides the perspective; put
 * card styling (bg, border, padding, `.rd-card`) on the child or via
 * `innerClassName`.
 */
export interface TiltCardProps {
  children: ReactNode;
  /** Class for the perspective wrapper. */
  className?: string;
  /** Class for the tilting inner element. */
  innerClassName?: string;
  /** Max rotateY in degrees; rotateX peaks at ~0.85x that (demo: 6.5 / 5.5). Default 6.5. */
  max?: number;
}

export function TiltCard({ children, className = "", innerClassName = "", max = 6.5 }: TiltCardProps) {
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState<string>("");
  const [glare, setGlare] = useState<{ x: number; y: number; opacity: number }>({
    x: 50,
    y: 50,
    opacity: 0,
  });
  const [settling, setSettling] = useState(false);

  const enabled = (): boolean =>
    typeof window !== "undefined" &&
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled()) return;
    const el = innerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setSettling(false);
    setTransform(
      `rotateX(${(0.5 - y) * max * 1.69}deg) rotateY(${(x - 0.5) * max * 2}deg) translateY(-5px)`,
    );
    setGlare({ x: x * 100, y: y * 100, opacity: 1 });
  };

  const onPointerLeave = () => {
    setSettling(true);
    setTransform("");
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div className={`rd-tilt-wrap ${className}`}>
      <div
        ref={innerRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className={`rd-tilt ${innerClassName}`}
        style={{
          transform: transform || undefined,
          transition: settling
            ? "transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.45s"
            : undefined,
        }}
      >
        {children}
        <div
          aria-hidden="true"
          className="rd-tilt-glare"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(420px 260px at ${glare.x}% ${glare.y}%, rgba(219, 182, 113, 0.20), transparent 65%)`,
          }}
        />
      </div>
    </div>
  );
}

export default TiltCard;

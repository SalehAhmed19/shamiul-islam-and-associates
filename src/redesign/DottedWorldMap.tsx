import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

/**
 * DottedWorldMap — canvas port of the redesign demo's hero world map.
 *
 * Gold dotted continents (coarse lon/lat polygons, same data as the demo),
 * Bangladesh highlighted brighter, dashed arcs from Dhaka to
 * London / Dubai / New York / Sydney with a travelling glow dot,
 * pulsing city markers with labels, and subtle mouse parallax.
 *
 * Usage: place inside a `relative` parent (e.g. the hero section). The
 * canvas fills the parent (`absolute inset-0`), is `pointer-events-none`,
 * and listens for parallax on the parent element, so hero content above it
 * stays fully clickable. Pair with a gradient shade overlay above the
 * canvas for text contrast (see `.rd-hero-shade` in redesign.css).
 *
 * - Responsive: ResizeObserver on the parent, DPR capped at 1.6.
 * - Pauses when off-screen (IntersectionObserver) or tab hidden.
 * - `prefers-reduced-motion`: draws one static frame, no parallax/pulse.
 * - City labels follow the i18n language (bn / en).
 */

type LonLat = readonly [number, number];

/** Coarse continent outlines as [lon, lat] polygons — verbatim from demo. */
const LAND: readonly (readonly LonLat[])[] = [
  [[-168, 66], [-140, 70], [-125, 71], [-110, 68], [-95, 69], [-85, 66], [-80, 73], [-72, 70], [-65, 62], [-55, 52], [-65, 45], [-70, 42], [-74, 39], [-76, 35], [-80, 32], [-81, 26], [-84, 30], [-89, 30], [-94, 29], [-97, 26], [-97, 22], [-94, 18], [-90, 21], [-87, 21], [-88, 16], [-83, 9], [-79, 9], [-83, 15], [-90, 14], [-95, 16], [-105, 20], [-110, 24], [-114, 29], [-117, 33], [-122, 37], [-124, 46], [-130, 55], [-150, 60], [-165, 60]],
  [[-45, 60], [-30, 68], [-22, 70], [-25, 76], [-40, 80], [-55, 76], [-53, 66]],
  [[-79, 9], [-72, 12], [-64, 10], [-52, 5], [-44, -3], [-35, -8], [-39, -15], [-40, -22], [-48, -26], [-52, -33], [-58, -39], [-62, -41], [-65, -45], [-67, -50], [-68, -55], [-71, -54], [-73, -44], [-73, -37], [-71, -30], [-70, -20], [-70, -18], [-75, -15], [-77, -12], [-80, -5], [-80, 1], [-77, 4]],
  [[-6, 35], [10, 37], [11, 34], [20, 32], [30, 31], [32, 31], [34, 28], [35, 24], [38, 22], [40, 15], [43, 12], [48, 11], [51, 12], [48, 5], [42, -2], [40, -10], [39, -18], [36, -22], [33, -26], [28, -33], [20, -35], [17, -32], [14, -22], [12, -15], [13, -10], [9, -1], [9, 4], [4, 6], [-2, 5], [-8, 5], [-13, 8], [-17, 15], [-17, 21], [-15, 25], [-10, 31]],
  [[-9, 37], [-6, 36], [-2, 37], [0, 39], [3, 42], [7, 44], [10, 44], [13, 45], [14, 42], [18, 40], [19, 42], [21, 40], [23, 36], [24, 38], [26, 40], [27, 37], [30, 36], [36, 36], [36, 33], [34, 28], [39, 21], [43, 12], [45, 12], [52, 15], [55, 17], [59, 22], [57, 26], [52, 26], [50, 29], [48, 30], [51, 28], [57, 27], [61, 25], [66, 25], [68, 23], [72, 20], [73, 16], [76, 10], [77, 8], [80, 10], [80, 15], [84, 18], [88, 21], [91, 22], [92, 21], [92, 16], [94, 17], [95, 16], [98, 13], [99, 9], [100, 6], [103, 1], [104, 4], [102, 12], [101, 13], [103, 13], [105, 9], [107, 11], [109, 13], [109, 16], [106, 20], [108, 21], [110, 20], [114, 22], [118, 25], [120, 27], [122, 30], [120, 34], [122, 37], [126, 38], [126, 41], [130, 42], [132, 43], [135, 45], [138, 46], [140, 48], [142, 50], [142, 54], [140, 56], [142, 59], [150, 60], [156, 52], [160, 55], [162, 60], [170, 66], [178, 65], [178, 69], [160, 70], [140, 72], [120, 73], [105, 77], [90, 75], [75, 72], [60, 69], [45, 68], [35, 67], [32, 70], [25, 71], [18, 69], [12, 65], [5, 60], [5, 58], [8, 57], [10, 57], [18, 56], [12, 54], [8, 54], [5, 53], [2, 51], [0, 50], [-2, 49], [-5, 48], [-2, 44], [-9, 43]],
  [[-5, 50], [-3, 53], [-5, 56], [-3, 58], [-1, 55], [1, 52], [0, 50]],
  [[130, 31], [133, 34], [137, 35], [140, 36], [141, 40], [142, 44], [140, 42], [139, 38], [136, 35], [132, 33]],
  [[95, 5], [100, 0], [104, -3], [106, -6], [102, -4], [97, 2]],
  [[109, 1], [113, 4], [117, 6], [119, 1], [117, -3], [112, -3]],
  [[131, -1], [136, -2], [141, -3], [146, -6], [150, -9], [147, -9], [142, -8], [137, -7], [132, -4]],
  [[120, 18], [122, 16], [121, 13], [122, 10], [120, 13]],
  [[113, -22], [114, -28], [115, -34], [118, -35], [124, -33], [130, -32], [136, -35], [140, -38], [145, -38], [150, -37], [153, -30], [153, -25], [151, -24], [149, -20], [146, -19], [143, -15], [142, -11], [142, -17], [140, -18], [136, -15], [135, -12], [132, -11], [130, -13], [126, -14], [122, -17], [118, -20], [114, -21]],
  [[167, -46], [170, -44], [173, -42], [175, -38], [178, -37], [176, -40], [174, -42], [171, -45]],
  [[80, 10], [81, 9], [80, 7], [79, 9]],
  [[43, -12], [47, -14], [50, -16], [47, -24], [45, -25], [44, -18]],
];

function inPoly(x: number, y: number, poly: readonly LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (!a || !b) continue;
    const [xi, yi] = a;
    const [xj, yj] = b;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

interface Dot {
  lon: number;
  lat: number;
  phase: number;
  twinkle: number;
}

/** Precomputed once at module load (same grid step as the demo: 2.1°). */
const DOTS: Dot[] = (() => {
  const dots: Dot[] = [];
  for (let lon = -172; lon <= 180; lon += 2.1) {
    for (let lat = 78; lat >= -56; lat -= 2.1) {
      if (LAND.some((poly) => inPoly(lon, lat, poly))) {
        dots.push({
          lon,
          lat,
          phase: Math.random() * Math.PI * 2,
          twinkle: 0.6 + Math.random() * 1.4,
        });
      }
    }
  }
  return dots;
})();

interface City {
  bn: string;
  en: string;
  lon: number;
  lat: number;
  home?: boolean;
}

const CITIES: readonly City[] = [
  { bn: "ঢাকা", en: "Dhaka", lon: 90.4, lat: 23.8, home: true },
  { bn: "লন্ডন", en: "London", lon: -0.1, lat: 51.5 },
  { bn: "দুবাই", en: "Dubai", lon: 55.3, lat: 25.2 },
  { bn: "নিউ ইয়র্ক", en: "New York", lon: -74, lat: 40.7 },
  { bn: "সিডনি", en: "Sydney", lon: 151.2, lat: -33.9 },
];

const DHAKA = CITIES[0] as City;
const TAU = Math.PI * 2;

export interface DottedWorldMapProps {
  className?: string;
  /** Hide the city name labels (markers + arcs still drawn). */
  hideLabels?: boolean;
}

export function DottedWorldMap({ className = "", hideLabels = false }: DottedWorldMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { i18n } = useTranslation();
  const isBn = (i18n.language ?? "en").startsWith("bn");
  // Keep latest label language readable inside the rAF loop without
  // restarting the whole effect on language change.
  const isBnRef = useRef(isBn);
  isBnRef.current = isBn;
  const hideLabelsRef = useRef(hideLabels);
  hideLabelsRef.current = hideLabels;
  // Lets the language-switch effect redraw a static (reduced-motion) frame.
  const drawRef = useRef<((t: number) => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement ?? canvas;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let parX = 0;
    let parY = 0;
    let targetParX = 0;
    let targetParY = 0;
    let visible = true;
    let rafId = 0;
    let destroyed = false;

    const proj = (lon: number, lat: number): [number, number] => {
      // Map spans ~99% of the width, vertically centred-ish (demo values).
      const mapW = width * 0.99;
      const mapH = mapW * 0.44;
      const originX = width * 0.015 + parX;
      const originY = Math.max(6, (height - mapH) / 2 - height * 0.045) + parY;
      return [
        originX + ((lon + 172) / 352) * mapW,
        originY + ((80 - lat) / 142) * mapH,
      ];
    };

    const draw = (t: number) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      parX += (targetParX - parX) * 0.045;
      parY += (targetParY - parY) * 0.045;

      const [dhakaX, dhakaY] = proj(DHAKA.lon, DHAKA.lat);

      // Dotted continents; dots near Bangladesh burn brighter/larger.
      for (const dot of DOTS) {
        const [x, y] = proj(dot.lon, dot.lat);
        if (x < -6 || x > width + 6 || y < -6 || y > height + 6) continue;
        const nearBd = Math.hypot(dot.lon - DHAKA.lon, dot.lat - DHAKA.lat) < 7;
        const tw = reduced
          ? 0.75
          : 0.45 + 0.55 * Math.abs(Math.sin(t * 0.0011 * dot.twinkle + dot.phase));
        ctx.beginPath();
        ctx.arc(x, y, nearBd ? 2.3 : 1.55, 0, TAU);
        ctx.fillStyle = nearBd
          ? `rgba(240, 215, 154, ${0.55 + 0.45 * tw})`
          : `rgba(219, 182, 113, ${0.16 + 0.5 * tw})`;
        ctx.fill();
      }

      // Dashed arcs Dhaka -> each city, with a travelling glow dot.
      CITIES.slice(1).forEach((city, ci) => {
        const [x2, y2] = proj(city.lon, city.lat);
        const midX = (dhakaX + x2) / 2;
        const midY =
          Math.min(dhakaY, y2) - Math.hypot(x2 - dhakaX, y2 - dhakaY) * 0.24 - 18;
        ctx.beginPath();
        ctx.moveTo(dhakaX, dhakaY);
        ctx.quadraticCurveTo(midX, midY, x2, y2);
        ctx.strokeStyle = "rgba(219, 182, 113, 0.42)";
        ctx.lineWidth = 1.3;
        ctx.setLineDash([5, 6]);
        ctx.lineDashOffset = reduced ? 0 : -t * 0.02;
        ctx.stroke();
        ctx.setLineDash([]);

        if (!reduced) {
          const p = (t * 0.00013 + ci * 0.27) % 1;
          const q = 1 - p;
          const px = q * q * dhakaX + 2 * q * p * midX + p * p * x2;
          const py = q * q * dhakaY + 2 * q * p * midY + p * p * y2;
          const glow = ctx.createRadialGradient(px, py, 0, px, py, 13);
          glow.addColorStop(0, "rgba(255, 236, 190, 0.95)");
          glow.addColorStop(1, "rgba(219, 182, 113, 0)");
          ctx.beginPath();
          ctx.arc(px, py, 13, 0, TAU);
          ctx.fillStyle = glow;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(px, py, 2.6, 0, TAU);
          ctx.fillStyle = "#fff3d6";
          ctx.fill();
        }
      });

      // City markers: pulse ring + core + halo ring + label.
      ctx.font = '600 13px "Hind Siliguri", "Anek Bangla", sans-serif';
      ctx.textAlign = "center";
      for (const city of CITIES) {
        const [x, y] = proj(city.lon, city.lat);
        if (!reduced) {
          const rr = 6 + ((t * 0.014) % 16);
          ctx.beginPath();
          ctx.arc(x, y, rr, 0, TAU);
          ctx.strokeStyle = `rgba(219, 182, 113, ${Math.max(0, 0.55 - rr * 0.03)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(x, y, city.home ? 4.6 : 3.4, 0, TAU);
        ctx.fillStyle = city.home ? "#f0d79a" : "#ffffff";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, city.home ? 8 : 6, 0, TAU);
        ctx.strokeStyle = "rgba(219, 182, 113, 0.8)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        if (!hideLabelsRef.current) {
          ctx.fillStyle = "rgba(240, 225, 190, 0.95)";
          ctx.fillText(isBnRef.current ? city.bn : city.en, x, y - 15);
        }
      }
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(1200);
    };

    const loop = (t: number) => {
      if (destroyed) return;
      if (visible && !document.hidden) draw(t);
      rafId = window.requestAnimationFrame(loop);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (reduced) return;
      const rect = parent.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetParX = ((event.clientX - rect.left) / rect.width - 0.5) * -16;
      targetParY = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
    };
    const onPointerLeave = () => {
      targetParX = 0;
      targetParY = 0;
    };

    drawRef.current = draw;
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(parent);
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(parent);
    parent.addEventListener("pointermove", onPointerMove);
    parent.addEventListener("pointerleave", onPointerLeave);

    if (reduced) {
      draw(1200);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      destroyed = true;
      drawRef.current = null;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      parent.removeEventListener("pointermove", onPointerMove);
      parent.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  // Redraw labels immediately on language switch when motion is reduced
  // (the animated loop picks the new language up on its next frame anyway).
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    drawRef.current?.(1200);
  }, [isBn, hideLabels]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}

export default DottedWorldMap;

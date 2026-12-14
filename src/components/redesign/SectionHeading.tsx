import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/**
 * SectionHeading — consistent eyebrow (kicker) + title + subtitle block,
 * matching the demo's `.sec-head` / `.kicker` treatment: gold rule(s),
 * Anek Bangla 800 title, muted subtitle.
 *
 * `dark` switches text colours for navy sections. Wrap is animated with
 * Reveal; pass `animate={false}` to render statically (e.g. above the fold).
 */
export interface SectionHeadingProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "left" | "center";
  /** Light text for dark/navy section backgrounds. */
  dark?: boolean;
  className?: string;
  animate?: boolean;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  dark = false,
  className = "",
  animate = true,
}: SectionHeadingProps) {
  const centered = align === "center";

  const content = (
    <div
      className={`rd-sec-head ${centered ? "rd-sec-head--center" : ""} ${
        dark ? "rd-sec-head--dark" : ""
      } ${className}`}
    >
      {eyebrow ? <div className="rd-kicker">{eyebrow}</div> : null}
      <h2 className="rd-sec-title">{title}</h2>
      {subtitle ? <p className="rd-sec-subtitle">{subtitle}</p> : null}
    </div>
  );

  return animate ? <Reveal>{content}</Reveal> : content;
}

export default SectionHeading;

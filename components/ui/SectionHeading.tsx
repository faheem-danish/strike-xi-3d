/**
 * Section heading primitive (TASK-024) — condensed uppercase display
 * line with a monospaced kicker above. Server component.
 */

export interface SectionHeadingProps {
  kicker: string;
  title: string;
  /** Allow \n in title to break lines. */
  align?: "left" | "center";
  className?: string;
  id?: string;
}

export default function SectionHeading({
  kicker,
  title,
  align = "left",
  className = "",
  id,
}: SectionHeadingProps) {
  const lines = title.split("\n");
  return (
    <div
      className={`${align === "center" ? "text-center mx-auto" : "text-left"} ${className}`}
    >
      <p className="type-annotation mb-4 flex items-center gap-3">
        <span className="inline-block h-px w-8 bg-lime" aria-hidden />
        {kicker}
      </p>
      <h2 id={id} className="type-display text-5xl sm:text-6xl lg:text-7xl">
        {lines.map((line, i) => (
          <span key={i} className="block">
            {line}
          </span>
        ))}
      </h2>
    </div>
  );
}
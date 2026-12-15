/**
 * Technical annotation primitive (TASK-024, §6.6-3) — monospaced label
 * used across the reveal sequence and viewer hotspots. Server component;
 * opacity is controlled by the parent (motion consumers).
 */

export interface TechnicalAnnotationProps {
  label: string;
  detail?: string;
  positioning?: "overlay" | "stacked";
  className?: string;
  style?: React.CSSProperties;
}

export default function TechnicalAnnotation({
  label,
  detail,
  positioning = "stacked",
  className = "",
  style,
}: TechnicalAnnotationProps) {
  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      style={style}
      data-positioning={positioning}
    >
      <p className="type-annotation text-lime">{label}</p>
      {detail ? (
        <p className="mt-2 max-w-[26ch] text-sm leading-relaxed text-offwhite/70">
          {detail}
        </p>
      ) : null}
    </div>
  );
}
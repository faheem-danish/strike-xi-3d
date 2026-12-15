/**
 * STRIKE XI — hotspot marker (TASK-036, §6.6-3).
 * Lime crosshair dot with a mono label. The parent (ref'd) element is
 * positioned per frame by useHotspotProjection; pointer events stay
 * disabled so the orbit interaction beneath is never obstructed.
 */

export interface HotspotProps {
  label: string;
}

export default function Hotspot({ label }: HotspotProps) {
  return (
    <>
      {/* Crosshair dot centred on the projected anchor point. */}
      <span
        aria-hidden
        className="absolute left-0 top-0 block h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-lime bg-obsidian/70"
      />
      <span
        aria-hidden
        className="absolute left-0 top-0 block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-lime/40"
      />
      <p className="type-annotation absolute left-0 top-0 mt-3 -translate-x-1/2 whitespace-nowrap text-lime">
        {label}
      </p>
    </>
  );
}
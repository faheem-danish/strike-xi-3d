/**
 * STRIKE XI — collection tile (TASK-037, §6.6-2).
 * Asymmetric editorial card: original SVG artwork, mono index + code,
 * title, description. Purely presentational — no commerce (REQ-COL-03).
 */

import type {
  CollectionItem as CollectionItemData,
} from "@/lib/content";

export interface CollectionItemProps {
  item: CollectionItemData;
  index: number;
  className?: string;
}

export default function CollectionItem({
  item,
  index,
  className = "",
}: CollectionItemProps) {
  return (
    <article
      data-collection-tile
      data-testid={`collection-${item.id}`}
      className={`group relative overflow-hidden border border-offwhite/10 bg-charcoal/40 transition-colors duration-500 hover:border-lime/60 ${className}`}
    >
      {/* Index + code */}
      <span className="type-annotation absolute left-4 top-4 z-10 text-lime">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="type-annotation absolute right-4 top-4 z-10">
        {item.code}
      </span>

      {/* Artwork */}
      <div className="relative aspect-[4/3] overflow-hidden p-8">
        <img
          src={item.art}
          alt={`Technical illustration — ${item.title}`}
          className="h-full w-full object-contain transition-transform duration-700 ease-cinematic group-hover:scale-[1.04]"
          loading="lazy"
        />
      </div>

      {/* Caption */}
      <div className="border-t border-offwhite/10 p-5 sm:p-6">
        <h3 className="type-display text-xl sm:text-2xl">{item.title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-offwhite/60">
          {item.description}
        </p>
      </div>
    </article>
  );
}
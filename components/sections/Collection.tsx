"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { collection, collectionItems } from "@/lib/content";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export default function Collection() {
  const [selected, setSelected] = useState(0);
  const reducedMotion = useReducedMotion();
  const item = collectionItems[selected]!;
  return (
    <section id="collection" data-testid="collection" className="campaign-collection paper" aria-labelledby="collection-heading">
      <div className="wrap">
        <header className="campaign-collection__heading">
          <div>
            <p className="campaign-eyebrow"><span />{collection.kicker}</p>
            <h2 className="type-display" id="collection-heading">{collection.title}</h2>
          </div>
          <p>{collection.intro}</p>
        </header>
        <div className="range">
          <div id="range-product" className="range__feature" aria-live="polite" aria-atomic="true">
            <div className="range__visual">
              <AnimatePresence initial={false}>
                <motion.div
                  key={item.id}
                  className={`range__image range__image--${item.id}`}
                  initial={reducedMotion ? false : { opacity: 0, clipPath: "inset(0 0 5% 0)" }}
                  animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.38 }}
                >
                  <Image src={item.art} alt={item.title} fill sizes="(max-width: 760px) 92vw, 62vw" />
                </motion.div>
              </AnimatePresence>
              <span className="range__code">{item.code}</span>
            </div>
            <div className="range__caption">
              <h3 className="type-display">{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </div>
          <ul className="range__index" aria-label={collection.categoriesLabel}>
            {collectionItems.map((product, index) => (
              <li key={product.id} data-testid={`collection-${product.id}`}>
                <button type="button" aria-controls="range-product" aria-pressed={index === selected} onClick={() => setSelected(index)}>
                  <span>{product.title}</span><ArrowRight size={19} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

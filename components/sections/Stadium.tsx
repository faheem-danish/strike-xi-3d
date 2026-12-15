"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { stadium } from "@/lib/content";

export default function Stadium() {
  const section = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  useGSAP(() => {
    if (reducedMotion) return;
    gsap.fromTo(".arena__image", { yPercent: -2.75 }, {
      yPercent: 2.75,
      ease: "none",
      scrollTrigger: { trigger: section.current, start: "top bottom", end: "bottom top", scrub: true },
    });
    gsap.from(".arena__line > span", {
      yPercent: 108,
      duration: 0.8,
      stagger: 0.11,
      ease: "power4.out",
      scrollTrigger: { trigger: section.current, start: "top 65%", once: true },
    });
  }, { scope: section, dependencies: [reducedMotion], revertOnUpdate: true });

  return (
    <section ref={section} data-testid="stadium" className="arena" aria-labelledby="stadium-heading">
      <div className="arena__image" aria-hidden="true">
        <Image src={stadium.art} alt="" fill sizes="100vw" />
      </div>
      <div className="arena__veil" aria-hidden="true" />
      <div className="arena__content wrap">
        <p className="campaign-eyebrow"><span />{stadium.kicker}</p>
        <h2 id="stadium-heading" className="type-display" aria-label={stadium.headline}>
          {stadium.lines.map((line) => <span className="arena__line" key={line}><span>{line}{" "}</span></span>)}
        </h2>
        <p>{stadium.supporting}</p>
      </div>
    </section>
  );
}

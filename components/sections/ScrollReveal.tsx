"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "@/lib/motion/gsap";
import { useProductExperience } from "@/components/sections/ProductExperience";
import { revealHeading, viewerHotspots, revealSteps } from "@/lib/content";
import { useSectionNav } from "@/hooks/useSectionNav";

export default function ScrollReveal() {
  const section = useRef<HTMLElement>(null);
  const activeIndex = useRef(0);
  const [active, setActive] = useState(0);
  const { setProgress, staticMode, annotationRefs } = useProductExperience();
  const navigate = useSectionNav();

  useGSAP(() => {
    if (staticMode) return;
    const state = { progress: 0 };

    gsap.to(state, {
      progress: 1,
      ease: "none",
      scrollTrigger: {
        trigger: section.current,
        start: "top bottom",
        end: "bottom bottom",
        scrub: 0.38,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        setProgress(state.progress);
        let next = 0;
        for (let i = 1; i < revealSteps.length; i++) {
          if (state.progress >= revealSteps[i]!.at) next = i;
        }
        if (next !== activeIndex.current) {
          activeIndex.current = next;
          setActive(next);
        }
      },
    });
  }, { scope: section, dependencies: [staticMode, setProgress], revertOnUpdate: true });

  const step = revealSteps[staticMode ? 0 : active]!;
  return (
    <section id="equipment" ref={section} data-testid="scroll-reveal" data-static={staticMode}
      className="craft" aria-labelledby="craft-heading">
      <div className="craft__backdrop" aria-hidden="true" />
      <div className="craft__frame">
        <div className="craft__poster" aria-hidden="true">
          <Image src={revealHeading.poster} alt="" fill sizes="(max-width: 700px) 100vw, 50vw" />
        </div>
        <div className="craft__copy wrap">
          <p className="campaign-eyebrow"><span />{revealHeading.kicker}</p>
          <h2 className="type-display" id="craft-heading">{revealHeading.title}</h2>
          <div className="craft__chapter" key={step.title}>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
          <a className="campaign-link" href="#inspection" onClick={(event) => {
            event.preventDefault();
            navigate("inspection");
          }}>
            {revealHeading.inspectLabel}<ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
        <div className="craft__annotations" aria-hidden="true">
          {viewerHotspots.map(({id,label}) => (
            <div key={id} className={`craft__annotation craft__annotation--${id}`} ref={(node) => {
              annotationRefs.current[id] = node;
            }}>
              <i />{label}
            </div>
          ))}
        </div>
        {!staticMode && (
          <div className="craft__rail" aria-hidden="true">
            {revealSteps.map((item, index) => <span key={item.title} data-active={active === index} />)}
          </div>
        )}
      </div>
    </section>
  );
}

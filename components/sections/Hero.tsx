"use client";

import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { hero } from "@/lib/content";
import { useSectionNav } from "@/hooks/useSectionNav";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import MagneticButton from "@/components/ui/MagneticButton";

export default function Hero() {
  const scope = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const navigate = useSectionNav();

  useGSAP(() => {
    if (reducedMotion) return;
    const timeline = gsap.timeline({ defaults: { ease: "power4.out" } });
    timeline
      .from(".campaign-hero__image", { scale: 1.09, yPercent: 3, duration: 1.55 }, 0)
      .from(".campaign-hero__line > span", { yPercent: 106, stagger: 0.12, duration: 0.94 }, 0.14)
      .from(".campaign-hero__intro", { opacity: 0, y: 12, duration: 0.62 }, 0.49);

    if (!window.matchMedia("(pointer: fine)").matches) return;
    const x = gsap.quickTo(".campaign-hero__media", "x", { duration: 0.9, ease: "power3.out" });
    const y = gsap.quickTo(".campaign-hero__media", "y", { duration: 0.9, ease: "power3.out" });
    const section = scope.current;
    const move = (event: PointerEvent) => {
      const rect = section?.getBoundingClientRect();
      if (!rect) return;
      x(((event.clientX - rect.left) / rect.width - 0.5) * 10);
      y(((event.clientY - rect.top) / rect.height - 0.5) * 8);
    };
    const reset = () => { x(0); y(0); };
    section?.addEventListener("pointermove", move, { passive: true });
    section?.addEventListener("pointerleave", reset);
    return () => {
      section?.removeEventListener("pointermove", move);
      section?.removeEventListener("pointerleave", reset);
    };
  }, { scope, dependencies: [reducedMotion], revertOnUpdate: true });

  const [first, second] = hero.headline.split(" THE ");
  return (
    <section id="home" data-testid="hero" ref={scope} className="campaign-hero" aria-labelledby="hero-heading">
      <div className="campaign-hero__art" aria-hidden="true">
        <picture className="campaign-hero__media">
          <source media="(max-width: 700px)" srcSet={hero.mobileArt} />
          {/* A native picture selects a distinct portrait crop before first paint. */}
          <img className="campaign-hero__image" src={hero.art} alt="" fetchPriority="high" width={1536} height={1024} />
        </picture>
      </div>
      <div className="campaign-hero__heading wrap">
        <p className="campaign-eyebrow"><span />{hero.eyebrow}</p>
        <h1 className="campaign-hero__title type-display" id="hero-heading" aria-label={hero.headline}>
          <span className="campaign-hero__line"><span>{first} THE{" "}</span></span>
          <span className="campaign-hero__line"><span>{second?.slice(0, -1)}<b>.</b></span></span>
        </h1>
      </div>
      <div className="campaign-hero__intro wrap">
        <p>{hero.supporting}</p>
        <div className="campaign-hero__actions">
          <MagneticButton target={hero.primaryCta.target} className="campaign-button">
            {hero.primaryCta.label}
          </MagneticButton>
          <a className="campaign-link" href={`#${hero.secondaryCta.target}`} onClick={(event) => {
            event.preventDefault();
            navigate(hero.secondaryCta.target);
          }}>
            {hero.secondaryCta.label}<ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      </div>
      <div className="campaign-hero__footer">
        <a href="#equipment" onClick={(event) => { event.preventDefault(); navigate("equipment"); }}>
          <ArrowDown size={17} aria-hidden />{hero.scrollLabel}
        </a>
        <p>{hero.productLabel}</p>
      </div>
    </section>
  );
}

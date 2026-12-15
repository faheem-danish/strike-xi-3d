import MagneticButton from "@/components/ui/MagneticButton";
import { closing } from "@/lib/content";

export default function FinalCTA() {
  return (
    <section id="contact" data-testid="final-cta" className="campaign-close" aria-labelledby="close-heading">
      <div className="wrap campaign-close__inner">
        <h2 id="close-heading" className="type-display">{closing.headline}</h2>
        <MagneticButton target={closing.cta.target} className="campaign-button campaign-button--inverse">
          {closing.cta.label}
        </MagneticButton>
      </div>
    </section>
  );
}

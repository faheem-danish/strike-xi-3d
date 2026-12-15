import Hero from "@/components/sections/Hero";
import ScrollReveal from "@/components/sections/ScrollReveal";
import Collection from "@/components/sections/Collection";
import Viewer from "@/components/sections/Viewer";
import Stadium from "@/components/sections/Stadium";
import BrandStory from "@/components/sections/BrandStory";
import FinalCTA from "@/components/sections/FinalCTA";
import ProductExperience from "@/components/sections/ProductExperience";

/**
 * STRIKE XI — single-page composition (TASK-023).
 * Ten sections, five in-page anchors (home, equipment, collection,
 * story, contact). No routing — one cinematic scroll experience.
 */
export default function Page() {
  return (
    <>
      <ProductExperience>
        <Hero />
        <ScrollReveal />
      </ProductExperience>
      <Collection />
      <Viewer />
      <Stadium />
      <BrandStory />
      <FinalCTA />
    </>
  );
}

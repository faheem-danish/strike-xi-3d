import Image from "next/image";
import { story } from "@/lib/content";

export default function BrandStory() {
  return (
    <section id="story" data-testid="story" className="campaign-story paper" aria-labelledby="story-heading">
      <div className="wrap campaign-story__grid">
        <div className="campaign-story__art">
          <Image src={story.art} alt={story.artAlt} fill sizes="(max-width: 760px) 92vw, 57vw" />
        </div>
        <div className="campaign-story__copy">
          <p className="campaign-eyebrow"><span />{story.kicker}</p>
          <h2 id="story-heading" className="type-display">{story.headline}</h2>
          {story.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </section>
  );
}

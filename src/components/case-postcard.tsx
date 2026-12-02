import Image from "next/image";
import { LightboxHit } from "@/components/artifact-lightbox";
import type { CasePostcard as CasePostcardData } from "@/content/cases";

export function CasePostcard({
  card,
  side,
  eager = false,
  lightboxIndex = -1,
}: {
  card: CasePostcardData;
  side: "left" | "right";
  eager?: boolean;
  lightboxIndex?: number;
}) {
  const tilt = card.tilt ?? (side === "left" ? -1.6 : 1.8);

  return (
    <figure
      className={`pc ${side}`}
      style={{ transform: `rotate(${tilt}deg)` }}
    >
      <div className="post">
        <div className="post__media">
          <LightboxHit index={lightboxIndex}>
            <Image
              src={card.src}
              alt={card.alt}
              fill
              sizes="(max-width: 600px) 100vw, 640px"
              preload={eager}
            />
          </LightboxHit>
        </div>
        <figcaption>{card.caption}</figcaption>
      </div>
    </figure>
  );
}

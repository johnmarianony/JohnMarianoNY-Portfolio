import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CasePostcard } from "@/components/case-postcard";
import { CaseOutline } from "@/components/case-outline";
import { LightboxHit, LightboxProvider } from "@/components/artifact-lightbox";
import { MetricBlocks, OutcomeList } from "@/components/metric-blocks";
import { NextCaseCard } from "@/components/next-case-card";
import { ProcessLoop } from "@/components/process-loop";
import { StatBlocks } from "@/components/stat-blocks";
import {
  getAllCases,
  getCaseBySlug,
  getCaseNeighbors,
  processSteps,
  type CaseArtifact,
  type CasePostcard as CasePostcardData,
} from "@/content/cases";
import { site } from "@/content/site";

type Props = { params: Promise<{ slug: string }> };

function paragraphs(copy: string) {
  return copy
    .split(/\n\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

function CaseBeats({
  problem,
  opportunity,
  constraint,
}: {
  problem?: string;
  opportunity?: string;
  constraint?: string;
}) {
  const beats = [
    problem ? { label: "Problem", copy: problem } : null,
    opportunity ? { label: "Opportunity", copy: opportunity } : null,
    constraint ? { label: "Constraint", copy: constraint } : null,
  ].filter((beat): beat is { label: string; copy: string } => beat !== null);

  if (beats.length === 0) return null;

  return (
    <div className="beats">
      {beats.map((beat, index) => (
        <div key={beat.label} className="beat" id={beat.label.toLowerCase()} data-reveal>
          <h3>
            <em>{String(index + 1).padStart(2, "0")}</em>
            {beat.label}
          </h3>
          {paragraphs(beat.copy).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      ))}
    </div>
  );
}

function CaseFigure({
  art,
  layout,
  lightboxIndex,
}: {
  art: CaseArtifact;
  layout: "wall" | "stack" | "gallery";
  lightboxIndex: number;
}) {
  const image = (
    <LightboxHit index={lightboxIndex}>
      <Image
        src={art.src}
        alt={art.alt}
        width={art.width ?? (art.portrait ? 820 : 1600)}
        height={art.height ?? (art.portrait ? 1100 : 1000)}
        sizes={layout === "gallery" ? "(max-width: 600px) 100vw, 640px" : "(max-width: 600px) 100vw, 960px"}
        className="shot"
        style={{ width: "100%", height: "auto" }}
      />
    </LightboxHit>
  );
  if (layout === "gallery") {
    return (
      <figure data-reveal>
        <div className="frame">{image}</div>
        <figcaption>{art.caption}</figcaption>
      </figure>
    );
  }

  return (
    <figure className={layout === "wall" ? "fig wall" : "fig"} data-reveal>
      <div className="frame">{image}</div>
      <figcaption>{art.caption}</figcaption>
    </figure>
  );
}

function PostcardRun({
  cards,
  pair = false,
  eagerFirst = false,
  lightboxIndex,
}: {
  cards: CasePostcardData[];
  pair?: boolean;
  eagerFirst?: boolean;
  lightboxIndex: (src: string) => number;
}) {
  if (cards.length === 0) return null;

  if (!pair) {
    return cards.map((card, index) => (
      <CasePostcard
        key={card.src}
        card={card}
        side={index % 2 === 0 ? "left" : "right"}
        eager={eagerFirst && index === 0}
        lightboxIndex={lightboxIndex(card.src)}
      />
    ));
  }

  const nodes = [];
  for (let index = 0; index < cards.length; index += 2) {
    const left = cards[index];
    const right = cards[index + 1];
    if (!left) continue;
    if (!right) {
      nodes.push(
        <CasePostcard
          key={left.src}
          card={left}
          side={index % 2 === 0 ? "left" : "right"}
          lightboxIndex={lightboxIndex(left.src)}
        />,
      );
      continue;
    }
    nodes.push(
      <div className="pc-pair" key={left.src}>
        <CasePostcard
          card={left}
          side="left"
          eager={eagerFirst && index === 0}
          lightboxIndex={lightboxIndex(left.src)}
        />
        <CasePostcard card={right} side="right" lightboxIndex={lightboxIndex(right.src)} />
      </div>,
    );
  }
  return nodes;
}

export function generateStaticParams() {
  return getAllCases().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseBySlug(slug);
  if (!study) return { title: "Case study" };
  const path = `/work/${study.slug}`;
  return {
    title: study.title,
    description: study.summary,
    alternates: { canonical: path },
    openGraph: {
      title: study.title,
      description: study.summary,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: study.title,
      description: study.summary,
    },
  };
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const study = getCaseBySlug(slug);
  if (!study) notFound();

  const artifacts = study.artifacts ?? [];
  const postcards = study.postcards ?? [];
  const postcardLayout = postcards.some((card) => card.anchor === "outcome");
  const storyArtifacts = artifacts.filter((_, index) => postcardLayout || index > 0);
  const hero = postcardLayout ? undefined : artifacts[0];
  const challengeArts = storyArtifacts.filter((art) => art.slot === "challenge");
  const approachArts = storyArtifacts.filter((art) => art.slot === "approach");
  const outcomeArts = storyArtifacts.filter((art) => art.slot === "outcome");
  const constraintArts = storyArtifacts.filter((art) => art.slot === "constraint");
  const pairArts = storyArtifacts.filter((art) => art.slot === "pair");
  const galleryArts = storyArtifacts.filter(
    (art) =>
      art.slot !== "challenge" &&
      art.slot !== "approach" &&
      art.slot !== "outcome" &&
      art.slot !== "constraint" &&
      art.slot !== "pair",
  );
  const forAnchor = (anchor: CasePostcardData["anchor"]) =>
    postcards.filter((card) => card.anchor === anchor);
  const showContext =
    study.context.trim().length > 0 && study.context.trim() !== study.summary.trim();
  const shortTitle = study.title.split(":")[0]?.trim() || study.title;
  const { previous, next } = getCaseNeighbors(study.slug);
  const ordered = getAllCases();
  const nextCase = next ?? ordered[0];
  const hasStats = Boolean(study.stats?.length);
  const metrics = hasStats ? [] : (study.metrics ?? []);
  const cover = study.artifacts?.[0]?.src ?? study.thumb;
  const lightboxItems = [
    ...artifacts.map((art) => ({ src: art.src, alt: art.alt, caption: art.caption })),
    ...postcards.map((card) => ({ src: card.src, alt: card.alt, caption: card.caption })),
  ];
  const lightboxIndex = (src: string) => lightboxItems.findIndex((item) => item.src === src);
  const outline = [
    { id: "process", label: "How it moved" },
    ...(showContext ? [{ id: "context", label: "Context" }] : []),
    ...(study.problem ? [{ id: "problem", label: "Problem" }] : []),
    ...(study.opportunity ? [{ id: "opportunity", label: "Opportunity" }] : []),
    ...(study.constraint ? [{ id: "constraint", label: "Constraint" }] : []),
    { id: "approach", label: "Approach" },
    { id: "outcomes", label: "Outcomes" },
    { id: "reflection", label: "Reflection" },
  ];

  return (
    <LightboxProvider items={lightboxItems}>
    <div className="case-page">
      <header className="case-banner">
        {cover ? (
          <div className="case-banner__media" aria-hidden="true">
            <Image src={cover} alt="" fill sizes="100vw" className="case-banner__img" priority />
          </div>
        ) : null}
        <div className="case-banner__shade" aria-hidden="true" />
        <div className="wrap">
          <p className="crumb">
            <Link href="/work">Work</Link>
            {" / "}
            {study.client}
            {" / "}
            <b>{shortTitle}</b>
          </p>
          <p className="label">
            {study.client} · {study.sector}
          </p>
          <h1 className="serif">{study.title}</h1>
          {study.tags.length > 0 ? (
            <div className="chips">
              {study.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
          <p className="hook">{study.summary}</p>
          <div className="facts">
            <div>
              <p className="label">My role</p>
              <p>{study.role}</p>
            </div>
            <div>
              <p className="label">Outcome</p>
              <p>{study.proof}</p>
            </div>
            <div>
              <p className="label">{study.dates ? "Duration · Platform" : "Platform"}</p>
              <p className="m">
                {study.dates ? (
                  <>
                    {study.dates}
                    <br />
                  </>
                ) : null}
                {study.platforms.length > 0 ? study.platforms.join(" · ") : null}
                {study.clearance === "sterilized" ? (
                  <>
                    <br />
                    Public details sterilized for clearance
                  </>
                ) : null}
              </p>
            </div>
          </div>
        </div>
      </header>

      {hasStats && study.stats ? <StatBlocks stats={study.stats} /> : null}

      {metrics.length > 0 ? <MetricBlocks metrics={metrics} /> : null}

      <div className="wrap case-with-outline">
        <CaseOutline items={outline} />
        <div>
        <section className="moved" id="process" aria-label="How the work moved" data-reveal>
          <p className="label">How it moved</p>
          {processSteps.map((step, index) => (
            <div key={step.label} className="step">
              <em>{String(index + 1).padStart(2, "0")}</em>
              <div>
                <b>{step.label}</b>
                <span>{step.detail}</span>
              </div>
            </div>
          ))}
          <ProcessLoop slug={study.slug} />
        </section>

        <article className="article">
          <section id="context">
              <div className="col" data-reveal>
              <h2>Context</h2>
              {showContext
                ? paragraphs(study.context).map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))
                : null}
            </div>
            <CaseBeats
              problem={study.problem}
              opportunity={study.opportunity}
              constraint={study.constraint}
            />
            {constraintArts.map((art) => (
              <CaseFigure key={art.src} art={art} layout="stack" lightboxIndex={lightboxIndex(art.src)} />
            ))}
          </section>

          <PostcardRun cards={forAnchor("context")} eagerFirst lightboxIndex={lightboxIndex} />
          <PostcardRun cards={forAnchor("problem")} eagerFirst={forAnchor("context").length === 0} lightboxIndex={lightboxIndex} />

          {hero ? <CaseFigure art={hero} layout="stack" lightboxIndex={lightboxIndex(hero.src)} /> : null}
          {challengeArts.map((art) => (
            <CaseFigure key={art.src} art={art} layout="wall" lightboxIndex={lightboxIndex(art.src)} />
          ))}

          {study.pullQuote ? (
            <blockquote className="quote" data-reveal>
              <p>{study.pullQuote}</p>
            </blockquote>
          ) : null}

          <section className="col" id="approach" data-reveal>
            <h2>Approach</h2>
            <ol className="list">
              {study.approach.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>

          <PostcardRun cards={forAnchor("approach")} pair lightboxIndex={lightboxIndex} />
          {approachArts.map((art) => (
            <CaseFigure key={art.src} art={art} layout="stack" lightboxIndex={lightboxIndex(art.src)} />
          ))}
          {pairArts.length > 0 ? (
            <div className="fig-pair">
              {pairArts.map((art) => (
                <CaseFigure key={art.src} art={art} layout="stack" lightboxIndex={lightboxIndex(art.src)} />
              ))}
            </div>
          ) : null}

          <PostcardRun cards={forAnchor("outcome")} lightboxIndex={lightboxIndex} />
          {outcomeArts.map((art) => (
            <CaseFigure key={art.src} art={art} layout="stack" lightboxIndex={lightboxIndex(art.src)} />
          ))}

          <section className="col" id="outcomes" data-reveal>
            <h2>Outcomes</h2>
            <OutcomeList items={study.outcomes} />
          </section>

          {galleryArts.length > 0 ? (
            <>
              <div className="col gallery-head">
                <h2>Artifacts</h2>
              </div>
              <section
                className={`gallery${galleryArts.length === 1 ? " gallery--single" : ""}`}
                aria-label="Project artifacts"
              >
                {galleryArts.map((art) => (
                  <CaseFigure key={art.src} art={art} layout="gallery" lightboxIndex={lightboxIndex(art.src)} />
                ))}
              </section>
            </>
          ) : null}

          <section className="col" id="reflection" data-reveal>
            <h2>Reflection</h2>
            {paragraphs(study.reflection).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        </article>

        <section className="next-block">
          <div className="ask">
            <div>
              <p className="label">Next</p>
              <p>
                Want the deeper walkthrough or related artifacts? Email{" "}
                <a className="link" href={`mailto:${site.email}`}>
                  {site.email}
                </a>{" "}
                or{" "}
                <Link className="link" href="/contact">
                  use the contact page
                </Link>
                .
              </p>
            </div>
            <Link href="/work" className="btn ghost">
              ← All work
            </Link>
          </div>

          {previous ? (
            <nav className="nc" aria-label="More case studies">
              <Link href={`/work/${previous.slug}`}>
                {previous.thumb ? (
                  <span className="nc__media">
                    <Image src={previous.thumb} alt="" fill sizes="200px" />
                  </span>
                ) : null}
                <div>
                  <p className="label muted">← Previous</p>
                  <h3>{previous.title}</h3>
                  <span>{previous.proof}</span>
                </div>
              </Link>
            </nav>
          ) : null}
          {nextCase && nextCase.slug !== study.slug ? <NextCaseCard study={nextCase} /> : null}
        </section>
        </div>
      </div>
    </div>
    </LightboxProvider>
  );
}

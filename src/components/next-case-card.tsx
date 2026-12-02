import Image from "next/image";
import Link from "next/link";
import type { CaseStudy } from "@/content/cases";

export function NextCaseCard({ study }: { study: CaseStudy }) {
  return (
    <Link href={`/work/${study.slug}`} className="next-case">
      <div className="next-case__media">
        {study.thumb ? (
          <Image src={study.thumb} alt="" fill sizes="(max-width: 800px) 100vw, 960px" />
        ) : null}
        <span className="next-case__shade" aria-hidden="true" />
      </div>
      <div className="next-case__copy">
        <p className="label">Next case</p>
        <h2>{study.title}</h2>
      </div>
    </Link>
  );
}

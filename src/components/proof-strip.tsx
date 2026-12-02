const badges = [
  {
    label: "NN/g UX Certified",
    href: "https://www.nngroup.com/ux-certification/verify/",
  },
  { label: "TS/SCI cleared" },
  { label: "Siemens STAR-CCM+" },
  { label: "Adobe" },
] as const;

export function ProofStrip() {
  return (
    <section className="proof-strip" aria-label="Credentials">
      <ul>
        {badges.map((badge) => (
          <li key={badge.label}>
            {"href" in badge ? (
              <a href={badge.href} target="_blank" rel="noopener noreferrer">
                {badge.label}
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            ) : (
              badge.label
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

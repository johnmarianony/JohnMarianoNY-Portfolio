export type CasePostcard = {
  src: string;
  alt: string;
  caption: string;
  /**
   * Section the postcard should appear in, or immediately after.
   * "problem"  = after Context + CaseBeats
   * "approach" = inside Approach, after the bullets
   * "outcome"  = immediately before the Outcomes list
   * "context"  = after the Context paragraph, before CaseBeats
   */
  anchor: "context" | "problem" | "approach" | "outcome";
  width?: number;
  height?: number;
  /** Optional explicit tilt in degrees, e.g. -1.6 or 1.8. Alternate if omitted. */
  tilt?: number;
};

export type CaseArtifact = {
  src: string;
  alt: string;
  caption: string;
  /** Portrait screenshots (e.g. Facebook tab captures) */
  portrait?: boolean;
  /** Full board, so a 16:9 crop cannot cut the caption or the diagram. */
  board?: boolean;
  width?: number;
  height?: number;
  /**
   * Mid-story slot. Index 0 is the hero, unless the case uses an outcome
   * postcard and skips the in-page hero figure.
   * "pair" images render together after Approach.
   * "constraint" images render immediately after the Constraint beat.
   * Unset artifacts after the hero stay in the end gallery.
   */
  slot?: "challenge" | "approach" | "outcome" | "constraint" | "pair";
};

export type CaseMetric = {
  value: string;
  label: string;
};

export type CaseStat = {
  /** Numeric target for the count-up. */
  value: number;
  prefix?: string;
  suffix?: string;
  /**
   * If set, this is the final visible numeral (for ranges such as 20–25%).
   * Count up only when `display` is omitted.
   */
  display?: string;
  label: string;
  /** Optional 0–1 fill for a subtle progress ring or bar. Omit when it would be meaningless. */
  progress?: number;
};

export type CaseStudy = {
  slug: string;
  title: string;
  client: string;
  sector: string;
  role: string;
  dates: string;
  featured: boolean;
  order: number;
  proof: string;
  clearance: "public" | "sterilized" | "invite-only";
  platforms: string[];
  tags: string[];
  summary: string;
  /** Short card blurb (Wix-style 1–2 lines). Falls back to summary. */
  teaser?: string;
  dowAccent?: boolean;
  /** Sterilized artifact thumb under /images/cases/ */
  thumb?: string;
  /** Optional splash poster (taller / right-weighted) for FeaturedCase */
  posterThumb?: string;
  thumbAlt?: string;
  metrics?: CaseMetric[];
  /**
   * Animated mid-story results. When present, omit `metrics` so the same
   * numbers are not repeated in the static hero band.
   */
  stats?: CaseStat[];
  /** Story-beat postcards. Different chrome from `artifacts`. */
  postcards?: CasePostcard[];
  artifacts?: CaseArtifact[];
  pullQuote?: string;
  outcomes: string[];
  context: string;
  /** Labeled beats under Context. Omit when a case does not use this frame. */
  problem?: string;
  opportunity?: string;
  constraint?: string;
  approach: string[];
  reflection: string;
};

export const processSteps = [
  { label: "Discover", detail: "Pressure, users, and real constraints" },
  { label: "Align", detail: "Shared frames leadership can decide on" },
  { label: "Leave influence", detail: "Assets and judgment that outlast the sprint" },
] as const;

export const cases: CaseStudy[] = [
  {
    slug: "platform-migration-mvp",
    title: "Platform Migration MVP",
    client: "Federal client",
    sector: "Federal",
    role: "Lead designer and lead BA",
    dates: "",
    featured: true,
    order: 1,
    proof: "$820M, five-year contract",
    clearance: "sterilized",
    platforms: ["Platform migration", "MVP delivery"],
    tags: ["Requirements", "Delivery"],
    dowAccent: true,
    thumb: "/images/cases/platform-migration-mvp.jpg",
    thumbAlt:
      "Printed two-lane timeline on a conference table, with a leadership-demo milestone and a parallel redesign track.",
    teaser:
      "I joined a federal client engagement to migrate IT support, requests, and fulfillment from a legacy work-tracking tool to an enterprise IT service management platform, working as lead designer and lead BA on an out-of-the-box-first MVP that helped win an $820M, five-year contract.",
    summary:
      "For a federal client, I helped migrate IT support, requests, and fulfillment from a legacy work-tracking tool to an enterprise IT service management platform. I joined as lead designer and lead BA, kept the work close to out-of-the-box platform capabilities, adapted the portal to the platform vendor's own design system without missing a leadership demo, and helped the team deliver an MVP, plus reporting dashboards and SLAs beyond the original scope, that contributed to an $820M, five-year contract. I carried the work forward onto the main contract.",
    metrics: [
      { value: "$820M", label: "5\u2011year contract the MVP helped win" },
      { value: "Lead designer and lead BA", label: "Out-of-the-box ITSM MVP" },
    ],
    artifacts: [
      {
        src: "/images/cases/artifacts/platform-migration-mvp-artifact.webp",
        alt: "Printed two-lane timeline on a conference table, with a leadership-demo milestone on the first track and a parallel redesign track.",
        caption:
          "Two tracks: finish the approved design for the leadership demo, and redesign to the vendor's design system in parallel.",
        width: 2400,
        height: 1350,
      },
      {
        src: "/images/cases/artifacts/mvp-portal-a-ootb.webp",
        alt: "Desktop homepage mockup of an IT service portal in a one-column official layout, with a hero search, task tiles including an IT Support Form, a Catalog section, and a Knowledge Center list.",
        caption: "First approved design: one column, out of the box.",
        width: 1600,
        height: 1787,
        slot: "pair",
      },
      {
        src: "/images/cases/artifacts/mvp-portal-b-redesign.webp",
        alt: "Desktop homepage mockup of an IT service portal in a two-column layout, with a large request headline and catalog on the left and a My Items panel of approvals and tracked requests on the right.",
        caption: "Redesign aligned to the vendor design system: two columns, with My Items.",
        width: 1600,
        height: 2216,
        slot: "pair",
      },
      {
        src: "/images/cases/artifacts/mvp-portal-b-redesign-dark.webp",
        alt: "Dark-theme desktop homepage mockup of the redesigned two-column IT service portal, with high-contrast text and status labels that do not rely on color alone.",
        caption: "Dark theme, 508-friendly variant of the redesigned homepage.",
        width: 1600,
        height: 2216,
        slot: "constraint",
      },
      {
        src: "/images/cases/artifacts/mvp-ootb-triage.webp",
        alt: "Printed triage sheet in a project folder, sorting standard platform paths from custom work that was avoided or deferred.",
        caption: "Out-of-the-box first: tickets, requests, and fulfillment on standard platform paths.",
        width: 2400,
        height: 1350,
        slot: "outcome",
      },
      {
        src: "/images/cases/artifacts/mvp-scope-beyond.webp",
        alt: "Printed scope sheet with reporting dashboards for ticket volume, request status, and fulfillment time, and SLA tracking for incidents and requests, marked beyond scope.",
        caption:
          "Reporting dashboards for ticket volume, request status, and fulfillment time, and SLA tracking for incidents and requests, stamped beyond the original scope.",
        width: 2400,
        height: 1350,
        slot: "outcome",
      },
      {
        src: "/images/cases/artifacts/mvp-sg-color-palette.webp",
        alt: "Style-guide board of an IT service portal color palette in light and dark, with token names and hex values.",
        caption: "Color palette for the redesigned portal, with light and dark tokens.",
        width: 1600,
        height: 1900,
      },
      {
        src: "/images/cases/artifacts/mvp-sg-component-states.webp",
        alt: "Style-guide board of buttons, inputs, tiles, chips, navigation links, and checkboxes in default, hover, focus, active, disabled, and error states.",
        caption: "Component states for buttons, inputs, tiles, and status chips.",
        width: 1600,
        height: 1491,
      },
      {
        src: "/images/cases/artifacts/mvp-sg-portal-workflows.webp",
        alt: "Style-guide board of three portal journeys, from the homepage to the IT Support Form, an approval, and a knowledge article.",
        caption: "Portal workflows: IT Support Form, approvals, and the Knowledge Center.",
        width: 1600,
        height: 1367,
      },
    ],
    pullQuote:
      "We hit every deadline, aligned the portal to the vendor's design system, and delivered more than the original scope.",
    outcomes: [
      "All deadlines were met, including the leadership demo and the start of development on the vendor design system",
      "The portal stayed close to out-of-the-box platform capabilities and was redesigned to the vendor's design system without dropping the first delivery",
      "We delivered dashboards and SLAs that gave leadership visibility into support performance from day one, beyond the original scope",
      "The work helped win an $820M, five-year contract",
      "I carried the work forward onto the main contract",
    ],
    context:
      "A federal client was moving IT support, requests, and fulfillment from a legacy work-tracking tool onto an enterprise IT service management platform. The portal had to use as much out-of-the-box functionality as possible. As the portal's scope came into focus, the team added a dedicated lead designer. I joined in that role, and as lead BA, to gather requirements and give the delivery team a design and a plan it could build from.",
    problem:
      "When I joined, access and onboarding timelines had left the schedule about three months behind the original plan. IT support, requests, and fulfillment still ran in the legacy work-tracking tool, and the new service management portal needed both a design lead and a BA close to the requirements. The risk was not a polished homepage. It was spending the remaining time on the wrong work, or customizing more than the platform required, before we had an approved design the team could develop.",
    opportunity:
      "Get an approved design into development, stay with out-of-the-box platform capabilities, and give leadership a demo of the portal's features on the date we had committed to. When the customer saw an opportunity to align with the platform vendor's own design system, we adapted: finish development on the first approved design so the demo could go ahead, and redesign the portal to that system so the next build could start on the heels of the demo. The MVP, and dashboards and SLAs that gave leadership visibility into support performance from day one, helped the team win an $820M, five-year contract. Public materials on that award include service desk capabilities, which is why a working IT support and request portal, delivered on time and close to the platform, mattered.",
    constraint:
      "Use as much out-of-the-box functionality on the enterprise IT service management platform as possible. Tickets, requests, and fulfillment had to land on standard platform paths, not a custom build. After the first design was approved and in development, we also needed to align the portal with the vendor's design system, and do that without slipping the leadership demo of the features already in flight. The portal used a dark theme and 508-friendly patterns so it would be ready for federal review.",
    approach: [
      "Joined as lead designer and lead BA, gathering requirements and shaping the portal so the team could close the gap in the plan",
      "Designed an out-of-the-box-first IT support, request, and fulfillment portal on the enterprise service management platform, and took it through initial approval into development",
      "When the customer saw an opportunity to align with the vendor's design system, I ran two tracks at once: complete development on the approved design for the leadership demo, and redesign the portal to that system so development could start right after the demo",
      "After we met the demo date, we also delivered reporting dashboards for ticket volume, request status, and fulfillment time, so leadership could see service health at a glance, and SLA definitions and tracking for incidents and requests, with response and resolution targets built into the platform. Neither was in the initial scope",
    ],
    reflection:
      "The work was not a single design pass. It was staying close to the platform, adapting when the customer wanted the vendor's design system, and still hitting the demo. The dashboards and SLAs, which gave leadership visibility into support performance from day one, were how we went past the original scope. I carried that work forward onto the main contract. At this scale, delivery is design work: keep the first commitment, make room for the better system, and leave the client with more than they asked for.",
  },
  {
    slug: "federal-portal-audit",
    title: "Secure Portal Audit: Federal Agency",
    client: "Federal Agency",
    sector: "Federal",
    role: "UX lead",
    dates: "",
    featured: true,
    order: 2,
    proof:
      "In eight weeks, we delivered findings, a redesign, and a two-year modernization roadmap.",
    clearance: "sterilized",
    platforms: ["Self-service portal"],
    tags: ["Research", "Service design"],
    thumb: "/images/cases/federal-portal-audit.jpg",
    thumbAlt:
      "Printed executive brief on a stone desk, a briefing-style opportunities-for-improvement cover from a secure portal audit, with no vendor names or official markings.",
    teaser:
      "I was the UX lead for an eight-week audit of a secure self-service portal that another team had already built on an enterprise service management platform, designed alongside an established call center model. I worked in tandem with my director on most of the work. We were brought in to audit the work and suggest improvements. My clearance gave me access to observe the call center, which was effective and, because of how it was set up, far more convenient than self-service, which made the portal hard to compete with. The customer and our larger team told us that call center costs were prohibitive. The portal buried several regularly used forms and touchpoints, which we elevated to the homepage. We recommended rebranding the portal, because its name had become associated with fulfillment delays. In those eight weeks we delivered an executive brief, a redesign of the homepage and four high-value interior pages, a recommended admin dashboard, a style guide, a detailed findings deck, and a two-year modernization roadmap. I also built an HTML prototype to walk through the navigation.",
    summary:
      "I was the UX lead for an eight-week audit of a secure self-service portal that another team had already built on an enterprise service management platform, designed alongside an established call center model. I worked in tandem with my director on most of the work. We were brought in to audit the work and suggest improvements. My clearance gave me access to observe the call center, which was effective and, because of how it was set up, far more convenient than self-service, which made the portal hard to compete with. The customer and our larger team told us that call center costs were prohibitive. The portal buried several regularly used forms and touchpoints, which we elevated to the homepage. We recommended rebranding the portal, because its name had become associated with fulfillment delays. In those eight weeks we delivered an executive brief, a redesign of the homepage and four high-value interior pages, a recommended admin dashboard, a style guide, a detailed findings deck, and a two-year modernization roadmap. I also built an HTML prototype to walk through the navigation.",
    metrics: [
      { value: "Eight weeks", label: "Audit, redesign, and recommendations" },
      { value: "Two-year roadmap", label: "A modernization roadmap we delivered" },
      {
        value: "Rebrand",
        label: "Recommended, because the name had become associated with fulfillment delays",
      },
    ],
    artifacts: [
      {
        src: "/images/cases/artifacts/federal-portal-audit-artifact.webp",
        alt: "Photoreal printed executive brief on a stone desk, a briefing-style cover with a BLUF line, numbered recommendations, a list of eight-week deliverables, and packed findings, with no vendor names, seals, or invented figures.",
        caption:
          "Executive brief, set as a briefing-style cover: opportunities for improvement from an eight-week audit, including a recommended rebrand, a fulfillment dashboard, and a two-year modernization roadmap.",
        width: 2400,
        height: 1350,
      },
      {
        src: "/images/cases/artifacts/federal-portal-audit-home.webp",
        alt: "Briefing slide of a customized homepage in a browser frame, with elevated fulfillment, catalog, status, and help tiles, illustrative knowledge article titles, plus interior screens for a fulfillment form with field states and a catalog of illustrative items, with numbered annotation notes, and no vendor names.",
        caption:
          "Homepage redesign, shown as device-framed screens with numbered callouts: regularly used forms elevated, illustrative knowledge article titles, and the fulfillment form and catalog as two of four high-value interior pages, with field states and item cards.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-portal-audit-dashboard.webp",
        alt: "Briefing slide of a recommended fulfillment dashboard with green, amber, and red status tiles, filters, a legend, an illustrative work queue of sample rows with owner roles and time remaining, and an illustrative breach sparkline labeled as not real volume, with no live ticket identifiers.",
        caption:
          "A recommended ops dashboard for tracking fulfillment: on time, nearing threshold, and breached, with filters, a legend, queue rows that include request type, owner role, SLA state, and time remaining, and an illustrative breach trend. Sample rows only, not a count of real requests.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-portal-audit-guide.webp",
        alt: "Briefing slide showing a recreated color token table, gradient tokens, a Section 508 contrast grid with computed ratios and pass or fail chips, type specimens, and component samples including buttons, alerts, and form field states, labeled illustrative, with no vendor logos.",
        caption:
          "Style guide as a visual token table, including gradient tokens for header, BLUF, and phase bars, plus a Section 508 contrast grid, typography specimens, and component samples for buttons, alerts, and form fields, recreated for this case, not the original system.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-portal-audit-channels.webp",
        alt: "Briefing slide comparing a three-step call center path with a six-step portal path, each station labeled with what we saw and a friction or advantage chip, plus findings and recommendation strips, stating the portal was designed alongside an established call center model, with no blame and no cost figures.",
        caption:
          "Call center and portal as two visual paths. Each step has a label, a short description, and a friction or advantage chip. A findings strip covers directives favoring the phone, response time as the deciding factor, buried forms, and costs flagged prohibitive by the customer, with no figures, plus a recommendation strip.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-portal-audit-prototype.webp",
        alt: "Briefing slide of a four-frame click-path walkthrough of an HTML prototype, with a drawn click path between recognizable mini-screens for a homepage, fulfillment form, catalog, and request status, labeled as a prototype I built, not a live system.",
        caption:
          "An HTML prototype I built, shown as a numbered click-path storyboard. Each frame is a recognizable mini-screen with a caption, from the elevated homepage into the fulfillment form and the catalog, then request status.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-portal-audit-roadmap.webp",
        alt: "Briefing slide of a Gantt-style two-year roadmap with three phase headers and swimlanes whose bars list named deliverables, plus dependency labels, milestone diamonds, and a decision-points row, qualitative only, with no volume figures or live system names.",
        caption:
          "A two-year modernization roadmap as a phased swimlane: Phase 1, Months 0 to 6, quick wins including elevate forms, rebrand, and homepage; Phase 2, Months 6 to 12, interior pages, admin dashboard, and style guide rollout; Phase 3, Months 12 to 24, structural modernization, with named deliverables, milestone diamonds, dependencies, and a decision-points row. No calendar dates.",
        width: 1600,
        height: 1166,
        slot: "outcome",
      },
    ],
    pullQuote:
      "The portal had to compete with a channel built to be convenient, so I observed the call center, where the work was actually happening.",
    outcomes: [
      "An executive brief on opportunities for improvement, and a detailed findings deck.",
      "A redesign of the homepage and four high-value interior pages, including the fulfillment form and the catalog, with regularly used forms and touchpoints elevated to the homepage.",
      "A recommended admin dashboard for tracking fulfillment status: on time, nearing threshold, and breached.",
      "A style guide with a Section 508 color grid, tokens, and typography, and a recommendation to rebrand the portal, because its name had become associated with fulfillment delays.",
      "A two-year modernization roadmap.",
      "An HTML prototype I built to walk through the navigation.",
    ],
    context:
      "A secure self-service portal had already been built on an enterprise service management platform, designed alongside an established call center model. We were brought in to audit that work and suggest improvements, in an eight-week engagement. I worked in tandem with my director on most of it.",
    problem:
      "The call center was effective. It had several directives that made it far more convenient than self-service, including how quickly it could respond to issues and incidents, which made the portal hard to compete with. The customer and our larger team told us that call center costs were prohibitive. The portal also buried several regularly used forms and touchpoints. The portal's name had become associated with fulfillment delays.",
    opportunity:
      "Elevate the regularly used forms and touchpoints to the homepage, so self-service could stand as a viable path, in a context where call center costs were prohibitive. Recommend a rebrand, so the portal was not held back by a name associated with fulfillment delays. Leave the agency with a redesign, a two-year modernization roadmap, and a clear picture of where the portal could improve.",
    constraint:
      "A cleared, secure portal already in use, designed alongside an established call center model. We could not name the platform vendor or the clearance level in this account. The call center's strength was a fact to design with, not a failure to blame. The eight-week window was real, and the two-year roadmap had to be something the agency could use after we left.",
    approach: [
      "I worked in tandem with my director on most of the work.",
      "My clearance gave me access to observe the call center, so I could understand why it was more convenient than self-service.",
      "We audited the portal and wrote a detailed findings deck, plus an executive brief on opportunities for improvement.",
      "We redesigned the homepage and four high-value interior pages, including the fulfillment form and the catalog, and we elevated regularly used forms and touchpoints to the homepage. The interior pages used out-of-the-box widgets. The homepage was a highly customized experience.",
      "We recommended an admin dashboard that tracked fulfillment status: on time, nearing threshold, and breached.",
      "We produced a style guide with a Section 508 compliance color grid, tokens, and typography, and we recommended rebranding the portal.",
      "I built an HTML prototype to walk through the navigation.",
      "We delivered a two-year modernization roadmap.",
    ],
    reflection:
      "The work was an audit of a portal that was already in place, designed alongside an established call center model, not a clean-slate design. I worked in tandem with my director on most of it. The call center was doing its job well, and that was why self-service was hard to choose, even as the customer and our larger team told us that call center costs were prohibitive. In eight weeks we could still leave a redesign, a style guide, a fulfillment dashboard recommendation, and a two-year modernization roadmap the agency could use. My clearance gave me access to observe the call center, and I built the HTML prototype so the navigation could be walked through, not only described.",
  },
  {
    slug: "federal-style-guide-constraints",
    title: "Constrained Platform Design: Federal Agency",
    client: "Federal Agency",
    sector: "Federal",
    role: "Lead designer",
    dates: "",
    featured: false,
    order: 7,
    proof: "A scalable style guide, reused wireframe templates, and a contract extension",
    clearance: "sterilized",
    platforms: ["Enterprise service management", "Low-code"],
    tags: ["Platform", "Mentorship"],
    thumb: "/images/cases/federal-style-guide-constraints.jpg",
    thumbAlt: "Printed style-guide structure with wireframe templates for later use.",
    teaser:
      "I designed a scalable style guide for a federal department to use across its programs, folding wireframes in as templates and aligning a public enterprise service management portal with internal low-code workflows.",
    summary:
      "For a federal department, I was lead designer on two programs. One was a public planning program with two tracks: a public portal on an enterprise service management platform, and internal low-code workflows moving off a legacy system. The other was a field operations program on the low-code side. I also guided design on a third program so all three shared one design language. I designed a scalable style guide for the department to use across its programs, with custom icons for the low-code work, 508-ready design tokens, and the wireframes folded in as templates for later use. The wireframes were reused, and the contract was extended.",
    metrics: [
      { value: "Style guide", label: "Designed to scale across programs" },
      { value: "Reused", label: "Wireframes kept as templates in the style guide" },
      { value: "Extended", label: "Contract extended on the strength of the work" },
    ],
    artifacts: [
      {
        src: "/images/cases/artifacts/constrained-platform-artifact.webp",
        alt: "Printed style-guide structure on a table, showing how wireframe templates sit inside a shared guide for more than one program.",
        caption:
          "A scalable style guide for the department, with wireframes kept as templates for later use.",
        width: 2400,
        height: 1350,
      },
      {
        src: "/images/cases/artifacts/federal-style-guide-constraints-icons.webp",
        alt: "Icon set for internal low-code workflows, grouped by Public planning program, Field operations program, and Partner program.",
        caption: "Custom icons for the low-code work, aligned to each program's mission and workflows.",
        width: 1600,
        height: 1100,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-style-guide-constraints-palette.webp",
        alt: "Style-guide board of a color palette and a computed 508 contrast grid, with pass and fail ratings shown as measured.",
        caption: "Color palette and 508 contrast grid for the shared style guide.",
        width: 1600,
        height: 1266,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-style-guide-constraints-tokens.webp",
        alt: "Token map showing shared color, type, space, radius, focus, and icon tokens across a public portal and internal low-code workflows.",
        caption:
          "Design tokens tying the enterprise service management portal and the internal low-code workflows together.",
        width: 1600,
        height: 1044,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-style-guide-constraints-programs.webp",
        alt: "Three program surfaces sharing one design language, labeled Public planning program, Field operations program, and Partner program, with no product or office names.",
        caption: "Three programs in one design language.",
        width: 1600,
        height: 1111,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/federal-style-guide-constraints-catalog.webp",
        alt: "Catalog sorting platform capabilities into native, workaround, and off-limits, tagged for the public portal, internal low-code, or both.",
        caption:
          "Native, workaround, and off-limits on the enterprise service management portal and the internal low-code workflows.",
        width: 1600,
        height: 1111,
        slot: "approach",
      },
    ],
    pullQuote:
      "I designed a scalable style guide the department could use across its programs, and I folded the wireframes in as templates.",
    outcomes: [
      "I designed a scalable style guide the department could use across its programs, with wireframes kept as templates",
      "Programs shared one design language, including custom icons and 508-ready tokens",
      "The native, workaround, and off-limits catalog kept design on work the platforms could support",
      "Junior designers were mentored in this constrained way of working",
      "Wireframes were reused, and the contract was extended",
    ],
    context:
      "A federal department needed its programs to feel like one system, even when they ran on different platforms. I joined as lead designer on two of those programs: a public planning program, with a public portal on an enterprise service management platform and internal low-code workflows moving off a legacy system, and a field operations program on the low-code side. 508 compliance was required, and the work had to stay close to what each platform could actually ship.",
    problem:
      "The programs needed to move quickly on platforms with real limits. Custom work the platforms could not support would have cost time we did not have, and a public portal and internal low-code workflows could not follow the exact same rules. Without a shared design language, each program risked looking and behaving like a separate product.",
    opportunity:
      "Make the platform edges clear, then build a design system the department could reuse. I cataloged what was native, what needed a workaround, and what was off-limits, and I designed a scalable style guide for use across programs, with design tokens, 508-ready patterns, and the wireframes kept as templates. Custom icons on the low-code side were aligned to each program's mission and workflows. A third program came into the same design language so the department saw one vision, not three.",
    constraint:
      "Stay inside what each platform could support. The public portal had to use the enterprise service management platform well. The internal work had to use low-code workflows well. 508 compliance was required on both. Design tokens tied the style guides together, including a second guide for the planning program's portal platform.",
    approach: [
      "Cataloged platform capabilities as native, workaround, or off-limits so design stayed on work the platforms could ship",
      "Designed a scalable style guide for the department to use across its programs, with 508-ready design tokens and the wireframes folded in as templates for later use",
      "Designed custom icons for the low-code side, aligned with each program's mission and workflows, and produced style guides for both programs, plus a second guide for the planning program's portal",
      "Brought a third program into the same design language so all three presented a unified vision",
      "Mentored junior designers and left a wireframe and style-guide system others could reuse",
    ],
    reflection:
      "The work was not a set of one-off screens. It was a style guide the department could keep using, with the wireframes inside it as templates, and a clear view of what each platform would and would not support. Constraint is the brief. Influence shows up in what gets reused after you leave, including a contract extended on the strength of that alignment.",
  },
  {
    slug: "total-experience-roadmap",
    title: "Total Experience Strategy: Federal Agency",
    client: "Federal Agency",
    sector: "Federal",
    role: "UX strategy lead",
    dates: "",
    featured: false,
    order: 8,
    proof:
      "Delivered a platform recommendation and a buyer's guide, and the agency chose to continue its audit before deciding.",
    clearance: "sterilized",
    platforms: ["Platform evaluation"],
    tags: ["Strategy", "Leadership"],
    thumb: "/images/cases/total-experience-roadmap.jpg",
    thumbAlt:
      "Printed recommendation memo on a desk, recommending Platform B after a screen of 10+ platforms narrowed to a top 3, with no vendor names.",
    teaser:
      "I led a two-stream effort for a federal agency: an audit of current applications and requirements, and an evaluation of licensed platforms and their competitors. I delivered a platform recommendation and a buyer's guide, and the agency chose to continue its audit to better understand its technology requirements before deciding.",
    summary:
      "For a federal agency, applications were licensed across units with no unified way of using them. Licenses were often specific to a unit, and different providers were sometimes licensed for tools whose use was essentially the same, including overlapping enterprise productivity and data platforms. The inauguration complicated approvals and accelerated our deadlines. I led a team of three, myself, another designer, and a business analyst, that ran two streams in tandem. One stream was an audit of the units: what they were using, what they were required to deliver or fulfill, and whom they needed approvals for or from. I also coordinated with a larger requirements gathering team that was auditing units for a separate effort, so we could pull their data into our work and share our data with theirs. The other stream identified a platform that could house the future solution. We evaluated currently licensed platforms and their competitors against requirements, including FedRAMP authorization, a roadmap to FedRAMP their AI features, cost per license, ease of use, and ease of integration with other applications, including through APIs. From that evaluation I pitched a buyer's guide that grew out of the audit of the different platforms, and the client received it well. I focused on identifying the platform while coordinating requirements collection from the audit, and I mentored my client point of contact to ease a bottleneck. I delivered a platform recommendation, and the agency chose to continue its audit to better understand its technology requirements before deciding.",
    metrics: [
      { value: "Two streams", label: "Audit and platform evaluation in tandem" },
      { value: "FedRAMP", label: "Authorization and an AI roadmap" },
      {
        value: "Recommendation",
        label: "Delivered; the agency continued its audit before deciding",
      },
    ],
    artifacts: [
      {
        src: "/images/cases/artifacts/total-experience-artifact.webp",
        alt: "Photoreal printed memo recommending Platform B after a screen of 10+ platforms narrowed to a top 3, with reasons, risks, next steps, and a compact illustrative comparison, and no vendor names or numeric scores.",
        caption:
          "Final recommendation: 10+ platforms screened, then a top 3 compared, with Platform B recommended. The agency continues its audit to better understand its technology requirements before deciding.",
        width: 2400,
        height: 1350,
      },
      {
        src: "/images/cases/artifacts/total-experience-roadmap-scorecard.webp",
        alt: "Comparison board with a longlist labeled 10+ platforms screened, a matrix of Platform A, Platform B, and Platform C, Platform B marked Recommended, and no numeric scores or vendor names.",
        caption:
          "10+ platforms screened, then narrowed to a top 3. Platform B is the recommendation. Illustrative marks, and names withheld.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/total-experience-roadmap-streams.webp",
        alt: "Briefing board of two workstreams in tandem, an audit stream and a platform evaluation stream that narrows 10+ platforms to a top 3 and a recommendation, including coordination with a larger requirements gathering team, with no real org names.",
        caption:
          "Two streams in tandem: an audit of use, requirements, and approvals, including a two-way data exchange with a larger requirements team, and a platform evaluation that screened 10+ platforms, compared a top 3, and fed a recommendation and a buyer's guide.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/total-experience-roadmap-requirements.webp",
        alt: "Requirements and approvals swimlane showing what units were using, what they had to deliver, whom they needed approvals from, and a data exchange with a larger requirements team, with no real agency, unit, or people names.",
        caption:
          "What units were using, what they had to deliver, and whom they needed approvals from or for, plus a two-way data exchange with a larger requirements gathering team on a separate effort.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/total-experience-roadmap-overlap.webp",
        alt: "Briefing matrix showing illustrative overlap of generic tool categories across units, including document collaboration, case tracking, and analytics, with no vendor names and no license counts.",
        caption:
          "Overlap by capability: the same kinds of work were licensed in more than one unit, an opportunity to consolidate, and a finding that informed the recommendation.",
        width: 1600,
        height: 1166,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/total-experience-roadmap-guide.webp",
        alt: "Buyer's guide spread with how-to-use guidance, a recap of 10+ platforms screened, and filled-in entries for Platform A, Platform B, and Platform C, Platform B marked Recommended, and no invented scores or vendor names.",
        caption:
          "A buyer's guide that grew out of the audit of the different platforms, pitched to the client and received well, covering the top 3 after a screen of 10+, with Platform B recommended.",
        width: 1600,
        height: 1166,
        slot: "outcome",
      },
    ],
    pullQuote:
      "I delivered a platform recommendation, and the agency chose to continue its audit so it could decide from a clearer picture of its requirements.",
    outcomes: [
      "A two-stream audit of current use, requirements, and approvals, run in tandem with a platform evaluation, including coordination with a larger requirements gathering team on a separate effort",
      "A comparison of currently licensed platforms and their competitors against FedRAMP, AI authorization roadmaps, cost, ease of use, and integration",
      "A buyer's guide, grown out of the platform evaluation, that I pitched and the client received well",
      "I delivered a platform recommendation, and the agency chose to continue its audit to better understand its technology requirements before deciding",
      "Mentored the client point of contact to ease a bottleneck",
    ],
    context:
      "A federal agency had many applications licensed across its units, with no unified way of using them. Many licenses were specific to a unit, and different providers were sometimes licensed for tools whose use was essentially the same, including overlapping enterprise productivity and data platforms. That overlap was an opportunity to consolidate toward a shared future platform. The inauguration complicated approvals and accelerated our deadlines.",
    problem:
      "The agency needed a clearer picture of what units were using, what they were required to deliver or fulfill, and whom they needed approvals for or from, before a shared platform could be recommended. Currently licensed platforms and their competitors still had to be evaluated against the same requirements, including FedRAMP authorization, a roadmap to FedRAMP their AI features, cost, ease of use, and integration. The inauguration complicated those approvals and accelerated the deadlines for that work.",
    opportunity:
      "Run two streams in tandem: an audit of current use, requirements, and approvals, including coordination with a larger requirements gathering team on a separate effort, and an evaluation of licensed platforms and their competitors, so a platform recommendation could be delivered. A buyer's guide could grow out of that platform evaluation. Mentoring the client point of contact would ease a bottleneck in that work.",
    constraint:
      "Stay inside a public story that names no products, vendors, agencies, or the separate effort of the larger requirements gathering team. The evaluation had to consider currently licensed platforms and their competitors, and those platforms had to meet requirements including FedRAMP authorization and a roadmap to FedRAMP their AI features. Approvals were more complicated, and deadlines were tighter, because of the inauguration. Familiar product categories, such as enterprise productivity and data platforms, can stand in for the real vendor names.",
    approach: [
      "Led a team of three, myself, another designer, and a business analyst, with my main focus on identifying a platform that could house the future solution",
      "Coordinated requirements collection from an audit of what units were using, what they were required to deliver or fulfill, and whom they needed approvals for or from",
      "Coordinated with a larger requirements gathering team that was auditing units for a separate effort, pulling their data into our work and sharing our data with theirs",
      "Evaluated currently licensed platforms and their competitors against FedRAMP authorization, a roadmap to FedRAMP their AI features, cost per license, ease of use, and ease of integration with other applications, including through APIs",
      "Pitched a buyer's guide that grew out of the audit of the different platforms",
      "Mentored my client point of contact to ease a bottleneck",
      "Delivered a platform recommendation",
    ],
    reflection:
      "The work was two streams in tandem, not a redesign of every application at once. The inauguration complicated approvals and accelerated our deadlines, so a clear picture of use, requirements, and platforms mattered even more. I led a team of three, myself, another designer, and a business analyst. The audit showed what units were using, what they had to deliver, and where approvals sat, and it included coordination with a larger requirements gathering team on a separate effort, so data could move both ways. The evaluation compared licensed platforms and their competitors against the same requirements, including FedRAMP and a path to authorize AI features. From that work I pitched a buyer's guide, and the client received it well. Mentoring my client point of contact helped ease a bottleneck so that work could keep moving. I delivered a platform recommendation, and the agency chose to continue its audit to better understand its technology requirements before deciding. That was a deliberate, informed choice, and it left the agency in a better position to decide.",
  },
  {
    slug: "mission-platform-modernization",
    title: "Mission Platform Suite: Defense client",
    client: "Defense client",
    sector: "Federal",
    role: "Lead UX designer",
    dates: "",
    featured: true,
    order: 3,
    proof: "+65% satisfaction, 500+ engineering hours saved",
    clearance: "sterilized",
    platforms: ["Mission platform"],
    tags: ["Platform", "Research"],
    dowAccent: true,
    thumb: "/images/cases/mission-platform-modernization.jpg",
    thumbAlt:
      "Three core mission capabilities, File storage, Team chat, and Mission map, with files tied to the map.",
    teaser:
      "I introduced UX and Nielsen Norman Group best practices to a defense mission platform suite, made chat, file storage, and maps central in phase 1, and set a dual-path roadmap for bringing the rest into a unified, map-first platform, with a 65% lift in user satisfaction and 500+ engineering hours saved.",
    summary:
      "For a defense client, I was asked to introduce UX and Nielsen Norman Group best practices to a mission platform suite. The suite was made up of separate applications, each managed by its own development cohort. I spoke with several power users and was embedded with the development teams to understand pain points, identify opportunities, and support current efforts while gathering requirements and getting a bird's-eye view of the platform. I also ran a heuristic analysis across the applications. In phase 1, I made chat, file storage, and map functionality central to all applications, with geolocation on files and documents aligned to the map. Phase 2 develops each additional application on a dual path, dense expert tools beside guided flows on one foundation, then merges each one into a unified platform experience, with product management setting the order. A unified, map-first platform is the eventual goal, not a finished state. User satisfaction rose 65%, and the work saved 500+ engineering hours.",
    metrics: [
      { value: "+65%", label: "User satisfaction lift" },
      { value: "500+", label: "Engineering hours saved" },
      { value: "Phase 1", label: "Chat, files, and maps made central" },
    ],
    artifacts: [
      {
        src: "/images/cases/artifacts/mission-platform-suite-artifact.webp",
        alt: "Printed diagram of three core mission capabilities, File storage, Team chat, and Mission map, with files and documents tied to the map.",
        caption: "Phase 1: chat, file storage, and maps made central, with file locations on the map.",
        width: 2400,
        height: 1350,
      },
      {
        src: "/images/cases/artifacts/mission-platform-modernization-heuristics.webp",
        alt: "Briefing board of heuristic findings for a mission platform suite, with where each finding appeared, an NN/g severity rating, and a short recommendation, and no invented percentages.",
        caption:
          "Heuristic findings across the suite, grounded in Nielsen Norman Group heuristics, with where each finding appeared and an NN/g severity rating.",
        width: 1600,
        height: 977,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/mission-platform-modernization-research.webp",
        alt: "Briefing board showing conversations with power users and work embedded with development teams, with no real names or units.",
        caption:
          "Conversations with power users, and time embedded with the development teams, to understand pain points and see the whole platform.",
        width: 1600,
        height: 866,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/mission-platform-modernization-roadmap.webp",
        alt: "Roadmap showing phase 1, with File storage, Team chat, and Mission map made central, and phase 2, a dual path for each additional app, then a merge into a unified, map-first platform that remains the goal.",
        caption:
          "A phase 1 and phase 2 roadmap: core apps made central, then dual path and merge, with a map-first platform as the goal.",
        width: 1600,
        height: 977,
        slot: "approach",
      },
      {
        src: "/images/cases/artifacts/mps-outcomes-artifact.webp",
        alt: "Printed outcomes sheet on a clipboard with a 65% lift in user satisfaction and 500+ engineering hours saved, and a note that the unified, map-first platform remains the goal.",
        caption: "+65% user satisfaction and 500+ engineering hours saved.",
        width: 2400,
        height: 1350,
        slot: "outcome",
      },
    ],
    pullQuote:
      "I made chat, file storage, and maps central to the suite, and I left a dual-path roadmap for bringing the rest into a unified, map-first platform.",
    outcomes: [
      "+65% user satisfaction",
      "500+ engineering hours saved",
      "Phase 1 made chat, file storage, and maps central to the applications, with geolocation tying files and documents to the map",
      "I left a phase 2 roadmap for dual-path work on each additional app, then a merge into a unified, map-first platform, which remains the eventual goal",
    ],
    context:
      "A defense client needed UX and Nielsen Norman Group best practices introduced to a mission platform suite. The suite was a set of separate applications rather than one product, and each application was managed by its own development cohort. I spoke with several power users and was embedded with the development teams to understand how people used the suite, including storing files, talking with their team and leadership, and coordinating on a map.",
    problem:
      "The applications did not yet share one design language or one UX practice. Work was split across the suite, so people had to move between tools to store files, communicate, and coordinate on a map. I needed to understand pain points and opportunities, support the work already underway, and see the whole platform clearly enough to choose what should be made central first.",
    opportunity:
      "Introduce a shared UX practice, then make the core of the suite work together. Conversations with power users, time embedded with the development teams, and a heuristic analysis grounded in Nielsen Norman Group principles would show where the suite helped and where it got in the way. In phase 1, chat, file storage, and maps could be made central, with file and document locations tied to the map. Phase 2 could then develop each additional application on a dual path, dense expert tools beside guided flows on one foundation, and merge each one into a unified, map-first platform experience.",
    constraint:
      "Stay inside a public story that names no products, vendors, or agencies. The applications were managed by separate development cohorts, so the rest of the suite had to keep working while chat, files, and maps were made central. Product management would set the order of later integration. Familiar product comparisons can stand in for the real application names. The unified, map-first platform is the goal, not a claim that the merge is finished.",
    approach: [
      "Introduced UX and Nielsen Norman Group best practices to the suite, drawing on my NN/g UX certification",
      "Spoke with several power users and was embedded with the development teams to understand pain points, identify opportunities, support current efforts, gather requirements, and get a bird's-eye view of the platform",
      "Ran a heuristic analysis across the applications",
      "In phase 1, made chat, file storage, and map functionality central to all applications, with geolocation on files and documents aligned to the map",
      "Set a phase 2 roadmap in which each additional application is developed on a dual path, dense expert tools beside guided flows on one foundation, then merged into a unified platform experience, with product management setting the order of integration. A unified, map-first platform is the eventual goal",
    ],
    reflection:
      "The work started with people and teams, not a redesign of every app at once. Speaking with power users, sitting with the development teams, and running a heuristic analysis showed how chat, files, and maps could be made central in phase 1. Phase 2 is a dual-path roadmap for the rest of the suite, then a merge into a unified, map-first platform. That platform is the goal, not something I can claim is finished. Introducing UX practice, and leaving a path others can keep using, mattered as much as the screens.",
  },
  {
    slug: "star-ccm-design-practice",
    title: "Building a Design Practice: Siemens STAR-CCM+",
    client: "Siemens",
    sector: "Enterprise engineering software",
    role: "First HCI design lead for STAR-CCM+, then acting manager of the HCI design team for 18+ months, reporting to senior management and the director. I led a small HCI team, kept the research moving, and I was promoted in 2020.",
    dates: "March 2019 to January 2022",
    featured: true,
    order: 4,
    proof: "Direct customer access, a monumental cultural shift",
    clearance: "public",
    platforms: ["Simcenter STAR-CCM+"],
    tags: ["Leadership", "Design ops"],
    thumb:
      "/images/cases/star-ccm-design-practice/practice-influence-culture-timeline.jpg",
    thumbAlt:
      "Timeline of the STAR-CCM+ design practice, from a customer guardrail to direct HCI access.",
    summary:
      "Within a few months of standing up a new HCI department, I was acting manager of a small team, reporting to the director and senior management. The work that defined the practice was winning direct customer access for research, observation, and interviews.",
    teaser:
      "Within a few months of standing up a new HCI department, I was acting manager of a small team, reporting to the director and senior management. The work that defined the practice was winning direct customer access for research, observation, and interviews.",
    stats: [
      { value: 30, suffix: "%", label: "Scope cut per sprint", progress: 0.3 },
      { value: 12, label: "Lunch-and-learns across 4 cohorts" },
      { value: 4, label: "Weekly research meetings" },
      { value: 33, suffix: "%", label: "Higher retention", progress: 0.33 },
      { value: 2, suffix: "x", label: "On-time delivery" },
      {
        value: 20,
        display: "20–25%",
        suffix: "%",
        label: "QA churn down",
      },
    ],
    artifacts: [
      {
        src: "/images/cases/star-ccm-design-practice/practice-influence-culture-timeline.jpg",
        alt: "Timeline of the STAR-CCM+ HCI practice, from a developer-era customer guardrail through support and new-hire research to direct customer access.",
        caption:
          "From a developer-era customer guardrail to direct HCI access, a shift the company treated as monumental.",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-design-practice/practice-maturity-before-after.jpg",
        alt: "Before-and-after contact-path diagram comparing PM-only customer contact with HCI customer research after access was granted.",
        caption:
          "Before, Product Management were the only customer touch points. After, HCI won direct access for research, observation, and interviews.",
        slot: "challenge",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-design-practice/practice-feature-overgrowth-vs-consolidation.jpg",
        alt: "Comparison of feature overgrowth against a consolidated workflow, with a compact Java client Simulation tree as evidence.",
        caption:
          "Feature overgrowth versus consolidation. The dense tree we inherited, and the simpler path we were aiming for.",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
    ],
    pullQuote:
      "A small team won direct customer access for research, observation, and interviews, a change the company treated as a monumental cultural shift.",
    outcomes: [
      "A small team won direct customer access for research, observation, and interviews, a change the company treated as a monumental cultural shift.",
      "With that access, we boosted user retention by 33%, reduced QA churn by 20 to 25% and new feature bugs by 8 to 12%, and doubled on-time feature delivery.",
      "When I left, the director told me the research and design systems would keep guiding the product, and Simcenter STAR-CCM+ 2022.1 was the first release built on that research backbone.",
    ],
    context:
      "Within a few months of standing up a new HCI department, I was acting manager of a small team, reporting to the director and senior management. The work that defined the practice was winning direct customer access for research, observation, and interviews.",
    problem:
      "The HCI design department launched when I joined, branching off from the UX development team. I was the first HCI lead hire on a newly formed team that also included a designer, a front-end developer, and a project manager.\n\nThe STAR-CCM+ interface was powerful and notoriously dense, buried under tree directories, and it had not evolved much in nearly 20 years. Engineering was skeptical of human-centered methods, particularly those from the Nielsen Norman Group. The culture assumed PhD users could absorb the complexity, and I was an outsider in a first HCI-lead seat. Teams worked in silos, with limited cross-functional collaboration.\n\nThe HCI team sat under the development banner. Years earlier, a guardrail had been put up that barred developers from speaking to customers, to prevent scope creep and feature bloat. Product Management were the only customer touch points. Direct research, observation, and interviews were off limits.\n\nWhen the manager took a leave of absence a few months in, there was no one else clearly carrying the practice. The research and the Next Gen work still had to move.",
    opportunity:
      "I stepped in as acting manager for 18+ months, reporting to the director and senior management. I worked with the project manager and the director to solidify a plan, and I kept a small team focused on research.\n\nI moved us from abstract concepts to visual overlays on the existing Java client, so engineering could see the work as actionable, not theoretical. That is how trust with engineering started to stick.\n\nWe kept the research moving with the support team and with new hires, often by shoulder-surfing expert users who were new to the company, the same approach I used when a cultural barrier kept me from reaching actual customers on the A to Z workflow. That progress showed leadership how we would approach customers, and it gave them the confidence to grant HCI direct access for research, observation, and interviews.\n\nI ran 12 weekly lunch-and-learns with four software developer cohorts, and I directed a research program with four weekly customer research meetings, which cut product scope by 30% per sprint. Nielsen Norman methods, feedback loops, and collaboration were how I kept building that trust. Over time, engineers started pulling me into technical discussions, not just design reviews. I was promoted in 2020 for embedding UX in the product lifecycle and improving cross-team collaboration.",
    constraint:
      "The HCI team sat under the development banner. Years earlier, a guardrail had been put up that barred developers from speaking to customers, to prevent scope creep and feature bloat. Product Management were the only customer touch points.\n\nI was a first HCI lead in a PhD-heavy shop that treated UX as an outsider, then an acting manager of a small team, reporting above the original manager seat, without a long runway to pause the work. Research had to earn trust with data and a disciplined approach, not with a redesign pitch. Until leadership granted access, we could not go directly to customers.",
    approach: [
      "Stepped in as acting manager of a small team and kept the research moving with support and new hires.",
      "Used Java-client visual overlays, lunch-and-learns, and weekly research meetings to earn trust and cut scope.",
      "Won direct customer access for research, observation, and interviews.",
    ],
    reflection:
      "A small team won direct customer access, a change the company treated as a monumental cultural shift, and Simcenter STAR-CCM+ 2022.1 was the first release built on that research backbone.",
  },
  {
    slug: "star-ccm-discovery-workshop",
    title: "Discovery Workshop: Siemens STAR-CCM+",
    client: "Siemens",
    sector: "Enterprise engineering software",
    role: "I designed and facilitated the workshop as the new HCI lead, in a room of more than 30 departmental leaders and program managers from the major development teams and project management.",
    dates: "3 days",
    featured: true,
    order: 5,
    proof: "90% positive feedback, and a three-year approach",
    clearance: "public",
    platforms: ["Simcenter STAR-CCM+"],
    tags: ["Facilitation", "Strategy"],
    thumb:
      "/images/cases/star-ccm-discovery-workshop/workshop-comic-four-phases.jpg",
    posterThumb:
      "/images/cases/star-ccm-discovery-workshop/workshop-comic-four-phases.jpg",
    thumbAlt:
      "Illustrated four-panel of the STAR-CCM+ discovery workshop, from department presentations through breakouts and discussion to the A to Z workflow on a toy-car model.",
    summary:
      "I had to invent our discovery workshop in my first month, in a room with the major development teams and project management, and that session set the approach we followed for the next three years.",
    teaser:
      "I had to invent our discovery workshop in my first month, in a room with the major development teams and project management, and that session set the approach we followed for the next three years.",
    stats: [
      { value: 3, suffix: " days", label: "Workshop" },
      { value: 30, suffix: "+", label: "Leaders" },
      { value: 120, suffix: "+", label: "Ideas" },
      { value: 4, label: "Actionable steps" },
      {
        value: 90,
        suffix: "%",
        label: "Positive feedback",
        progress: 0.9,
      },
    ],
    postcards: [
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-comic-panel-a-presents-needs.jpg",
        alt: "Illustration of two HCI leads taking notes in the foreground while department leaders present needs and pain points at a workshop whiteboard.",
        caption:
          "Department leaders presented their needs and pain points for a next-gen GUI. I watched and took notes.",
        anchor: "problem",
        width: 1280,
        height: 720,
        tilt: -1.6,
      },
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-comic-panel-b-breakouts.jpg",
        alt: "Illustration of cross-functional breakout teams presenting ideal next-gen solutions at a whiteboard, with two HCI leads observing and taking notes.",
        caption:
          "Cross-functional breakouts put their ideal next-gen solutions on the wall. I moved between the groups and kept taking notes.",
        anchor: "approach",
        width: 1280,
        height: 720,
        tilt: 1.8,
      },
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-comic-panel-c-discussion.jpg",
        alt: "Illustration of the full workshop group discussing breakout ideas, with two HCI leads standing at the front taking notes.",
        caption: "The room came back together to talk through the breakout ideas.",
        anchor: "approach",
        width: 1280,
        height: 720,
        tilt: -1.75,
      },
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-comic-panel-d-finale-az.jpg",
        alt: "Illustration of two HCI leads presenting next steps at a whiteboard that shows a toy-car model and an A to Z workflow.",
        caption:
          "We shared next steps at the end. That is where the A to Z workflow on the toy-car model was born.",
        anchor: "outcome",
        width: 1280,
        height: 720,
        tilt: 1.5,
      },
    ],
    artifacts: [
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-C7-guidance-automation-wall.jpg",
        alt: "Workshop whiteboard with handwritten Guidance, Automation, and Templating notes from a STAR-CCM+ session.",
        caption:
          "Workshop wall: Guidance, Automation, and Templating, before the path had a name.",
        slot: "challenge",
        width: 2400,
        height: 1800,
      },
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-output-ideas-to-az.jpg",
        alt: "Diagram from more than 120 workshop ideas through three design iterations to four actionable steps and the A to Z workflow on a toy-car model.",
        caption:
          "From more than 120 ideas to four actionable steps, and the A to Z path on the toy-car model.",
        slot: "outcome",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-W5-filtered-view-approach.jpg",
        alt: "Upright workshop sheet titled Filtered View approach.",
        caption: "Filtered View approach, captured from the workshop wall.",
        portrait: true,
        width: 1800,
        height: 2400,
      },
      {
        src: "/images/cases/star-ccm-discovery-workshop/workshop-W6-major-concepts.jpg",
        alt: "Workshop wall covered in major-concept notes from the STAR-CCM+ discovery session.",
        caption: "Workshop wall: major concepts the room aligned on.",
        width: 2400,
        height: 1800,
      },
    ],
    pullQuote:
      "That session set the approach we followed for the next three years.",
    outcomes: [
      "The workshop earned 90% positive stakeholder feedback.",
      "The four steps from those 120+ ideas became the backbone of our next-gen UI wireframes and the approach we followed for the next three years.",
    ],
    context:
      "I had to invent our discovery workshop in my first month, in a room with the major development teams and project management, and that session set the approach we followed for the next three years.",
    problem:
      "STAR-CCM+ was a sprawling, feature-bloated platform, and the major development teams and project management did not share a language for how people actually used it, or for what Next Gen should become.\n\nEngineering was skeptical of human-centered methods. UX had little standing, and I had to get buy-in in my first month, before we had a three-year plan we could all stand on.",
    opportunity:
      "I designed a three-day in-person discovery workshop and ran it with the major development teams and the project management team, more than 30 departmental leaders and program managers.\n\nWe surfaced pain points, workshopped solutions, and pushed 120+ ideas through three design iterations, down to four actionable steps for next-gen UI wireframes. That session gave us the approach we followed for the next three years.",
    constraint:
      "I had to invent and run the workshop in my first month, in a culture that was still unconvinced UX belonged in engineering planning. The room had to include all the major development teams and project management, and the output had to be a plan we could actually execute, not a stack of notes we would leave behind.",
    approach: [
      "Designed and facilitated a three-day in-person discovery workshop in the first month.",
      "Brought the major development teams and project management into one room, more than 30 leaders.",
      "Worked 120+ ideas down to four actionable steps for next-gen UI wireframes.",
    ],
    reflection:
      "The workshop earned 90% positive stakeholder feedback, and those four steps became the approach we followed for the next three years.",
  },
  {
    slug: "star-ccm-az-workflow",
    title: "End-to-End Workflow Mapping: Siemens STAR-CCM+",
    client: "Siemens",
    sector: "Enterprise engineering software",
    role: "Lead UX research, strategy, and design. I walked the A to Z path on a real model, often by shoulder-surfing expert users who were new to the company, and I turned that path into a shared language for product and engineering.",
    dates: "March 2019 to January 2020",
    featured: false,
    order: 9,
    proof: "First clear A to Z workflow map where none had been defined",
    clearance: "public",
    platforms: ["Simcenter STAR-CCM+"],
    tags: ["UX research", "Process"],
    thumb: "/images/cases/artifacts/star-ccm-az-artifact.webp",
    thumbAlt:
      "Kraft-paper A to Z workflow map taped to concrete, from geometry through reporting",
    summary:
      "Nobody had mapped how people actually ran STAR-CCM+ from start to finish, so I walked a real model A to Z, often by shoulder-surfing expert users who were new to the company, because a cultural barrier kept me from reaching actual customers.",
    teaser:
      "Nobody had mapped how people actually ran STAR-CCM+ from start to finish, so I walked a real model A to Z, often by shoulder-surfing expert users who were new to the company, because a cultural barrier kept me from reaching actual customers.",
    artifacts: [
      {
        src: "/images/cases/artifacts/star-ccm-az-artifact.webp",
        alt: "Kraft-paper A to Z workflow map taped to concrete, from geometry through reporting",
        caption: "A to Z workflow map, geometry through reporting",
        width: 1920,
        height: 1080,
      },
      {
        src: "/images/cases/star-ccm-az-workflow/az-before-java-tree.jpg",
        alt: "Before-and-after board showing the Java client Simulation tree and volume mesh of the toy-car model beside the Next Gen custom tree and guidance menu.",
        caption:
          "The Java client Simulation tree on the toy-car model, and the Next Gen direction we took.",
        slot: "challenge",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-az-workflow/az-C11-triggered-by-right-click.jpg",
        alt: "Legacy STAR-CCM+ Java client with a directory tree and a scalar field dialog triggered by right click.",
        caption:
          "Directory-era client: deep tree navigation and right-click to trigger work.",
        slot: "challenge",
        width: 1270,
        height: 699,
      },
      {
        src: "/images/cases/star-ccm-az-workflow/az-templates-reusable-views.jpg",
        alt: "Simulation Templates rail of reusable plots, layouts, and scenes, applied to the toy-car model.",
        caption:
          "Templates, reusable views you can apply to a model instead of rebuilding them by hand.",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-az-workflow/az-A4-custom-tree-walls.jpg",
        alt: "Custom tree console of parent and child nodes beside a boundary-condition map of a duct assembly.",
        caption: "A to Z walls, the mapped path from geometry through reporting.",
        slot: "approach",
        width: 1920,
        height: 1080,
      },
    ],
    pullQuote: "If the workflow was never defined, every feature is a guess.",
    outcomes: [
      "The A to Z map became the shared reference for what complete meant, and the gaps feature teams had been shipping around finally had somewhere to land.",
      "That work was a foundation for later Java-client improvements and for the Next Gen path.",
    ],
    context:
      "Nobody had mapped how people actually ran STAR-CCM+ from start to finish, so I walked a real model A to Z, often by shoulder-surfing expert users who were new to the company, because a cultural barrier kept me from reaching actual customers.",
    problem:
      "Nobody had ever mapped how people actually ran STAR-CCM+ from start to finish. Engineers kept a library of notebooks for workflow directions, and something like a rolodex to remember which notebook and which page held the next step.\n\nThe UI itself was a folder directory that leaned on right-click actions and deep folder navigation to trigger work. Repetitive steps meant climbing up and down the tree, sometimes deep into nested folders, just to do the same action again.\n\nThe product was as deep as a Photoshop-class tool, so the real path lived on paper, in expert heads, and inside that directory model, and every feature team shipped against a different mental model. The culture assumed PhD users could absorb the complexity. Research kept showing that the complexity was the tax, not the badge.",
    opportunity:
      "Walk a real model A to Z (geometry, meshing, physics, simulation, reporting), make the robust path visible in the product instead of across notebooks and folder trees, and give product and engineering a shared language for what \"complete\" meant before next-gen work started. Once the path was named, the gaps feature teams had been shipping around finally had somewhere to land.\n\nI often did that by shoulder-surfing expert users, preferably people who were new to the company, because a cultural barrier kept me from reaching actual customers at the start.\n\nProduct management drove Simulation Templates as a way to carry shared workflow best practices. I worked on that effort with the team, so people could reuse a protected path without another trip through paper notes or the directory tree.",
    constraint:
      "Legacy Java client built around directory-era information architecture and right-click driven actions, plus a first-HCI-lead seat inside a PhD-heavy shop that treated UX as an outsider. Research had to earn trust with data and collaboration, not with a redesign pitch. Next-gen migration was already on the horizon, so the map had to hold for the product people used today and the one they were about to build.",
    approach: [
      "Walked a real model A to Z, often by shoulder-surfing expert users who were new to the company.",
      "Made the robust path visible and gave product and engineering a shared language for what complete meant.",
      "Worked with the team on Simulation Templates so people could reuse a protected path.",
    ],
    reflection:
      "If the workflow was never defined, every feature is a guess. Naming the path is strategy.",
  },
  {
    slug: "star-ccm-cloud-payg",
    title: "Cloud Pay-as-you-go Research: Siemens STAR-CCM+",
    client: "Siemens",
    sector: "Enterprise engineering software",
    role: "Lead UX research, strategy, and design. My research was integral to developing the cloud pay-as-you-go project, including Web Monitoring concepts that landed in our Power On Cloud offering, and a Job Manager stop path for runs that were already in flight.",
    dates: "2019 to 2022",
    featured: false,
    order: 10,
    proof: "50% faster time-to-market",
    clearance: "public",
    platforms: ["Simcenter STAR-CCM+"],
    tags: ["Research", "Product strategy"],
    thumb: "/images/cases/star-ccm-cloud-payg/cloud-credits-time.jpg",
    thumbAlt:
      "Diagram of prepaid cloud credits allocated over a time window.",
    summary:
      "Users did not trust new desktop releases, and a weekend cloud run could go wrong with no way to stop it. The research I was already doing became the case for a pay-as-you-go cloud path, and for giving people control once a job was in flight.",
    teaser:
      "Users did not trust new desktop releases, and a weekend cloud run could go wrong with no way to stop it. The research I was already doing became the case for a pay-as-you-go cloud path, and for giving people control once a job was in flight.",
    stats: [
      {
        value: 50,
        suffix: "%",
        label: "Faster time-to-market",
        progress: 0.5,
      },
      { value: 12, suffix: "-month", label: "Credit window" },
    ],
    artifacts: [
      {
        src: "/images/cases/star-ccm-cloud-payg/cloud-credits-time.jpg",
        alt: "Diagram of prepaid cloud credits allocated to users and a team, then burned on the job over a time window.",
        caption:
          "Prepaid credits, often on a 12-month window, allocated to users and teams from an account pool.",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-cloud-payg/cloud-job-manager-stop-button.jpg",
        alt: "Designed illustration of a STAR-CCM+ Job Manager stop path, with halt, inspect, and reset, using generic job names.",
        caption:
          "Job Manager stop path, so a run already in flight could be halted.",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-cloud-payg/cloud-poc-monitor-credits.jpg",
        alt: "Designed board of a STAR-CCM+ Power On Cloud job monitor, with user credit balance beside mid-run progress plots.",
        caption:
          "Monitoring a run, with remaining credits next to the plots that show whether there are enough to reach convergence.",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/star-ccm-cloud-payg/cloud-web-monitoring-client.jpg",
        alt: "STAR-CCM+ Web Monitoring Client prototype.",
        caption:
          "Web Monitoring Client prototype. The concepts landed in the Power On Cloud offering.",
        width: 1920,
        height: 1080,
      },
    ],
    pullQuote: "A weekend cloud run could go wrong with no way to stop it.",
    outcomes: [
      "Formal UX research and design accelerated time-to-market by 50% for the cloud portal initiative.",
      "The stop-button work drew immediate positive feedback from product management, service support, and clients on a workflow that touched the whole platform.",
    ],
    context:
      "Users did not trust new desktop releases, and a weekend cloud run could go wrong with no way to stop it. The research I was already doing became the case for a pay-as-you-go cloud path, and for giving people control once a job was in flight.",
    problem:
      "Desktop adoption moved slowly. Users did not update often. They expected newer releases to be less stable than older ones, and their models were most compatible with older builds, so people stayed on known-good versions for years.\n\nThe cloud path had its own friction. Users were reluctant to adopt a cloud-based solution because of security concerns. Renders on a cloud server farm could run for days, often over the weekend. People would come back to corrupted, incomplete, or \"trending bad\" data, and they had no way to stop the job once it was engaged. I also watched users rotate through screens just to keep an eye on a calculation as it ran.",
    opportunity:
      "The research I was already doing made the case for a pay-as-you-go cloud path, and for landing some improvements in the new cloud offering first, instead of waiting on desktop adoption. That same research argued for stronger backwards compatibility, so newer software could earn trust instead of waiting years for people to leave a known-good version.\n\nWith the Job Manager team, we iterated a stop path and expedited a hotfix, so people could halt a run, inspect the data, and reset the model when they needed to. I also designed a clickable Web Monitoring Client prototype, based on those over-the-shoulder observations, so users could watch a render and its plots without flipping through screens. That prototype did not ship as its own application. Its concepts were incorporated into our Power On Cloud offering, embedded in the Java client. Web Viewer later let people share results without another trip through a licensed desktop session.\n\nThe pay-as-you-go model used prepaid credits, often set to expire 12 months from purchase, and allocated to users and groups from an account pool. While a job ran, people needed to see their balance and burn rate, and to judge whether they had enough credits to reach convergence. Research sessions walked users through submitting jobs, watching that burn rate, and adding credits if they ran short.",
    constraint:
      "We were asking people to trust a cloud path while they still did not fully trust new desktop builds, and while security concerns were real. The Job Manager and monitoring work had to fit a legacy Java client and an engineering team that needed a feasible path, not a separate product we did not have the standing to force. Web Monitoring was a prototype. It had to be useful even if it never shipped under its own name.",
    approach: [
      "Made the case for a pay-as-you-go cloud path and for landing some improvements in the cloud offering first.",
      "Iterated a Job Manager stop path and a Web Monitoring prototype whose concepts landed in Power On Cloud.",
      "Designed the credit experience: prepaid balances, a 12-month window, burn rate, and enough credits to reach convergence.",
    ],
    reflection:
      "Formal UX research and design accelerated time-to-market by 50% for the cloud portal initiative, and the stop path gave people control once a job was in flight.",
  },
  {
    slug: "adobe-social-onboarding",
    title: "Enterprise Onboarding Redesign: Adobe Social",
    client: "Adobe",
    sector: "Social",
    role: "Business Consultant, Adobe Social, and the lead of three onshore consultants. The team had a manager, the three of us onshore, and eight offshore technical consultants who set up the configurations from the requirements we gathered. I was aligned with the offshore lead. I mentored the other onshore consultants, ran standups, and assigned work. I took the most complicated setups, the largest customers, and the at-risk contracts, and I stepped in when other engagements started to go sideways. When the manager left the position, I stepped into that gap. I was not the product owner.",
    dates: "Dec 2012 to Jan 2015",
    featured: true,
    order: 6,
    proof: "6 months to 2 weeks, and 25% higher adoption",
    clearance: "public",
    platforms: ["Adobe Social"],
    tags: ["Service design", "Process"],
    thumb: "/images/cases/adobe-social/01-hero-adobe-social-lockup.jpg",
    thumbAlt: "Adobe Social logo over a dimmed onboarding workspace",
    teaser:
      "I was given the most complicated setups, the largest customers, and the at-risk contracts, including a global customer sales had sold onto a single regional server.",
    summary:
      "I was given the most complicated setups, the largest customers, and the at-risk contracts, including a global customer sales had sold onto a single regional server.",
    metrics: [
      { value: "2 weeks", label: "Go-live, down from six months" },
      { value: "10 days", label: "Business days to go live" },
      { value: "+25%", label: "User adoption" },
    ],
    artifacts: [
      {
        src: "/images/cases/adobe-social/01-hero-adobe-social-lockup.jpg",
        alt: "Adobe Social logo over a dimmed onboarding workspace",
        caption: "Adobe Social, over the onboarding work",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/cases/adobe-social/regional-server-permissions.jpg",
        alt: "Before and after board of one Adobe Social regional server versus shared groups and permissions across regions",
        caption:
          "One regional server, then shared groups and permissions across regions",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
    ],
    outcomes: [
      "Cut Adobe Social go-live from six months to two weeks (10 business days), and boosted user adoption by 25%.",
    ],
    context:
      "I was given the most complicated setups, the largest customers, and the at-risk contracts, including a global customer sales had sold onto a single regional server.",
    problem:
      "After Context Optional and Efficient Frontier joined Adobe, enterprise customers were waiting six months to go live. Early on, communications and timing with the offshore team frequently broke.\n\nSales did not always align with the technical requirements. In one case, sales sold a large global customer onto an instance on a single regional server. We learned that regional server proximity affected performance, and that regional analytics, segmented audiences, and the grouping of roles and permissions also needed to live at a regional level.",
    opportunity:
      "Templatizing the onboarding requirements did not resolve those technical problems. It did make sure every consultant retrieved the same requirements, in the same vernacular, so the offshore technical consultants could configure the work more efficiently.\n\nAs the consultants' advocate and requirements voice, I worked with the technical team on some of the identified restrictions, so groups and permissions could be shared across regional servers for enterprise clients. The onboarding model had to get customers live in two weeks, not six months, and actually adopted once they were standing.",
    constraint:
      "Regional server proximity, regional analytics, segmented audiences, and regional roles and permissions were real technical limits. A template could not erase them, and sales could still sell ahead of them. I could bring those restrictions to the technical team as a consultant. I did not own the product, so I could not change those limits on my own.",
    approach: [
      "Templatized onboarding requirements so every consultant retrieved the same requirements, in the same vernacular.",
      "Worked with the technical team so groups and permissions could be shared across regional servers for enterprise clients.",
      "Took the most complicated setups, the largest customers, and the at-risk contracts.",
    ],
    reflection:
      "A template could not erase regional limits. It could make every consultant ask for the same requirements, so customers could go live in two weeks and actually get adopted.",
  },
  {
    slug: "adobe-summit-sales-toolkit",
    title: "Cross-Device Sales Experience: Adobe Summit",
    client: "Adobe",
    sector: "Summit",
    role: "Experience Designer, Cross-Device Event Applications. I designed the Screens and mobile applications, and coordinated development for the engineers by leading front-end dev efforts. I worked with three sales leads and two developers.",
    dates: "Jan to Mar 2017",
    featured: false,
    order: 11,
    proof: "+20% lead conversions, 250+ interactions, 45+ leads",
    clearance: "public",
    platforms: ["AEM Mobile", "AEM Screens"],
    tags: ["Interaction design", "Prototyping"],
    thumb: "/images/cases/adobe-summit/06-approach-summit-modal.jpg",
    thumbAlt:
      "Experience Driven Commerce modal from the Adobe Summit sales toolkit",
    teaser:
      "Sales were there for lead conversion, so I built an iPad and touchscreen experience that could show, in real time, how those two surfaces worked together for point-of-sale conversions.",
    summary:
      "Sales were there for lead conversion, so I built an iPad and touchscreen experience that could show, in real time, how those two surfaces worked together for point-of-sale conversions.",
    metrics: [
      { value: "+20%", label: "Lead conversions" },
      { value: "250+", label: "Customer interactions" },
      { value: "45+", label: "Sales leads during Summit" },
    ],
    artifacts: [
      {
        src: "/images/cases/adobe-summit/06-approach-summit-modal.jpg",
        alt: "Experience Driven Commerce modal from the Adobe Summit sales toolkit",
        caption: "Commerce modal Sales could open on the booth floor",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/cases/adobe-summit/01-hero-better-digital-foundation.jpg",
        alt: "Sales path slide reading I want to build a better digital foundation",
        caption: "Opening card on the iPad sales path",
        slot: "challenge",
        width: 1600,
        height: 889,
      },
      {
        src: "/images/cases/adobe-summit/ipad-screens-interaction.jpg",
        alt: "Three-step board of an iPad sales path driving a touchscreen, then a point-of-sale offer",
        caption: "iPad and Screens in sync, from the sales path to point of sale",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/adobe-summit/05-approach-management-building-blocks.jpg",
        alt: "Mobile experience management building blocks slide shown on the Screens monitor",
        caption: "Building blocks card shown on the Screens monitor",
        board: true,
        width: 1025,
        height: 772,
      },
      {
        src: "/images/cases/adobe-summit/07-lockup-aem-screens.jpg",
        alt: "Adobe logo over an iPad and printed cards for AEM Screens",
        caption: "AEM Screens, the touchscreen half of the toolkit",
        width: 1600,
        height: 900,
      },
    ],
    outcomes: [
      "The toolkit contributed to a 20% increase in lead conversions, and to 250+ customer interactions and 45+ sales leads during the Summit program. After the show, the same instance onboarded 20+ new reps and traveled to regional demos.",
    ],
    context:
      "Sales were there for lead conversion, so I built an iPad and touchscreen experience that could show, in real time, how those two surfaces worked together for point-of-sale conversions.",
    problem:
      "At Adobe Summit, Sales' focus was lead conversion. They needed a way, on the booth floor, to show the value of AEM Mobile and AEM Screens for point-of-sale conversions, not just to talk through a product list.\n\nIf the two surfaces could not be seen working together, the pitch stayed abstract, and a lead-conversion conversation had nothing live to stand on.",
    opportunity:
      "For the Summit booth I designed an integrated mobile (iPad) and Screens (touchscreen monitor) experience. I designed the Screens and mobile applications, and I coordinated development for the engineers by leading front-end dev efforts.\n\nSales could show customers, in real time, how those two experiences interacted with each other, and how the technology supported point-of-sale conversions. The same instance was reused after the show for sales onboarding and regional demos, including 20+ new reps in one instance.",
    constraint:
      "The work had to hold up in a booth conversation, across an iPad and a touchscreen monitor, in the January to March 2017 window. I designed the applications and led the front-end development effort with two developers, alongside three sales leads. It was an Adobe internal sales tool, built to help Sales convert leads by making the product value visible in the moment.",
    approach: [
      "Designed an integrated iPad and Screens experience so Sales could show the two surfaces working together in real time.",
      "Led front-end development with two developers, alongside three sales leads.",
      "Reused the same instance after the show for sales onboarding and regional demos, including 20+ new reps.",
    ],
    reflection:
      "If the two surfaces could not be seen working together, the pitch stayed abstract, and a lead-conversion conversation had nothing live to stand on.",
  },
  {
    slug: "facebook-apps-adobe-social",
    title: "Localized Campaign Apps: ESPN X Games on Facebook",
    client: "Adobe",
    sector: "ESPN X Games",
    role: "Front-end / App Builder, Context Optional and Adobe Social. I documented template builds, trained others to ship them, and worked the first Audience apps for ESPN X Games.",
    dates: "2011 to 2013",
    featured: false,
    order: 12,
    proof: "+30% engagement across four cities, eight apps",
    clearance: "public",
    platforms: ["Facebook apps", "Adobe Social"],
    tags: ["Front-end", "Product delivery"],
    thumb: "/images/cases/facebook-apps/xgames-language-switcher.jpg",
    thumbAlt:
      "Four ESPN X Games city apps, each with a native language and an English version",
    teaser:
      "Audience detection failed on launch day, so we shipped eight apps instead of four.",
    summary:
      "Audience detection failed on launch day, so we shipped eight apps instead of four.",
    metrics: [
      { value: "+30%", label: "Engagement on the Audience apps" },
      {
        value: "4 cities",
        label: "Tignes, Foz do Iguaçu, Barcelona, Munich",
      },
      { value: "8 apps", label: "Native language and English in each city" },
    ],
    artifacts: [
      {
        src: "/images/cases/facebook-apps/01-hero-adobe-espn-x-games-lockup.jpg",
        alt: "Adobe, ESPN, and X Games logos over a dimmed Facebook app",
        caption: "Adobe, ESPN, and X Games",
        width: 1600,
        height: 900,
      },
      {
        src: "/images/cases/facebook-apps/xgames-language-switcher.jpg",
        alt: "Four ESPN X Games city apps, each with a native language and an English version",
        caption:
          "Four city apps became eight, with a manual switch between native language and English",
        slot: "challenge",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/facebook-apps/photo-contest-builder-clean.jpg",
        alt: "Five-step photo contest template from setup through a declared winner",
        caption: "Photo Contest Builder template, from setup to a declared winner",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/facebook-apps/04-approach-facebook-application-gallery.jpg",
        alt: "Adobe Social Facebook application solutions gallery",
        caption: "Application gallery for contests, sweepstakes, quizzes, and the rest",
        portrait: true,
        width: 810,
        height: 1233,
      },
      {
        src: "/images/cases/espn/espn-xgames-munich-localization-de-en.jpg",
        alt: "Side-by-side German and English ESPN X Games Munich Facebook apps",
        caption: "Munich, German and English side by side",
      },
      {
        src: "/images/cases/espn/espn-xgames-tignes-app-ui.jpg",
        alt: "ESPN X Games Tignes Facebook app UI in French",
        caption: "Tignes, French winter event app",
        portrait: true,
      },
      {
        src: "/images/cases/espn/espn-xgames-barcelona-app-ui.jpg",
        alt: "ESPN X Games Barcelona Facebook app UI",
        caption: "Barcelona, video, headlines, and gallery",
        portrait: true,
      },
      {
        src: "/images/cases/espn/espn-xgames-foz-do-iguacu-app-ui.jpg",
        alt: "ESPN X Games Foz do Iguaçu Facebook app UI in Portuguese",
        caption: "Foz do Iguaçu, Portuguese event app",
        portrait: true,
      },
      {
        src: "/images/cases/espn/espn-xgames-munich-app-ui-de.jpg",
        alt: "ESPN X Games Munich Facebook app UI in German",
        caption: "Munich, German summer event app",
        portrait: true,
      },
      {
        src: "/images/cases/facebook-apps/10-xgames-enablement-training.jpg",
        alt: "Title slide for X Games international event Facebook application training",
        caption: "Training materials for the X Games Facebook applications",
        board: true,
        width: 1600,
        height: 1200,
      },
    ],
    outcomes: [
      "ESPN X Games Audience apps increased engagement by 30%, across four cities (Tignes, Foz do Iguaçu, Barcelona, Munich), with a manual switch between native language and English in each one.",
    ],
    context:
      "Audience detection failed on launch day, so we shipped eight apps instead of four.",
    problem:
      "Audience detection failed on launch day. The new Audience technology for Adobe Social was meant to display a user's language or native country on its own, but it had only been tested over VPN, never at global scale. At launch it did not detect as expected, and ESPN X Games still had four cities with immovable dates.",
    opportunity:
      "Instead of four apps, we made eight. For each of the four locations, people could manually switch between the native-language experience and English. The launch fix had to be something a fan could use in the moment, not a promise that detection would catch up.\n\nThe Social App Builder templates and the application gallery were how the wider catalog of Facebook campaign apps (contests, sweepstakes, quizzes, and the rest) got stood up. ESPN was the flagship. That catalog is the secondary story.",
    constraint:
      "Audience had never been proven at global scale, only over VPN. When detection failed at launch, we still had to give people a way to see each city in a native language or in English. The event windows were fixed. The original wireframe had already assumed the user would be served a native language, or English if the language was not detected. That assumption did not hold on the day.",
    approach: [
      "Shipped eight apps instead of four, with a manual switch between the native language and English for each city.",
      "Documented Social App Builder templates and trained others to ship them.",
      "Treated ESPN X Games as the flagship, and the application gallery as the secondary story.",
    ],
    reflection:
      "The launch fix had to be something a fan could use in the moment, not a promise that detection would catch up.",
  },
  {
    slug: "darden-olive-garden-ordering",
    title: "A/B Testing with Adobe Target: Olive Garden Online Ordering",
    client: "Darden",
    sector: "Olive Garden",
    role: "UX Designer, Adobe consulting. Presales heuristic review and live testing for Darden / Olive Garden.",
    dates: "September 2017",
    featured: false,
    order: 13,
    proof: "Darden shipped the winner. Order Now back on top.",
    clearance: "public",
    platforms: ["Adobe Target", "Olive Garden ordering"],
    tags: ["Experimentation", "Conversion UX"],
    thumb: "/images/cases/darden/01-hero-online-ordering-accessibility.jpg",
    thumbAlt:
      "Olive Garden phone showing a gift-card campaign above the ordering menu",
    teaser:
      "A summer gift-card campaign was outranking Order Now, so we live-tested the designs in Adobe Target, and Darden's own audience rules decided which one to use.",
    summary:
      "A summer gift-card campaign was outranking Order Now, so we live-tested the designs in Adobe Target, and Darden's own audience rules decided which one to use.",
    metrics: [
      { value: "Target", label: "Live test with audience rules from Darden" },
      { value: "Shipped", label: "Darden used the winning design" },
      { value: "Order Now", label: "Regained the primary spot" },
    ],
    artifacts: [
      {
        src: "/images/cases/darden/01-hero-online-ordering-accessibility.jpg",
        alt: "Olive Garden phone showing a gift-card campaign above the ordering menu",
        caption: "Gift-card campaign above the menu, before Order Now was restored",
        width: 720,
        height: 405,
      },
      {
        src: "/images/cases/darden/02-challenge-presales-heuristic-review.jpg",
        alt: "Presales heuristic review of Olive Garden mobile navigation, with the gift-card campaign above Order Now",
        caption: "Presales review: the summer campaign pushed Order Now down the menu",
        slot: "challenge",
        width: 720,
        height: 405,
      },
      {
        src: "/images/cases/darden/target-ab-test-illustrative.jpg",
        alt: "Illustrative Adobe Target A/B test of Olive Garden ordering. Gift-card campaign first versus Order Now first. Actual client results are confidential.",
        caption: "Illustrative data. Actual client results are confidential.",
        slot: "approach",
        board: true,
        width: 1600,
        height: 1100,
      },
      {
        src: "/images/cases/darden/04-approach-high-resolution-compositions.jpg",
        alt: "Olive Garden mobile compositions comparing gift-card and Order Now hierarchy",
        caption:
          "Same visual weight on both variations. Only the hierarchy changes.",
        width: 720,
        height: 405,
      },
    ],
    outcomes: [
      "Darden shipped the winning design. In that variation, Order Now regained the primary spot over the gift-card campaign.",
    ],
    context:
      "A summer gift-card campaign was outranking Order Now, so we live-tested the designs in Adobe Target, and Darden's own audience rules decided which one to use.",
    problem:
      "Olive Garden's mobile site was spending its best screen on a summer gift-card campaign, and Order Now was losing the hierarchy fight.\n\nGuests who came to order were being asked to hunt for the thing the site existed to do.",
    opportunity:
      "We used Adobe Target, then called Test and Target, to live-test the experiences with different demographics at the same time. Darden provided the audience constraints (geography, individual criteria, and other elements) that defined the test groups.\n\nThe test results decided which design to use. Darden shipped the winning design. In that variation, Order Now regained the primary spot over the gift-card campaign.",
    constraint:
      "The audience rules were Darden's, not ours. We were testing inside an existing campaign system, not starting from a blank site. Geography, individual criteria, and the other elements they gave us were what defined the test groups, and those results, not a preferred comp on its own, decided the design that shipped.\n\nThe test variations were deliberately given the same visual weight so the results would not be skewed. We wanted to gain customer preference without tipping the scales by changing the visual weight of the components.\n\nThe actual test results are confidential. This case does not include specific figures.",
    approach: [
      "Live-tested the experiences in Adobe Target, with audience rules Darden provided.",
      "Gave the variations the same visual weight so the results would not be skewed.",
      "Shipped the variation the results selected, with Order Now in the primary spot.",
    ],
    reflection:
      "The test results decided which design to use. Darden shipped the winning design.",
  },
];

/** Old public slugs that should resolve to the current case. */
export const caseRedirects: Record<string, string> = {
  "espn-x-games-apps": "facebook-apps-adobe-social",
  "intel-portal-audit": "federal-portal-audit",
  "doi-platform-constraints": "federal-style-guide-constraints",
  "dow-platform-migration-mvp": "platform-migration-mvp",
  "dow-platform-modernization": "mission-platform-modernization",
  "state-total-experience": "total-experience-roadmap",
};

export function getFeaturedCases() {
  return cases
    .filter((c) => c.featured)
    .sort((a, b) => a.order - b.order);
}

export function getCaseBySlug(slug: string) {
  return cases.find((c) => c.slug === slug);
}

export function getAllCases() {
  return [...cases].sort((a, b) => a.order - b.order);
}

export function getCaseNeighbors(slug: string) {
  const ordered = getAllCases();
  const index = ordered.findIndex((item) => item.slug === slug);
  if (index === -1) return { previous: undefined, next: undefined };
  return {
    previous: index > 0 ? ordered[index - 1] : undefined,
    next: index < ordered.length - 1 ? ordered[index + 1] : undefined,
  };
}

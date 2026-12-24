import Link from "next/link"
import { doiUrl, preprints } from "@/lib/research"

export function PreprintList({ heading: Heading = "h3" }: { heading?: "h2" | "h3" }) {
  return (
    <ul className="grid list-none gap-4 md:grid-cols-2">
      {preprints.map((paper) => (
        <li key={paper.slug} className="min-w-0">
          <article id={paper.slug} className="flex h-full flex-col gap-4 rounded-xl border border-white/15 bg-lorenzo-dark p-5 md:p-7">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-wider">
              <span className="text-lorenzo-accent">{paper.topic}</span>
              <span className="text-lorenzo-light/75">Zenodo preprint · <time dateTime={paper.date}>July 2026</time></span>
            </div>
            <Heading className="text-lg font-bold leading-snug text-lorenzo-light md:text-xl">{paper.title}</Heading>
            <p className="mb-1 text-sm leading-relaxed text-lorenzo-light/80">{paper.summary}</p>
            <a
              href={doiUrl(paper.doi)}
              aria-label={`Read preprint on Zenodo: ${paper.title}`}
              className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded text-sm font-semibold text-lorenzo-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Read preprint on Zenodo <span aria-hidden="true">↗</span>
            </a>
          </article>
        </li>
      ))}
    </ul>
  )
}

export default function ResearchSection() {
  return (
    <section id="research" aria-labelledby="research-heading" className="mx-auto max-w-[1400px] scroll-mt-24 px-6 py-16 md:px-12">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
        <h2 id="research-heading" className="font-brier text-3xl font-bold uppercase text-lorenzo-light md:text-5xl">Research &amp; Preprints</h2>
        <Link href="/research" prefetch={false} className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-lorenzo-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Research page</Link>
      </div>
      <PreprintList />
    </section>
  )
}

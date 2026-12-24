import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { caseStudies } from "@/lib/case-studies"
import { featured } from "@/lib/portfolio"

type PageProps = { params: Promise<{ slug: string }> }
export const dynamicParams = false

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const study = caseStudies.find((item) => item.slug === slug)
  if (!study) return {}
  return { title: `${study.title} | Anamay Tripathy`, description: study.summary, alternates: { canonical: `/work/${slug}` } }
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params
  const study = caseStudies.find((item) => item.slug === slug)
  if (!study) notFound()
  const sections = [
    { title: "The problem", text: study.problem },
    { title: "What I built", text: study.built },
    ...(study.checked ? [{ title: "How I tested it", text: study.checked }] : []),
  ]
  const project = featured.find((item) => item.slug === study.projectSlug)
  const next = caseStudies[(caseStudies.findIndex((item) => item.slug === slug) + 1) % caseStudies.length]

  return (
    <main id="main-content" className="relative z-10 min-h-screen bg-[#14160f] text-white">
      <div className="mx-auto max-w-6xl px-5 py-7 md:px-12 md:py-10">
        <nav aria-label="Case study" className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-6 text-sm">
          <Link href="/#featured-work" className="flex min-h-11 items-center text-lorenzo-accent underline-offset-4 hover:underline">← All featured work</Link>
          <Link href="/#contact" className="flex min-h-11 items-center text-white/80 underline-offset-4 hover:underline">Contact <span aria-hidden="true" className="ml-1">→</span></Link>
        </nav>
        <article>
          <header className="pb-8 pt-10 md:pb-12 md:pt-16">
            <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-lorenzo-accent">{study.area}</p>
            <h1 className="max-w-4xl font-brier text-4xl leading-[0.95] tracking-tight sm:text-6xl md:text-7xl">{study.title}</h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80 md:text-2xl">{study.summary}</p>
            <dl className="mt-8 grid gap-4 border-y border-white/15 py-5 text-sm sm:grid-cols-2">
              <div><dt className="mb-1 font-mono text-xs uppercase tracking-wider text-lorenzo-accent">Status</dt><dd>{study.status}</dd></div>
              <div><dt className="mb-1 font-mono text-xs uppercase tracking-wider text-lorenzo-accent">Built with</dt><dd>{study.stack}</dd></div>
            </dl>
          </header>
          {project?.image && (
            <figure className="mb-10 overflow-hidden rounded-2xl border border-white/15 bg-[#10120d]">
              <div className="relative aspect-[16/10]"><Image src={project.image} alt={project.imageAlt ?? project.title} fill sizes="(max-width: 767px) 94vw, (max-width: 1152px) 90vw, 1056px" loading="eager" className="object-contain" /></div>
              <figcaption className="border-t border-white/10 px-4 py-3 text-sm text-white/75">{project.imageAlt ?? project.title}</figcaption>
            </figure>
          )}
          <div aria-label="Build notes" className="rounded-xl border border-lorenzo-accent/25 bg-[#1b2016] px-5 py-2 md:px-8">
            {sections.map((section, index) => (
              <section key={section.title} className="grid gap-2 border-b border-white/15 py-5 last:border-0 md:grid-cols-[2.75rem_1fr] md:gap-4 md:py-6">
                <p aria-hidden="true" className="font-mono text-xs text-lorenzo-accent md:pt-1">{String(index + 1).padStart(2, "0")}</p>
                <div>
                  <h2 className="font-brier text-2xl">{section.title}</h2>
                  <p className="mt-2 max-w-3xl leading-relaxed text-white/80">{section.text}</p>
                </div>
              </section>
            ))}
          </div>
          {"disclosure" in study && <aside className="mt-6 rounded-lg border border-lorenzo-accent/25 bg-lorenzo-accent/5 p-4 leading-relaxed text-white/80">{study.disclosure}</aside>}
          {study.links.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {study.links.map((link, i) => <a key={link.href} href={link.href} className={`inline-flex min-h-11 items-center rounded-lg border px-4 py-2 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 ${i === 0 ? "border-lorenzo-accent bg-lorenzo-accent text-[#11130e]" : "border-white/25 text-white"}`}>{link.label} <span aria-hidden="true" className="ml-2">→</span></a>)}
            </div>
          )}
        </article>
        <div className="mt-12 border-t border-white/15 pb-10 pt-7">
          <p className="mb-1 font-mono text-xs uppercase tracking-wider text-white/70">Next case study</p>
          <Link href={`/work/${next.slug}`} className="inline-flex min-h-11 items-center gap-2 font-brier text-2xl text-lorenzo-accent underline-offset-4 hover:underline">{next.title} <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </main>
  )
}

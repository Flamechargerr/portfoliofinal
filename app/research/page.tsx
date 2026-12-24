import type { Metadata } from "next"
import Link from "next/link"
import { PreprintList } from "@/components/research-section"
import { profile } from "@/lib/portfolio"
import { doiUrl, preprints } from "@/lib/research"

const title = "Research & Preprints | Anamay Tripathy"
const description = "Zenodo preprints by Anamay Tripathy on lightweight language-model inference and rule-based versus LLM detection in severance letters."
const url = new URL("/research", profile.site).href

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url },
  twitter: { title, description },
}

export default function ResearchPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": preprints.map((paper) => ({
      "@type": "ScholarlyArticle",
      "@id": doiUrl(paper.doi),
      name: paper.title,
      description: paper.summary,
      datePublished: paper.date,
      identifier: paper.doi,
      url: doiUrl(paper.doi),
      author: { "@type": "Person", name: "Anamay Tripathy", url: profile.site },
      isAccessibleForFree: true,
    })),
  }
  return (
    <main id="main-content" tabIndex={-1} className="relative z-10 mx-auto min-h-screen max-w-[1400px] px-6 py-14 md:px-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href="/#research" className="inline-flex min-h-11 items-center rounded text-sm font-semibold text-lorenzo-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">← Back to portfolio</Link>
      <header className="mb-8 mt-5 max-w-3xl">
        <p className="mb-2 text-sm font-bold uppercase tracking-wider text-lorenzo-accent">Anamay Tripathy</p>
        <h1 className="font-brier text-4xl font-bold uppercase text-lorenzo-light md:text-6xl">Research &amp; Preprints</h1>
        <p className="mt-4 leading-relaxed text-lorenzo-light/80">Two preprints published on Zenodo, with links to the versioned records. They are not listed as peer-reviewed publications.</p>
      </header>
      <PreprintList heading="h2" />
    </main>
  )
}

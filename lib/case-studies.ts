export const caseStudies = [
  {
    slug: "medrag",
    projectSlug: "MedRAG",
    title: "MedRAG",
    area: "Applied AI",
    status: "Research prototype",
    summary: "Make it easier to check the evidence behind an AI answer.",
    stack: "Python · FAISS · Next.js",
    problem: "A citation isn’t useful if you can’t quickly find the passage supporting the answer.",
    built: "I built a search workflow that retrieves biomedical passages, generates a cited answer, and puts the sources next to it.",
    checked: "I compared answers with and without retrieval using ROUGE-L against a supplied reference and inspected sentence-level overlap with the source passages. These are development checks, not clinical validation.",
    links: [
      { label: "Read the technical write-up", href: "/blog/medrag-production-hardened-clinical-genai-rag-platform" },
      { label: "View source on GitHub", href: "https://github.com/Flamechargerr/MedRAG" },
    ],
  },
  {
    slug: "wordforge",
    projectSlug: "wordforge",
    title: "WordForge",
    area: "Live web product",
    status: "Live",
    summary: "A daily word challenge you can play without signing up.",
    stack: "Next.js · TypeScript · Browser storage",
    problem: "Players need a quick word challenge without an account. Teachers need vocabulary activities they can print.",
    built: "I built a daily three-word scramble with progress saved in the browser, along with an anagram tool and a Classroom with free printable vocabulary lessons.",
    checked: "Browser regression tests cover reloading mid-round, progress across tabs, and play when browser storage is blocked.",
    links: [
      { label: "Play today’s scramble", href: "https://wordforge.in/practice/" },
      { label: "Explore the Classroom", href: "https://wordforge.in/classroom/" },
      { label: "View source on GitHub", href: "https://github.com/Flamechargerr/wordforge" },
    ],
  },
  {
    slug: "banking-analytics",
    projectSlug: "intellect-emi-platform",
    title: "Core Banking Analytics",
    area: "Internship",
    status: "Intellect Design Arena · Jun–Jul 2025",
    summary: "Turn recurring reports into a repeatable workflow.",
    stack: "Python · SQL · n8n",
    problem: "A core banking team needed a repeatable way to prepare recurring reports and check the underlying data.",
    built: "I automated recurring reports with Python, SQL and n8n, and built data checks and dashboards for business and engineering teams.",
    checked: null,
    disclosure: "This is a public summary of internal work. Client data, dashboards, code, and results are not shown.",
    links: [],
  },
] as const

export function caseStudyForProject(projectSlug: string) {
  return caseStudies.find((study) => study.projectSlug === projectSlug)
}

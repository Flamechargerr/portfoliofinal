"use client"

import Image from "next/image"
import Link from "next/link"
import { useRef } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion"
import { caseStudies } from "@/lib/case-studies"
import { featured } from "@/lib/portfolio"
import styles from "./project-story.module.css"

const scenes = [
  {
    slug: "medrag",
    phrase: "Can you trust the answer?",
    detail: "A citation is only useful if you can check it. I built MedRAG to put the supporting biomedical passages right next to the answer.",
    cue: "Answer → source",
    annotation: "The evidence stays visible.",
  },
  {
    slug: "banking-analytics",
    phrase: "Can the work repeat?",
    detail: "During my banking analytics internship, I automated recurring reports and built data checks for the teams using them.",
    cue: "Recurring reporting",
    annotation: "A workflow diagram, not client data.",
  },
  {
    slug: "wordforge",
    phrase: "Will someone use it again?",
    detail: "I built WordForge around one simple loop: play a fresh challenge, keep your progress, and come back tomorrow.",
    cue: "A round every day",
    annotation: "No account needed to start.",
  },
] as const

function Scene({ scene, index }: { scene: typeof scenes[number]; index: number }) {
  const ref = useRef<HTMLElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] })
  const direction = index % 2 === 0 ? 1 : -1
  const tilt = useTransform(scrollYProgress, [0, .5, 1], [18, 1, -14])
  const swivel = useTransform(scrollYProgress, [0, .5, 1], [-18 * direction, 0, 14 * direction])
  const rise = useTransform(scrollYProgress, [0, .5, 1], [32, 0, -26])
  const far = useTransform(scrollYProgress, [0, 1], [-20, 28])
  const study = caseStudies.find((item) => item.slug === scene.slug)!
  const project = featured.find((item) => item.slug === study.projectSlug)
  const ordinal = String(index + 1).padStart(2, "0")

  return (
    <article ref={ref} id={`story-${scene.slug}`} className={styles.scene} aria-labelledby={`scene-title-${scene.slug}`}>
      <div className={styles.copy}>
        <p className={styles.label}>{ordinal} / {study.area}</p>
        <h3 id={`scene-title-${scene.slug}`} className={styles.question}>{scene.phrase}</h3>
        <p>{scene.detail}</p>
        <Link href={`/work/${study.slug}`} prefetch={false} className={styles.action}>
          Explore {study.title} <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className={styles.stage} data-story-stage data-reduced={!!reducedMotion}>
        <motion.div aria-hidden="true" className={styles.gridLayer} style={reducedMotion ? undefined : { y: far }} />
        <motion.figure
          className={styles.world}
          data-story-world
          style={reducedMotion ? undefined : { rotateX: tilt, rotateY: swivel, y: rise }}
        >
          <div className={styles.backPlane} aria-hidden="true" />
          <div className={styles.screen}>
            <div className={styles.chrome} aria-hidden="true">
              <i /><i /><i /><span>{study.title}</span>
            </div>
            <div className={styles.visual}>
              {project?.image ? <Image
                src={project.image}
                alt={project.imageAlt ?? project.title}
                fill
                loading="lazy"
                sizes="(max-width: 767px) 84vw, (max-width: 1400px) 50vw, 680px"
                className="object-contain"
              /> : (
                <ol className={styles.diagram} aria-label="Illustrative recurring reporting workflow">
                  <li>Source data</li><li>Data checks</li><li>Recurring reports</li>
                </ol>
              )}
            </div>
          </div>
          <figcaption className={styles.callout}><strong>{scene.cue}</strong><span>{scene.annotation}</span></figcaption>
        </motion.figure>
      </div>
    </article>
  )
}

export default function FeaturedCaseStudies() {
  return (
    <section id="featured-work" aria-labelledby="featured-work-heading" className={styles.section}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <p className={styles.label}>Selected work / Three chapters</p>
          <h2 id="featured-work-heading">From question to working product.</h2>
          <p>A walkthrough of three choices behind my work.</p>
          <nav aria-label="Story chapters" className={styles.chapterNav}>
            <a href="#story-medrag">01 Evidence</a>
            <a href="#story-banking-analytics">02 Repeatability</a>
            <a href="#story-wordforge">03 Everyday use</a>
          </nav>
        </header>
        {scenes.map((scene, index) => <Scene key={scene.slug} scene={scene} index={index} />)}
        <a href="#selected-works" className={styles.action}>All selected works <span aria-hidden="true">↓</span></a>
      </div>
    </section>
  )
}

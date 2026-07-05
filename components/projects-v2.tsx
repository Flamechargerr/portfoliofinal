"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import { motion, useInView, useSpring, useMotionValue, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { Project, ProjectCategory, PROJECT_CATEGORIES, FALLBACK_IMAGE } from "@/lib/project-data"

// ─── Language Color Map ───────────────────────────────────────────────────
const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  JavaScript: "#f1e05a",
  "C++": "#f34b7d",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Go: "#00ADD8",
  Rust: "#dea584",
}

function getLangColor(lang: string | null) {
  return LANGUAGE_COLORS[lang || ""] || "#c8f550"
}

// ─── Relative Time Helper ─────────────────────────────────────────────────
function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  const intervals = [
    { label: "y", seconds: 31536000 },
    { label: "mo", seconds: 2592000 },
    { label: "w", seconds: 604800 },
    { label: "d", seconds: 86400 },
    { label: "h", seconds: 3600 },
  ]
  for (const i of intervals) {
    const count = Math.floor(seconds / i.seconds)
    if (count > 0) return `${count}${i.label} ago`
  }
  return "just now"
}

// ─── Animated Counter ─────────────────────────────────────────────────────
function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const motionValue = useMotionValue(0)
  const springValue = useSpring(motionValue, { stiffness: 100, damping: 30 })
  const [display, setDisplay] = useState("0")

  useEffect(() => {
    motionValue.set(value)
  }, [value, motionValue])

  useEffect(() => {
    const unsub = springValue.on("change", (v) => {
      setDisplay(Math.floor(v).toLocaleString())
    })
    return unsub
  }, [springValue])

  return <span>{display}{suffix}</span>
}

// ─── Glow Card (mouse-tracking) ───────────────────────────────────────────
function GlowCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    el.style.setProperty("--mouse-x", `${x}%`)
    el.style.setProperty("--mouse-y", `${y}%`)
  }, [])

  return (
    <div ref={ref} onMouseMove={handleMouseMove} className={`glow-card ${className}`}>
      {children}
    </div>
  )
}

// ─── 3D Tilt Card ─────────────────────────────────────────────────────────
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg)")

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    setTransform(`perspective(1000px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) scale3d(1.02, 1.02, 1.02)`)
  }, [])

  const handleMouseLeave = useCallback(() => {
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)")
  }, [])

  return (
    <div
      ref={ref}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform, transition: "transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)" }}
    >
      {children}
    </div>
  )
}

// ─── Project Card ─────────────────────────────────────────────────────────
function ProjectCard({ project, index }: { project: Project; index: number }) {
  const isFeatured = project.featured
  const langColor = getLangColor(project.language)
  const hasLive = project.homepage && project.homepage !== "N/A" && project.homepage !== "null"

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={isFeatured ? "md:col-span-2 md:row-span-2" : "col-span-1"}
    >
      <TiltCard className="h-full">
        <GlowCard className="h-full rounded-2xl border border-white/[0.06] bg-[#1a1b12]/80 backdrop-blur-sm overflow-hidden group cursor-pointer transition-all duration-500 hover:border-lorenzo-accent/30 hover:shadow-[0_0_40px_rgba(200,245,80,0.08)]">
          {/* Image */}
          <div className={`relative w-full overflow-hidden ${isFeatured ? "h-64 md:h-80" : "h-48"}`}>
            <Image
              src={project.image}
              alt={project.title}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              sizes={isFeatured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
              onError={(e) => {
                const img = e.target as HTMLImageElement
                img.src = FALLBACK_IMAGE
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a1b12] via-[#1a1b12]/40 to-transparent" />

            {/* Featured Badge */}
            {isFeatured && (
              <div className="absolute top-4 left-4 px-3 py-1.5 bg-lorenzo-accent text-lorenzo-dark text-[10px] font-bold uppercase tracking-wider rounded-full">
                Featured
              </div>
            )}

            {/* Star Badge */}
            {(project.stars || 0) > 0 && (
              <div className="absolute top-4 right-4 flex items-center gap-1.5 px-2.5 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-[11px] font-mono text-yellow-400">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                {project.stars}
              </div>
            )}
          </div>

          {/* Content */}
          <div className={`p-5 ${isFeatured ? "md:p-6" : ""}`}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-lorenzo-accent/80 px-2 py-1 rounded border border-lorenzo-accent/20 bg-lorenzo-accent/5">
                {project.category}
              </span>
              <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">
                {project.year}
              </span>
            </div>

            <h3 className={`font-brier text-white uppercase tracking-tight leading-none mb-3 group-hover:text-lorenzo-accent transition-colors duration-300 ${isFeatured ? "text-3xl md:text-4xl" : "text-xl"}`}>
              {project.title}
            </h3>

            <p className={`text-white/50 font-light leading-relaxed mb-4 ${isFeatured ? "text-sm md:text-base line-clamp-3" : "text-xs line-clamp-2"}`}>
              {project.description}
            </p>

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {project.language && (
                  <span className="flex items-center gap-1.5 text-[11px] font-mono text-white/40">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: langColor }} />
                    {project.language}
                  </span>
                )}
                <span className="text-[11px] font-mono text-white/30">
                  {timeAgo(project.updatedAt || new Date().toISOString())}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {hasLive && (
                  <a
                    href={project.homepage || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/70 border border-white/10 rounded-full hover:bg-white/10 hover:text-white transition-all"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Live ↗
                  </a>
                )}
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-lorenzo-dark bg-lorenzo-accent rounded-full hover:bg-lorenzo-accent/90 transition-all"
                  onClick={(e) => e.stopPropagation()}
                >
                  GitHub
                </a>
              </div>
            </div>
          </div>
        </GlowCard>
      </TiltCard>
    </motion.div>
  )
}

// ─── GitHub Stats Bar ─────────────────────────────────────────────────────
function GitHubStatsBar() {
  const [stats, setStats] = useState({
    totalRepos: 19,
    totalStars: 4,
    totalForks: 1,
    topLanguage: "TypeScript",
  })

  useEffect(() => {
    fetch("/api/github-stats")
      .then((r) => r.json())
      .then((data) => {
        if (!data.isFallback) {
          setStats({
            totalRepos: data.totalRepos || 19,
            totalStars: data.totalStars || 4,
            totalForks: data.totalForks || 1,
            topLanguage: data.topLanguages?.[0]?.name || "TypeScript",
          })
        }
      })
      .catch(() => {})
  }, [])

  const items = [
    { label: "Repos", value: stats.totalRepos },
    { label: "Stars", value: stats.totalStars },
    { label: "Forks", value: stats.totalForks },
    { label: "Top Language", value: stats.topLanguage, isText: true },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="glass rounded-2xl border border-white/[0.06] px-6 py-4 md:px-10 md:py-5 mt-12 flex flex-wrap items-center justify-center gap-6 md:gap-10"
    >
      {items.map((item) => (
        <div key={item.label} className="flex flex-col items-center">
          <span className="text-xl md:text-2xl font-brier text-white">
            {item.isText ? item.value : <AnimatedCounter value={item.value as number} />}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/40 mt-1">
            {item.label}
          </span>
        </div>
      ))}
    </motion.div>
  )
}

// ─── Tech Cloud ───────────────────────────────────────────────────────────
function TechCloud({ projects }: { projects: Project[] }) {
  const langs = Array.from(new Set(projects.map((p) => p.language).filter(Boolean)))
  const techs = ["React", "Next.js", "TypeScript", "Python", "TensorFlow", "Node.js", "Flask", "LangChain", "Tailwind", "FAISS", "Docker", "PostgreSQL", "MongoDB", "Git", "GitHub Actions", "Vercel", "OpenAI", "XGBoost", "Pandas", "NumPy"]

  return (
    <div className="mt-16 overflow-hidden">
      <div className="flex items-center justify-center gap-4 mb-6">
        <div className="w-8 h-px bg-lorenzo-accent/30" />
        <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30">Technologies</span>
        <div className="w-8 h-px bg-lorenzo-accent/30" />
      </div>
      <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
        {techs.map((tech, i) => (
          <motion.span
            key={tech}
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.03, duration: 0.4 }}
            className="px-3 py-1.5 text-[11px] font-mono text-white/50 border border-white/[0.08] rounded-full bg-white/[0.02] hover:border-lorenzo-accent/30 hover:text-lorenzo-accent/80 transition-all duration-300 cursor-default"
          >
            {tech}
          </motion.span>
        ))}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────
export default function ProjectsV2({ projects }: { projects: Project[] }) {
  const [activeCategory, setActiveCategory] = useState<"All" | ProjectCategory>("All")
  const containerRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(containerRef, { once: true, margin: "-100px" })

  const filtered = activeCategory === "All" ? projects : projects.filter((p) => p.category === activeCategory)

  const counts = {
    All: projects.length,
    ...Object.fromEntries(PROJECT_CATEGORIES.map((c) => [c, projects.filter((p) => p.category === c).length])),
  }

  return (
    <section id="archive" ref={containerRef} className="relative py-24 md:py-32 bg-transparent">
      {/* Section Header */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 mb-12 md:mb-16">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-center"
        >
          <h2 className="text-[12vw] md:text-[8vw] lg:text-[6vw] font-brier text-stroke text-lorenzo-accent/80 uppercase tracking-tighter leading-none mb-4">
            ARCHIVE
          </h2>
          <p className="text-sm md:text-base text-white/40 font-light tracking-wide max-w-lg mx-auto">
            {projects.length} Projects shipped across AI, Full Stack, Data, and Systems
          </p>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-2 mt-10"
        >
          {(["All", ...PROJECT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`relative px-4 py-2 text-[11px] font-bold uppercase tracking-widest rounded-full transition-all duration-300 ${
                activeCategory === cat
                  ? "text-lorenzo-dark bg-lorenzo-accent"
                  : "text-white/50 hover:text-white/80 border border-white/[0.08]"
              }`}
            >
              {cat}
              <span className={`ml-2 text-[10px] ${activeCategory === cat ? "text-lorenzo-dark/60" : "text-white/30"}`}>
                {counts[cat as keyof typeof counts]}
              </span>
            </button>
          ))}
        </motion.div>
      </div>

      {/* Project Grid */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5"
          >
            {filtered.map((project, i) => (
              <ProjectCard key={project.slug} project={project} index={i} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* GitHub Stats Bar */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <GitHubStatsBar />
      </div>

      {/* Tech Cloud */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <TechCloud projects={projects} />
      </div>
    </section>
  )
}

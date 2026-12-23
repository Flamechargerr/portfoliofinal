"use client"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"

import { useGitHub } from "./github-provider"
import { githubUrl } from "@/lib/github-data"
import { featured } from "@/lib/portfolio"

export default function CurrentWorkSection() {
    const sectionRef = useRef<HTMLElement>(null)
    const isInView = useInView(sectionRef, { once: true, amount: 0.2 })

    const snapshot = useGitHub()
    const stats = snapshot?.stats
    const currentProjects = stats?.projects.filter(repo => repo.pushedAt).slice(0, 3).map(repo => {
        const project = featured.find(p => p.slug.toLowerCase() === repo.name.toLowerCase())
        return {
            title: project?.title ?? repo.name,
            url: repo.url,
            stars: repo.stars,
            description: project?.description ?? repo.description ?? "See the latest changes on GitHub.",
            tech: repo.language ? [repo.language] : [],
            status: `Pushed ${repo.pushedAt!.slice(0, 10)} UTC`,
        }
    }) ?? []

    const counts = new Map<string, number>()
    for (const repo of stats?.projects ?? []) {
        if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
    }
    const languages = [...counts].sort((a,b) => b[1] - a[1]).slice(0, 4).map(([name, count]) => ({
        name, count, progress: Math.round(100 * count / stats!.projects.length),
    }))

    return (
        <section
            ref={sectionRef}
            className="relative py-24 bg-transparent overflow-hidden"
        >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0" style={{
                    backgroundImage: "radial-gradient(circle at 2px 2px, rgba(200,245,80,0.3) 1px, transparent 0)",
                    backgroundSize: "40px 40px"
                }} />
            </div>

            <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16"
                >
                    <div className="flex items-center justify-center gap-4 mb-6">
                        <div className="w-12 h-px bg-lorenzo-accent" />
                        <span className="text-xs font-bold uppercase tracking-widest text-lorenzo-accent">
                            CURRENT FOCUS
                        </span>
                        <div className="w-12 h-px bg-lorenzo-accent" />
                    </div>

                    <h2 className="text-5xl md:text-7xl font-brier uppercase leading-[0.9] tracking-tight">
                        <span className="text-lorenzo-light">RECENT</span>
                        <br />
                        <span className="text-lorenzo-accent">GITHUB PUSHES</span>
                    </h2>
                    <p className="mt-5 text-sm text-white/65">
                        {!snapshot ? "Loading activity…" : !stats ? "Repository details unavailable." :
                            `Original, non-archived public repositories. Checked ${new Date(stats.fetchedAt).toLocaleString("en-IN")}.`}
                        {" "}<a className="underline" href={githubUrl}>View GitHub</a>
                    </p>
                </motion.div>

                {/* Current Projects Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
                    {currentProjects.map((project, i) => (
                        <motion.div
                            key={project.url}
                            initial={{ opacity: 0, y: 30 }}
                            animate={isInView ? { opacity: 1, y: 0 } : {}}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            className="group p-6 border border-lorenzo-accent/20 hover:border-lorenzo-accent/50 bg-[#222415]/75 border border-white/15 backdrop-blur-sm transition-all"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className={`text-xs uppercase tracking-wider px-3 py-1 ${i === 0 ? "bg-blue-500/20 text-blue-400" :
                                        i === 1 ? "bg-purple-500/20 text-purple-400" :
                                            "bg-lorenzo-accent/20 text-lorenzo-accent"
                                    }`}>
                                    {project.status}
                                </span>
                                <span className="text-lorenzo-accent font-bold text-lg">
                                    ★ {project.stars}
                                </span>
                            </div>

                            <h3 className="text-xl font-brier text-lorenzo-light uppercase mb-3 group-hover:text-lorenzo-accent transition-colors">
                                <a className="break-words" href={project.url}>{project.title} ↗</a>
                            </h3>

                            <p className="text-lorenzo-light/60 text-sm mb-4 leading-relaxed">
                                {project.description}
                            </p>

                            {/* Tech Stack */}
                            <div className="flex flex-wrap gap-2">
                                {project.tech.map(tech => (
                                    <span key={tech} className="text-xs px-2 py-1 border border-lorenzo-accent/30 text-lorenzo-accent/80">
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {languages.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.5 }}
                        className="p-8 border border-lorenzo-accent/20 bg-[#222415]/50 border border-white/10"
                    >
                        <h3 className="text-2xl font-brier text-lorenzo-accent uppercase mb-6 flex items-center gap-3">
                            <span className="text-3xl">📚</span>
                            Top primary languages by repository
                        </h3>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {languages.map((skill, i) => (
                                <motion.div
                                    key={skill.name}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                                    transition={{ delay: 0.6 + i * 0.1 }}
                                    className="text-center"
                                >
                                    <div className="text-4xl mb-2">{skill.count}</div>
                                    <div className="text-lorenzo-light font-bold text-sm mb-2">{skill.name}</div>
                                    <div className="w-full h-1 bg-lorenzo-light/10">
                                        <motion.div
                                            className="h-full bg-lorenzo-accent"
                                            initial={{ width: 0 }}
                                            animate={isInView ? { width: `${skill.progress}%` } : {}}
                                            transition={{ delay: 0.8 + i * 0.1, duration: 0.8 }}
                                        />
                                    </div>
                                    <div className="text-xs text-lorenzo-light/40 mt-1">{skill.progress}% of repos</div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </div>
        </section>
    )
}

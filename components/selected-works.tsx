"use client"

import React, { useRef, useEffect, useState } from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"
import Image from "next/image"

interface Project {
    id: string
    title: string
    category: string
    year: string
    description: string
    image: string
    githubUrl: string
    liveUrl?: string | null
    language?: string
    stars?: number
}

// Active public repos — flora-fight-frenzy and above (updated June 2026)
const REPO_META: Record<string, Partial<Project>> = {
    "twitter_sentiment": {
        id: "01",
        title: "Twitter Sentiment",
        category: "NLP & Big Data",
        year: "2026",
        description: "Real-time Twitter sentiment analysis pipeline leveraging NLP models to classify public opinion and surface trending emotional signals. Built with Python and distributed computing tools.",
        image: "/images/project-twitter_sentiment.png",
    },
    "MedRAG": {
        id: "02",
        title: "MedRAG",
        category: "Clinical GenAI & RAG",
        year: "2025",
        description: "Full-stack medical RAG platform over USMLE knowledge base. Built using LangChain, FAISS, and Flask, with token-based auth, dual-LLM fallback orchestration, and real-time evaluation charts.",
        image: "/images/project-medrag.png",
        githubUrl: "https://github.com/Flamechargerr/MedRAG",
    },
    "ChargerOS": {
        id: "03",
        title: "ChargerOS",
        category: "Web OS & Emulator",
        year: "2026",
        description: "Interactive browser desktop operating system simulation built with React and TypeScript. Features a draggable window manager, a virtual Unix-style filesystem with local persistence, a terminal emulator, and 59 built-in apps.",
        image: "/images/project-chargeros-original.png",
        githubUrl: "https://github.com/Flamechargerr/ChargerOS",
    },
    "VARtificial-Intelligence": {
        id: "04",
        title: "VARtificial",
        category: "Machine Learning",
        year: "2025",
        description: "AI that makes the right call, unlike VAR. XGBoost with Elo ratings, Optuna hyper-parameter tuning, K-fold cross-validation, and a live prediction dashboard for football match outcomes.",
        image: "/images/project-vartificial.png",
    },
    "InternMailer": {
        id: "05",
        title: "InternMailer",
        category: "AI Job Automation",
        year: "2025",
        description: "AI job-application automation with autonomous job discovery, AI resume tailoring, and mass-application orchestration for data-science and ML internships. Landed an internship at Intellect Design Arena.",
        image: "/images/project-InternMailer.png",
        githubUrl: "https://github.com/Flamechargerr/InternMailer",
    },
    "ashbury-house": {
        id: "06",
        title: "Ashbury House",
        category: "Full Stack Web",
        year: "2026",
        description: "A full-stack property-management and hospitality platform with booking workflows, real-time availability, and guest-experience features.",
        image: "/images/project-ashbury-house.png",
    },
    "ai-finance-team-pai": {
        id: "07",
        title: "AI Finance Team",
        category: "Multi-Agent AI",
        year: "2026",
        description: "A multi-agent AI finance team with autonomous research, analysis, and reporting agents powering intelligent investment workflows.",
        image: "/images/project-ai-finance-team-pai.png",
    },
    "IndexForge": {
        id: "08",
        title: "IndexForge",
        category: "Data Systems",
        year: "2026",
        description: "A data indexing and search-infrastructure toolkit for building high-performance querying systems over large structured datasets.",
        image: "/images/project-IndexForge.png",
    },
    "crime-connect-fbi": {
        id: "09",
        title: "Crime Connect",
        category: "Graph Intelligence",
        year: "2025",
        description: "Centralized criminal registry & court system with an FBI-cinematic agent-level dashboard. Real-time PageRank analysis with force-directed graph rendering for 10K+ nodes using TypeScript, D3.js, and Supabase.",
        image: "/images/project-crimeconnect.png",
    },
    "HackOps": {
        id: "10",
        title: "HackOps",
        category: "Cybersecurity Training",
        year: "2025",
        description: "Interactive CTF Security Lab — password-guessing game that simulates real-world attack scenarios. Features a terminal emulator, live hint system, and auth bypass challenges built with TypeScript and Supabase.",
        image: "/images/project-hackops.png",
    },
    "smart-maps-3d": {
        id: "11",
        title: "Smart Maps 3D",
        category: "GPU Geospatial Engine",
        year: "2026",
        description: "WebGL + deck.gl rendering engine for geospatial data at 60 FPS with orbital camera dynamics, MapLibre tile layers, custom GLSL shaders, and real-time clustering of 1M+ data points.",
        image: "/images/project-smartmaps3d.png",
    },
    "flora-fight-frenzy": {
        id: "12",
        title: "Flora Fight Frenzy",
        category: "Game Dev",
        year: "2025",
        description: "An action-packed web game inspired by Plants vs. Zombies. Strategize with unique plants to defend against waves of invading creatures. Built with Java.",
        image: "/images/project-flora-fight-frenzy.png",
    },
}

const FEATURED_SLUGS = [
    "twitter_sentiment", "MedRAG", "ChargerOS", "VARtificial-Intelligence",
    "InternMailer", "ashbury-house", "ai-finance-team-pai", "IndexForge",
    "crime-connect-fbi", "HackOps", "smart-maps-3d", "flora-fight-frenzy"
]

import { ZoomParallax } from "./zoom-parallax"

const PARALLAX_IMAGES = FEATURED_SLUGS.map(slug => ({
    src: REPO_META[slug]?.image ?? "/images/tech-workspace.png",
    alt: REPO_META[slug]?.title ?? slug,
}))

export default function SelectedWorks() {
    const containerRef = useRef<HTMLDivElement>(null)
    const [projects, setProjects] = useState<Project[]>(
        FEATURED_SLUGS.map((slug, i) => ({
            id: REPO_META[slug]?.id ?? `${i + 1}`.padStart(2, '0'),
            title: REPO_META[slug]?.title ?? slug,
            category: REPO_META[slug]?.category ?? "Project",
            year: REPO_META[slug]?.year ?? "2025",
            description: REPO_META[slug]?.description ?? "",
            image: REPO_META[slug]?.image ?? "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=1600&q=80",
            githubUrl: REPO_META[slug]?.githubUrl ?? `https://github.com/Flamechargerr/${slug}`,
            liveUrl: REPO_META[slug]?.liveUrl ?? null,
            stars: undefined,
        }))
    )

    const [currentSlide, setCurrentSlide] = useState(0)

    const scrollToSlide = (index: number) => {
        if (!containerRef.current) return
        const container = containerRef.current
        const rect = container.getBoundingClientRect()
        const absoluteTop = window.pageYOffset + rect.top
        const slideHeight = window.innerHeight
        window.scrollTo({
            top: absoluteTop + index * slideHeight,
            behavior: "smooth",
        })
    }

    useEffect(() => {
        const handleScroll = () => {
            if (!containerRef.current) return
            const container = containerRef.current
            const rect = container.getBoundingClientRect()
            const totalHeight = rect.height - window.innerHeight
            if (totalHeight <= 0) return
            const progress = Math.min(Math.max(-rect.top / totalHeight, 0), 1)
            const index = Math.min(Math.floor(progress * projects.length), projects.length - 1)
            setCurrentSlide(index)
        }
        window.addEventListener("scroll", handleScroll, { passive: true })
        return () => window.removeEventListener("scroll", handleScroll)
    }, [projects.length])

    // Hydrate star counts + live URLs from API
    useEffect(() => {
        fetch("/api/github-stats")
            .then(r => r.json())
            .then((data: { allRepos?: any[] }) => {
                if (!data.allRepos?.length) return
                setProjects(prev =>
                    prev.map(p => {
                        const repoName = p.githubUrl.split("/").pop()
                        const live = data.allRepos?.find((r: any) => r.name === repoName)
                        if (!live) return p
                        return {
                            ...p,
                            stars: live.stargazers_count,
                            liveUrl: live.homepage || null,
                            language: live.language,
                        }
                    })
                )
            })
            .catch(() => {})
    }, [])

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"],
    })

    const springScroll = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001,
    })

    const x = useTransform(springScroll, [0, 1], ["0%", `-${(projects.length - 1) * 100}vw`])

    return (
        <div className="relative w-full bg-transparent">
            {/* 1. Cinematic Zoom Parallax Intro */}
            <div className="relative w-full">
                <div className="absolute top-[40vh] left-0 w-full text-center z-[5] pointer-events-none">
                    <h2 className="text-[8vw] font-brier tracking-tighter text-white uppercase drop-shadow-2xl">
                        Selected Works
                    </h2>
                    <p className="font-mono text-lorenzo-accent/80 tracking-[0.4em] uppercase text-sm mt-4">
                        {projects.length} Projects — Case Studies & Architecture
                    </p>
                </div>
                <ZoomParallax images={PARALLAX_IMAGES} />
                <div className="absolute bottom-0 left-0 w-full h-[30vh] bg-gradient-to-t from-[#1b1c11] to-transparent z-[10] pointer-events-none" />
            </div>

            {/* 2. Horizontal Scroll Project Showcase */}
            <section
                ref={containerRef}
                id="selected-works"
                className="relative bg-transparent"
                style={{ height: `${projects.length * 100}vh` }}
            >
                {/* Sticky container */}
                <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center bg-transparent z-10">

                    <div className="absolute top-8 left-6 md:left-12 md:top-12 z-50 pointer-events-none mix-blend-difference">
                        <p className="text-[10px] md:text-xs font-bold font-roboto uppercase tracking-[0.2em] text-lorenzo-accent mb-2">Selected Works</p>
                        <div className="h-px w-12 bg-lorenzo-accent/50 mb-2"></div>
                    </div>

                    <motion.div style={{ x, width: `${projects.length * 100}vw` }} className="flex h-screen">
                        {projects.map((project, index) => (
                            <div
                                key={project.id}
                                className="relative w-screen h-screen flex-shrink-0 flex items-center justify-center p-4 md:p-8"
                            >
                                <div className="relative w-[90vw] h-[70vh] md:w-[75vw] md:h-[75vh] rounded-3xl overflow-hidden group border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-md bg-[#222415]/75">
                                    <motion.div className="w-full h-full">
                                        <Image
                                            src={project.image}
                                            alt={project.title}
                                            fill
                                            sizes="100vw"
                                            className="object-cover group-hover:scale-105 transition-transform duration-[1.5s] ease-[cubic-bezier(0.25,1,0.5,1)]"
                                            onError={(e) => {
                                                const img = e.target as HTMLImageElement
                                                img.src = "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=1600&q=80"
                                            }}
                                        />
                                    </motion.div>

                                    <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent pointer-events-none" />

                                    <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 lg:p-12 flex flex-col items-start justify-end pointer-events-auto">

                                        {/* Metadata Row */}
                                        <div className="flex flex-wrap items-center gap-4 mb-3 md:mb-5">
                                            <span className="text-2xl md:text-4xl font-mono text-lorenzo-accent/80 font-light leading-none">
                                                {project.id}
                                            </span>
                                            <div className="h-px flex-1 bg-lorenzo-light/20 min-w-[30px] max-w-[80px]" />
                                            <span className="text-[9px] md:text-xs font-bold font-roboto tracking-[0.2em] uppercase text-lorenzo-light px-3 py-1 rounded-full border border-lorenzo-light/20 backdrop-blur-md bg-white/5">
                                                {project.category}
                                            </span>
                                            <span className="text-xs md:text-sm font-mono text-lorenzo-accent/60">
                                                {project.year}
                                            </span>
                                            {project.stars !== undefined && (
                                                <span className="flex items-center gap-1 text-[10px] font-mono text-yellow-400/80 border border-yellow-400/20 px-2.5 py-0.5 rounded-full bg-black/30 backdrop-blur-sm">
                                                    ⭐ {project.stars}
                                                </span>
                                            )}
                                            {project.language && (
                                                <span className="text-[10px] font-mono text-white/50 border border-white/10 px-2 py-0.5 rounded-full bg-black/20 backdrop-blur-sm">
                                                    {project.language}
                                                </span>
                                            )}
                                        </div>

                                        {/* Title */}
                                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-brier leading-[0.9] tracking-tighter text-white uppercase mb-4 drop-shadow-2xl mix-blend-overlay">
                                            {project.title}
                                        </h2>

                                        {/* Description and Actions */}
                                        <div className="w-full flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-10">
                                            <p className="text-xs md:text-base text-lorenzo-light/80 max-w-xl font-light leading-relaxed">
                                                {project.description}
                                            </p>

                                            <div className="flex items-center gap-3 shrink-0">
                                                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                                                    <button className="group relative px-6 py-3 overflow-hidden rounded-full bg-lorenzo-accent text-lorenzo-dark font-bold font-roboto uppercase text-xs md:text-sm tracking-widest transition-transform hover:scale-105">
                                                        <span className="relative z-10 flex items-center gap-2">
                                                            View on GitHub
                                                            <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                                            </svg>
                                                        </span>
                                                    </button>
                                                </a>
                                                {project.liveUrl && (
                                                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                                                        <button className="group relative px-6 py-3 overflow-hidden rounded-full bg-white/10 border border-white/20 text-white font-bold font-roboto uppercase text-xs md:text-sm tracking-widest transition-transform hover:scale-105 backdrop-blur-md">
                                                            <span className="relative z-10 flex items-center gap-2">
                                                                Live Demo ↗
                                                            </span>
                                                        </button>
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        ))}
                    </motion.div>

                    {/* Carousel Navigation Controls */}
                    <div className="absolute bottom-8 left-6 md:left-12 z-50 flex items-center gap-4 bg-black/40 backdrop-blur-md border border-white/5 px-4 py-2 rounded-full">
                        <button
                            onClick={() => currentSlide > 0 && scrollToSlide(currentSlide - 1)}
                            disabled={currentSlide === 0}
                            className="p-1 text-white hover:text-lorenzo-accent disabled:opacity-30 disabled:hover:text-white transition-colors"
                            aria-label="Previous Project"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        
                        <div className="text-xs font-mono text-white/50 tracking-wider select-none">
                            <span className="text-lorenzo-accent font-bold">{(currentSlide + 1).toString().padStart(2, '0')}</span>
                            <span className="mx-1">/</span>
                            <span>{projects.length.toString().padStart(2, '0')}</span>
                        </div>
                        
                        <button
                            onClick={() => currentSlide < projects.length - 1 && scrollToSlide(currentSlide + 1)}
                            disabled={currentSlide === projects.length - 1}
                            className="p-1 text-white hover:text-lorenzo-accent disabled:opacity-30 disabled:hover:text-white transition-colors"
                            aria-label="Next Project"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    {/* Scroll Progress Indicator */}
                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-12 z-50 pointer-events-none flex items-center gap-4">
                        <span className="text-[10px] font-bold font-roboto uppercase tracking-widest text-lorenzo-light/50">Scroll</span>
                        <div className="w-32 h-[2px] bg-lorenzo-light/20 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-lorenzo-accent outline-none"
                                style={{ scaleX: scrollYProgress, transformOrigin: 'left' }}
                            />
                        </div>
                    </div>

                </div>
            </section>
        </div>
    )
}

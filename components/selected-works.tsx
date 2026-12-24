"use client"

import { featured, projectCards } from "@/lib/portfolio"
import { projectAtScroll, scrollForProject, shouldWarmProjectImage } from "@/lib/project-navigation"
import { useGitHub } from "@/components/github-provider"
import React, { useRef, useEffect, useState } from "react"
import { motion, useScroll, useTransform, useSpring } from "framer-motion"
import Link from "next/link"
import { caseStudyForProject } from "@/lib/case-studies"
import ProjectArtwork from "./project-artwork"

import { ZoomParallax } from "./zoom-parallax"

const PARALLAX_IMAGES = ["ChargerOS", "MedRAG", "wordforge", "crime-connect-fbi", "VARtificial-Intelligence", "smart-maps-3d"].flatMap(slug => {
    const project = featured.find(item => item.slug === slug)
    return project?.image ? [{ src: project.image, alt: project.imageAlt ?? project.title }] : []
})

export default function SelectedWorks() {
    const containerRef = useRef<HTMLDivElement>(null)
    const projects = projectCards(useGitHub()?.stats ?? null)
    const [currentSlide, setCurrentSlide] = useState(0)
    const [approached, setApproached] = useState(false)

    useEffect(() => {
        const container = containerRef.current
        if (!container || typeof IntersectionObserver === "undefined") return
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            setApproached(true)
            observer.disconnect()
        }, { rootMargin: "900px 0px" })
        observer.observe(container)
        return () => observer.disconnect()
    }, [])

    const scrollToSlide = (index: number) => {
        if (!containerRef.current) return
        const container = containerRef.current
        const rect = container.getBoundingClientRect()
        const absoluteTop = window.pageYOffset + rect.top
        window.scrollTo({
            // Match the document scroll viewport used by Framer Motion, not the mobile visual viewport.
            top: absoluteTop + scrollForProject(index, rect.height, document.documentElement.clientHeight, projects.length),
            behavior: "smooth",
        })
    }

    useEffect(() => {
        const handleScroll = () => {
            if (!containerRef.current) return
            const container = containerRef.current
            const rect = container.getBoundingClientRect()
            setCurrentSlide(projectAtScroll(-rect.top, rect.height, document.documentElement.clientHeight, projects.length))
        }
        handleScroll()
        window.addEventListener("scroll", handleScroll, { passive: true })
        window.addEventListener("resize", handleScroll)
        return () => {
            window.removeEventListener("scroll", handleScroll)
            window.removeEventListener("resize", handleScroll)
        }
    }, [projects.length])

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
                        Case Studies & Architecture
                    </p>
                </div>
                <ZoomParallax images={PARALLAX_IMAGES} />
                <div className="absolute bottom-0 left-0 w-full h-[30vh] bg-gradient-to-t from-[#1b1c11] to-transparent z-[10] pointer-events-none" />
            </div>

            {/* 2. Horizontal Scroll Project Showcase */}
            <section
                ref={containerRef}
                id="selected-works"
                className="relative bg-transparent" data-project-approached={approached}
                style={{ height: `${projects.length * 100}vh` }}
            >
                {/* Sticky container */}
                <div className="sticky top-0 h-screen w-full overflow-clip flex items-center bg-transparent z-10">

                    <div className="absolute top-8 left-6 md:left-12 md:top-12 z-50 pointer-events-none mix-blend-difference">
                        <p className="text-[10px] md:text-xs font-bold font-roboto uppercase tracking-[0.2em] text-lorenzo-accent mb-2">Selected Works</p>
                        <div className="h-px w-12 bg-lorenzo-accent/50 mb-2"></div>
                    </div>

                    <motion.div style={{ x, width: `${projects.length * 100}vw` }} className="flex h-screen">
                        {projects.map((project, index) => {
                            const study = caseStudyForProject(project.slug)
                            return (
                            <div data-project-slug={project.slug} inert={index !== currentSlide}
                                key={project.id}
                                className="relative w-screen h-screen flex-shrink-0 flex items-center justify-center p-4 md:p-8"
                            >
                                <div className="relative w-[90vw] h-[70vh] md:w-[75vw] md:h-[75vh] rounded-3xl overflow-hidden group border border-white/15 shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-md bg-[#222415]/75">
                                    {project.image ? (
                                        <ProjectArtwork
                                            src={project.image}
                                            alt={project.imageAlt ?? project.title}
                                            warm={shouldWarmProjectImage(index, currentSlide, approached)}
                                        />
                                    ) : <p className="absolute left-6 top-10 z-[1] font-mono text-xs uppercase tracking-widest text-lorenzo-accent/80 md:left-12">
                                        {project.liveUrl ? "Event case study" : "Internal work · No public screenshot"}
                                    </p>}

                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent pointer-events-none" />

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
                                            {/* Live star count badge */}
                                            {project.stars !== undefined && (
                                                <span className="flex items-center gap-1 text-[10px] font-mono text-yellow-400/80 border border-yellow-400/20 px-2.5 py-0.5 rounded-full bg-black/30 backdrop-blur-sm">
                                                    ⭐ {project.stars}
                                                </span>
                                            )}
                                        </div>

                                        {/* Title */}
                                        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-brier leading-none tracking-tighter text-white uppercase mb-3 drop-shadow-lg">
                                            {project.title}
                                        </h2>

                                        {/* Description and Actions */}
                                        <div className="w-full flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-10">
                                            <p className="text-xs md:text-base text-lorenzo-light/80 max-w-xl font-light leading-relaxed">
                                                {project.description}
                                            </p>

                                            <div className="flex flex-wrap items-center gap-2 lg:gap-3">
                                                {study && <Link href={`/work/${study.slug}`} prefetch={false} className="inline-flex min-h-11 items-center rounded-full bg-lorenzo-accent px-3 md:px-5 text-lorenzo-dark font-bold uppercase text-xs tracking-wider hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                                                    Case study <span className="ml-1" aria-hidden="true">→</span>
                                                </Link>}
                                                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={`group relative inline-flex min-h-11 items-center px-3 md:px-5 py-2 overflow-hidden rounded-full font-bold font-roboto uppercase text-xs tracking-wider transition-transform hover:scale-105 ${study ? "border border-white/30 bg-black/30 text-white" : "bg-lorenzo-accent text-lorenzo-dark"}`}>
                                                        <span className="relative z-10 flex items-center gap-2">
                                                            View on GitHub
                                                            <svg className="w-4 h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                                            </svg>
                                                        </span>
                                                    </a>}
                                                {project.liveUrl && (
                                                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="group relative px-3 md:px-6 py-3 overflow-hidden rounded-full bg-white/10 border border-white/20 text-white font-bold font-roboto uppercase text-xs md:text-sm tracking-widest transition-transform hover:scale-105 backdrop-blur-md">
                                                            <span className="relative z-10 flex items-center gap-2">
                                                                {project.caseStudy ? "Official recap ↗" : "Visit site ↗"}
                                                            </span>
                                                        </a>
                                                )}
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </div>
                            )
                        })}
                    </motion.div>

                    {/* Carousel Navigation Controls */}
                    <div className="absolute bottom-8 left-6 md:left-12 z-50 flex items-center gap-4 bg-black/40 backdrop-blur-md border border-white/5 px-4 py-2 rounded-full">
                        <button
                            onClick={() => currentSlide > 0 && scrollToSlide(currentSlide - 1)}
                            disabled={currentSlide === 0}
                            className="flex size-11 items-center justify-center rounded-full text-white hover:text-lorenzo-accent focus-visible:outline focus-visible:outline-lorenzo-accent disabled:opacity-30 disabled:hover:text-white transition-colors"
                            aria-label="Previous Project"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        
                        <div aria-live="polite" className="text-xs font-mono text-white/75 tracking-wider select-none">
                            <span className="text-lorenzo-accent font-bold">{(currentSlide + 1).toString().padStart(2, '0')}</span>
                            <span className="mx-1">/</span>
                            <span>{projects.length.toString().padStart(2, '0')}</span>
                        </div>
                        
                        <button
                            onClick={() => currentSlide < projects.length - 1 && scrollToSlide(currentSlide + 1)}
                            disabled={currentSlide === projects.length - 1}
                            className="flex size-11 items-center justify-center rounded-full text-white hover:text-lorenzo-accent focus-visible:outline focus-visible:outline-lorenzo-accent disabled:opacity-30 disabled:hover:text-white transition-colors"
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

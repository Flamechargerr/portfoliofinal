"use client"

import { projectNotes } from "@/lib/portfolio"

import { useRef } from "react"
import { motion, useInView } from "framer-motion"

export default function Testimonials() {
    const sectionRef = useRef<HTMLElement>(null)
    const isInView = useInView(sectionRef, { once: true, amount: 0.2 })

    return (
        <section
            ref={sectionRef}
            id="testimonials"
            className="relative py-24 bg-transparent overflow-hidden"
        >
            {/* Background elements */}
            <div className="absolute inset-0 pointer-events-none z-0">
                {/* Large Background Text */}
                <div aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none">
                    <span className="text-[20vw] font-brier text-white/[0.01] leading-none select-none whitespace-nowrap">
                        BUILD
                    </span>
                </div>
                {/* Glowing neon orb */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-lorenzo-accent/5 rounded-full blur-[120px] pointer-events-none" />
            </div>

            <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.8 }}
                    className="mb-16 text-center"
                >
                    <div className="flex items-center justify-center gap-4 mb-6">
                        <div className="w-12 h-px bg-lorenzo-accent/40" />
                        <span className="text-xs font-bold uppercase tracking-[0.3em] text-lorenzo-accent">
                            PROJECT NOTES
                        </span>
                        <div className="w-12 h-px bg-lorenzo-accent/40" />
                    </div>

                    <h2 className="text-4xl md:text-6xl font-brier uppercase leading-[0.85] tracking-tighter">
                        <span className="block text-white">BEHIND THE</span>
                        <span className="block text-lorenzo-accent drop-shadow-md">PROJECTS</span>
                    </h2>
                </motion.div>

                {/* Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto">
                    {projectNotes.map((t, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 40, scale: 0.98 }}
                            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
                            transition={{ duration: 0.8, delay: idx * 0.2 }}
                            className="relative group h-full"
                        >
                            {/* Card Body */}
                            <div className="h-full p-8 md:p-10 rounded-2xl bg-[#222415]/75 border border-white/15 backdrop-blur-md transition-all duration-500 hover:border-lorenzo-accent/40 hover:bg-white/[0.04] flex flex-col justify-between shadow-2xl relative overflow-hidden">
                                
                                {/* Top Quote Mark Icon */}
                                <div aria-hidden="true" className="text-lorenzo-accent/10 absolute -top-4 -left-2 text-8xl font-serif select-none pointer-events-none">
                                    ✦
                                </div>

                                {/* Quote */}
                                <p className="text-white/80 text-base md:text-lg leading-relaxed font-light mb-8 italic relative z-10">
                                    {t.content}
                                </p>

                                {/* Author Info */}
                                <div className="border-t border-white/5 pt-6 flex items-center gap-4 relative z-10">
                                    {/* Monogram Avatar */}
                                    <div className="w-12 h-12 rounded-full bg-lorenzo-accent/10 border border-lorenzo-accent/30 flex items-center justify-center shrink-0">
                                        <span className="text-lorenzo-accent font-bold text-sm tracking-widest font-mono">
                                            {t.name.split(" ").map(n => n[0]).join("")}
                                        </span>
                                    </div>
                                    <div>
                                        <h4 className="text-white font-bold text-sm md:text-base tracking-wide uppercase">{t.name}</h4>
                                        <p className="text-lorenzo-accent text-xs font-semibold uppercase tracking-wider mt-0.5">{t.role}</p>
                                        <p className="text-white/40 text-[10px] uppercase tracking-widest mt-1">{t.company} • <span className="lowercase italic"><a className="underline" href={t.url}>View project ↗</a></span></p>
                                    </div>
                                </div>

                                {/* Corner decorative accent */}
                                <div className="absolute bottom-0 right-0 w-16 h-16 bg-gradient-to-tl from-lorenzo-accent/5 to-transparent rounded-tl-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}

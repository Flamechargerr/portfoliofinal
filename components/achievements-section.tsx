"use client"

import { useState, useRef } from "react"
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion"

interface Achievement {
    id: number
    title: string
    event: string
    date: string
    description: string
    type: "hackathon" | "certification" | "award" | "competition"
    position?: string
    credentialUrl?: string
    icon: string
    gradient: string
}

const achievements: Achievement[] = [
    {
        id: 10,
        title: "McKinsey.org Forward Program",
        event: "Core Skills Level",
        date: "Dec 2026",
        description: "Completed a 10-week online program in structured problem solving, communication, adaptability, and resilience.",
        type: "certification",
        icon: "🧭",
        gradient: "from-blue-700 to-cyan-600",
        credentialUrl: "https://www.credly.com/badges/ac252666-6b85-4bf7-b43b-e10568e7f1d3",
    },
    {
        id: 1,
        title: "Machine Learning",
        event: "Johns Hopkins University",
        date: "2024",
        description: "Advanced methods in regression, classification, clustering, and neural network applications.",
        type: "certification",
        icon: "🧠",
        gradient: "from-yellow-500 to-orange-400",
    },
    {
        id: 2,
        title: "IBM GenAI & LLMs",
        event: "Professional Specialization",
        date: "2025",
        description: "Prompt engineering, conversational agents, RAG architectures, and fine-tuning LLMs.",
        type: "certification",
        icon: "🤖",
        gradient: "from-purple-500 to-pink-400",
    },
    {
        id: 3,
        title: "Meta Data Analyst",
        event: "Professional Certificate",
        date: "2024",
        description: "Comprehensive data visualization, SQL query optimization, and statistical modeling with Python.",
        type: "certification",
        icon: "📊",
        gradient: "from-blue-500 to-cyan-400",
    },
    {
        id: 4,
        title: "Google Prompting Essentials",
        event: "Google Certification",
        date: "2025",
        description: "Structuring prompt scripts, context control, and AI API workflow integrations.",
        type: "certification",
        icon: "💬",
        gradient: "from-teal-500 to-emerald-400",
    },
    {
        id: 5,
        title: "Financial Planning",
        event: "Indian School of Business (ISB)",
        date: "2024",
        description: "Budgeting, portfolio risk modeling, cash flow forecasting, and financial analysis.",
        type: "certification",
        icon: "💵",
        gradient: "from-green-600 to-emerald-500",
    },
    {
        id: 6,
        title: "J.P. Morgan Quant Research",
        event: "Forage Virtual Experience",
        date: "2026",
        description: "Completed simulation modeling natural gas prices, storage contracts, and Logistic Regression credit risk modeling.",
        type: "certification",
        icon: "📈",
        gradient: "from-blue-600 to-indigo-400",
    },
    {
        id: 7,
        title: "Mastercard Consulting",
        event: "Forage Virtual Experience",
        date: "2026",
        description: "Simulation for credit card product design, strategy, and business analyst consulting workflows.",
        type: "certification",
        icon: "🎯",
        gradient: "from-red-500 to-pink-500",
    },
    {
        id: 8,
        title: "LeetCode: 250+ Solved",
        event: "Data Structures & Algorithms",
        date: "2026",
        description: "Solved 250+ coding problems focusing on dynamic programming, graphs, trees, and binary search.",
        type: "award",
        position: "Achieved",
        icon: "🌟",
        gradient: "from-orange-500 to-amber-400",
    },
    {
        id: 9,
        title: "Web Developer Executive",
        event: "E-Cell MIT Manipal",
        date: "2024 - 2025",
        description: "Led development of the MES 2025 summit website, managing event-day digital infrastructure with zero downtime.",
        type: "award",
        position: "Leadership",
        icon: "🚀",
        gradient: "from-purple-600 to-indigo-500",
    },
]

const filterOptions = [
    { key: "all", label: "All", icon: "✨" },
    { key: "award", label: "Awards", icon: "🏆" },
    { key: "certification", label: "Certifications", icon: "📜" },
]

export default function AchievementsSection() {
    const [activeFilter, setActiveFilter] = useState<string>("all")
    const [hoveredId, setHoveredId] = useState<number | null>(null)
    const sectionRef = useRef<HTMLElement>(null)
    const isInView = useInView(sectionRef, { once: true, amount: 0.1 })
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start end", "end start"]
    })

    const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"])

    const filteredAchievements = activeFilter === "all"
        ? achievements
        : achievements.filter(a => a.type === activeFilter)

    return (
        <section ref={sectionRef} className="relative py-24 bg-transparent overflow-hidden">
            {/* Parallax Background */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{ y: backgroundY }}
            >
                {/* Large Background Text */}
                <div aria-hidden="true" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none select-none">
                    <span className="text-[20vw] font-brier text-lorenzo-accent/[0.02] leading-none select-none whitespace-nowrap">
                        CERTIFIED
                    </span>
                </div>

                {/* Hexagon Grid Pattern */}
                <div className="absolute inset-0 opacity-5">
                    <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <pattern id="hexagons" width="50" height="43.4" patternUnits="userSpaceOnUse" patternTransform="scale(2)">
                                <polygon points="25,0 50,14.4 50,43.4 25,57.7 0,43.4 0,14.4" fill="none" stroke="#c8f550" strokeWidth="0.5" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#hexagons)" />
                    </svg>
                </div>
            </motion.div>

            {/* Floating Orbs */}
            <motion.div
                className="absolute top-20 left-20 w-64 h-64 bg-lorenzo-accent/5 rounded-full blur-[100px]"
                animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.5, 0.3],
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
                className="absolute bottom-20 right-20 w-48 h-48 bg-purple-500/5 rounded-full blur-[80px]"
                animate={{
                    scale: [1.2, 1, 1.2],
                    opacity: [0.2, 0.4, 0.2],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />

            <div className="max-w-[1400px] mx-auto px-6 md:px-12 relative z-10">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 1 }}
                    className="text-center mb-16"
                >
                    <motion.div
                        className="flex items-center justify-center gap-4 mb-6"
                        initial={{ scale: 0.8 }}
                        animate={isInView ? { scale: 1 } : {}}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <motion.div
                            className="w-16 h-px bg-gradient-to-r from-transparent to-lorenzo-accent"
                            initial={{ width: 0 }}
                            animate={isInView ? { width: 64 } : {}}
                            transition={{ delay: 0.3, duration: 0.8 }}
                        />
                        <span className="text-xs font-bold uppercase tracking-[0.3em] text-lorenzo-accent">
                            CREDENTIALS
                        </span>
                        <motion.div
                            className="w-16 h-px bg-gradient-to-l from-transparent to-lorenzo-accent"
                            initial={{ width: 0 }}
                            animate={isInView ? { width: 64 } : {}}
                            transition={{ delay: 0.3, duration: 0.8 }}
                        />
                    </motion.div>

                    <h2 className="text-4xl md:text-6xl lg:text-7xl font-brier uppercase leading-[0.9] tracking-tight">
                        <motion.span
                            className="block text-lorenzo-light"
                            initial={{ x: -50, opacity: 0 }}
                            animate={isInView ? { x: 0, opacity: 1 } : {}}
                            transition={{ delay: 0.4, duration: 0.8 }}
                        >
                            ACHIEVEMENTS &
                        </motion.span>
                        <motion.span
                            className="block text-transparent bg-clip-text bg-gradient-to-r from-lorenzo-accent via-lime-300 to-lorenzo-accent"
                            initial={{ x: 50, opacity: 0 }}
                            animate={isInView ? { x: 0, opacity: 1 } : {}}
                            transition={{ delay: 0.5, duration: 0.8 }}
                        >
                            CERTIFICATIONS
                        </motion.span>
                    </h2>

                    <motion.p
                        className="text-lorenzo-light/50 text-lg mt-6 max-w-2xl mx-auto"
                        initial={{ opacity: 0, y: 20 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.6, duration: 0.8 }}
                    >
                        Verified credentials from industry leaders. Every badge earned, every skill proven.
                    </motion.p>
                </motion.div>

                {/* Filter Tabs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.4 }}
                    className="flex flex-wrap justify-center gap-3 mb-12"
                >
                    {filterOptions.map((filter) => (
                        <motion.button
                            key={filter.key}
                            onClick={() => setActiveFilter(filter.key)}
                            className={`
                                relative px-6 py-3 font-bold uppercase text-sm tracking-wider rounded-full transition-all duration-300 overflow-hidden
                                ${activeFilter === filter.key
                                    ? "bg-lorenzo-accent text-lorenzo-dark shadow-[0_0_30px_rgba(200,245,80,0.4)]"
                                    : "bg-lorenzo-light/5 text-lorenzo-light/70 border border-lorenzo-light/10 hover:border-lorenzo-accent/50 hover:text-lorenzo-accent"
                                }
                            `}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <span className="flex items-center gap-2">
                                <span>{filter.icon}</span>
                                <span>{filter.label}</span>
                            </span>
                        </motion.button>
                    ))}
                </motion.div>

                {/* Achievements Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence mode="popLayout">
                        {filteredAchievements.map((achievement, index) => (
                            <motion.div
                                key={achievement.id}
                                layout
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                                transition={{ delay: index * 0.1, duration: 0.4 }}
                                className="group relative"
                                onMouseEnter={() => setHoveredId(achievement.id)}
                                onMouseLeave={() => setHoveredId(null)}
                            >
                                <motion.div
                                    className="relative h-full p-6 md:p-8 bg-[#222415]/75 border border-white/15 backdrop-blur-sm rounded-2xl overflow-hidden transition-all duration-500 group-hover:border-lorenzo-accent/50"
                                    whileHover={{ y: -8, scale: 1.02 }}
                                >
                                    {/* Background Gradient Glow */}
                                    <motion.div
                                        className={`absolute inset-0 bg-gradient-to-br ${achievement.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                                    />

                                    {/* Background Icon */}
                                    <motion.div
                                        className="absolute -right-4 -bottom-4 text-[120px] opacity-5 group-hover:opacity-15 transition-all duration-500"
                                        animate={{ scale: hoveredId === achievement.id ? 1.1 : 1 }}
                                    >
                                        {achievement.icon}
                                    </motion.div>

                                    {/* Type Badge */}
                                    <motion.div
                                        className={`inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r ${achievement.gradient} text-white text-xs font-bold uppercase tracking-wider rounded-full mb-6`}
                                        whileHover={{ scale: 1.05 }}
                                    >
                                        {achievement.type}
                                    </motion.div>

                                    {/* Icon */}
                                    <motion.div
                                        className="text-5xl mb-4 filter drop-shadow-lg"
                                        animate={{
                                            rotate: hoveredId === achievement.id ? [0, -5, 5, 0] : 0,
                                            scale: hoveredId === achievement.id ? 1.1 : 1
                                        }}
                                        transition={{ duration: 0.4 }}
                                    >
                                        {achievement.icon}
                                    </motion.div>

                                    {/* Content */}
                                    <h3 className="text-xl md:text-2xl font-bold text-lorenzo-light uppercase tracking-wider mb-2 group-hover:text-lorenzo-accent transition-colors duration-300">
                                        {achievement.title}
                                    </h3>
                                    <p className="text-lorenzo-accent font-bold text-sm uppercase tracking-wider mb-3">
                                        {achievement.event}
                                    </p>
                                    <p className="text-lorenzo-light/50 text-sm leading-relaxed mb-6">
                                        {achievement.description}
                                    </p>

                                    {/* Footer */}
                                    <div className="flex items-center justify-between pt-4 border-t border-lorenzo-light/10">
                                        <span className="text-sm font-bold text-lorenzo-light/40">{achievement.date}</span>
                                        {achievement.credentialUrl && (
                                            <a
                                                href={achievement.credentialUrl}
                                                aria-label={`Verify ${achievement.title} on Credly`}
                                                className="relative py-2 text-sm font-bold text-lorenzo-accent underline underline-offset-4 focus-visible:outline"
                                            >
                                                Verify on Credly
                                            </a>
                                        )}
                                        {achievement.position && (
                                            <motion.span
                                                className="px-4 py-1.5 bg-lorenzo-accent/20 text-lorenzo-accent text-xs font-bold uppercase rounded-full"
                                                whileHover={{ scale: 1.1 }}
                                            >
                                                {achievement.position}
                                            </motion.span>
                                        )}
                                    </div>

                                    {/* Animated bottom line */}
                                    <motion.div
                                        className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${achievement.gradient} rounded-full`}
                                        initial={{ width: 0 }}
                                        animate={{ width: hoveredId === achievement.id ? "100%" : 0 }}
                                        transition={{ duration: 0.4 }}
                                    />
                                </motion.div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>

                {/* Bottom Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    className="mt-20 flex flex-wrap justify-center gap-8 md:gap-16"
                >
                    {[
                        { value: "8+", label: "Certifications" },
                        { value: "3", label: "Industry Leaders" },
                        { value: "100%", label: "Verified" },
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            className="text-center"
                            whileHover={{ scale: 1.1 }}
                        >
                            <div className="text-4xl md:text-5xl font-brier text-transparent bg-clip-text bg-gradient-to-r from-lorenzo-accent to-lime-300">
                                {stat.value}
                            </div>
                            <div className="text-xs font-bold uppercase tracking-wider text-lorenzo-light/40 mt-2">
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    )
}

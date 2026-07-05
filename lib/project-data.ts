export type ProjectCategory = "AI/ML" | "Full Stack Web" | "Data/Systems" | "Games"

export interface Project {
    slug: string
    title: string
    category: ProjectCategory
    description: string
    image: string
    year: number
    featured: boolean
    githubUrl: string
    homepage: string | null
    language: string | null
    stars: number
    forks: number
    size: number
    updatedAt: string
}

export const ALL_REPOS: Project[] = [
    // ─── AI/ML ───────────────────────────────────────────────────────────
    {
        slug: "VARtificial-Intelligence",
        title: "VARtificial Intelligence",
        category: "AI/ML",
        description:
            "AI that makes the right call, unlike VAR. A computer-vision and ML project analyzing football decisions with real-time inference.",
        image: "/images/project-VARtificial-Intelligence.png",
        year: 2025,
        featured: true,
        githubUrl: "https://github.com/Flamechargerr/VARtificial-Intelligence",
        homepage: "https://var-tificial-intelligence.vercel.app/",
        language: "TypeScript",
        stars: 1,
        forks: 0,
        size: 3180,
    updatedAt: "2026-06-18",
    },
    {
        slug: "MedRAG",
        title: "MedRAG",
        category: "AI/ML",
        description:
            "Medical retrieval-augmented generation system with PubMed and textbook corpus loaders, FAISS/ChromaDB vector stores, and a Flask web interface.",
        image: "/images/project-MedRAG.png",
        year: 2025,
        featured: true,
        githubUrl: "https://github.com/Flamechargerr/MedRAG",
        homepage: null,
        language: "Python",
        stars: 0,
        forks: 0,
        size: 739,
    updatedAt: "2026-06-17",
    },
    {
        slug: "twitter_sentiment",
        title: "Twitter Sentiment",
        category: "AI/ML",
        description:
            "Real-time Twitter sentiment analysis pipeline leveraging NLP models to classify public opinion and surface trending emotional signals.",
        image: "/images/project-twitter_sentiment.png",
        year: 2026,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/twitter_sentiment",
        homepage: null,
        language: "Python",
        stars: 0,
        forks: 0,
        size: 1061,
    updatedAt: "2026-06-18",
    },
    {
        slug: "market-sentiment-engine",
        title: "Market Sentiment Engine",
        category: "AI/ML",
        description:
            "Financial market sentiment engine that aggregates news and social signals to generate actionable, data-driven trading insights.",
        image: "/images/project-market-sentiment-engine.png",
        year: 2026,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/market-sentiment-engine",
        homepage: null,
        language: "Python",
        stars: 0,
        forks: 0,
        size: 56,
    updatedAt: "2026-03-28",
    },
    {
        slug: "ai-finance-team-pai",
        title: "AI Finance Team (PAI)",
        category: "AI/ML",
        description:
            "A multi-agent AI finance team with autonomous research, analysis, and reporting agents powering intelligent investment workflows.",
        image: "/images/project-ai-finance-team-pai.png",
        year: 2026,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/ai-finance-team-pai",
        homepage: null,
        language: "Python",
        stars: 0,
        forks: 0,
        size: 90442,
    updatedAt: "2026-06-03",
    },

    // ─── Full Stack Web ────────────────────────────────────────────────
    {
        slug: "ChargerOS",
        title: "ChargerOS",
        category: "Full Stack Web",
        description:
            "A custom OS-inspired web dashboard and productivity environment built with modern TypeScript tooling and interactive UI paradigms.",
        image: "/images/project-ChargerOS.png",
        year: 2026,
        featured: true,
        githubUrl: "https://github.com/Flamechargerr/ChargerOS",
        homepage: null,
        language: "TypeScript",
        stars: 0,
        forks: 0,
        size: 11077,
    updatedAt: "2026-06-07",
    },
    {
        slug: "crime-connect-fbi",
        title: "Crime Connect FBI",
        category: "Full Stack Web",
        description:
            "Not just connecting clues — connecting dots with data. A full-stack crime analytics and intelligence dashboard built for real-world insight.",
        image: "/images/project-crime-connect-fbi.png",
        year: 2025,
        featured: true,
        githubUrl: "https://github.com/Flamechargerr/crime-connect-fbi",
        homepage: "https://crime-connect-fbi.vercel.app",
        language: "TypeScript",
        stars: 1,
        forks: 0,
        size: 14497,
    updatedAt: "2026-06-03",
    },
    {
        slug: "HackOps",
        title: "HackOps",
        category: "Full Stack Web",
        description:
            "A fun and interactive password-guessing game to test security and hacking skills. Built with TypeScript and modern web frameworks.",
        image: "/images/project-HackOps.png",
        year: 2025,
        featured: true,
        githubUrl: "https://github.com/Flamechargerr/HackOps",
        homepage: "https://flamechargerr.github.io/HackOps/",
        language: "TypeScript",
        stars: 1,
        forks: 0,
        size: 2477,
    updatedAt: "2026-04-28",
    },
    {
        slug: "smart-maps-3d",
        title: "Smart Maps 3D",
        category: "Full Stack Web",
        description:
            "Production-grade 3D geospatial mapping with MapLibre GL and OpenFreeMap. Real OSM building extrusions, Nominatim search, and senior-level controls.",
        image: "/images/project-smart-maps-3d.png",
        year: 2026,
        featured: true,
        githubUrl: "https://github.com/Flamechargerr/smart-maps-3d",
        homepage: null,
        language: "TypeScript",
        stars: 0,
        forks: 0,
        size: 1304,
    updatedAt: "2026-04-18",
    },
    {
        slug: "InternMailer",
        title: "InternMailer",
        category: "Full Stack Web",
        description:
            "AI job-application automation with autonomous job discovery, AI resume tailoring, and mass-application orchestration for data-science and ML internships.",
        image: "/images/project-InternMailer.png",
        year: 2025,
        featured: true,
        githubUrl: "https://github.com/Flamechargerr/InternMailer",
        homepage: "https://flamechargerr.github.io/InternMailer/",
        language: "Python",
        stars: 0,
        forks: 1,
        size: 23617,
    updatedAt: "2026-06-17",
    },
    {
        slug: "portfoliofinal",
        title: "Portfolio Final",
        category: "Full Stack Web",
        description:
            "The final iteration of a personal developer portfolio built with Next.js, TypeScript, and modern UI libraries. Deployed at anamay.vercel.app.",
        image: "/images/project-portfoliofinal.png",
        year: 2025,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/portfoliofinal",
        homepage: "https://anamay.vercel.app",
        language: "TypeScript",
        stars: 0,
        forks: 0,
        size: 161080,
    updatedAt: "2026-06-10",
    },
    {
        slug: "ashbury-house",
        title: "Ashbury House",
        category: "Full Stack Web",
        description:
            "A full-stack property-management and hospitality platform with booking workflows, real-time availability, and guest-experience features.",
        image: "/images/project-ashbury-house.png",
        year: 2026,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/ashbury-house",
        homepage: null,
        language: "JavaScript",
        stars: 0,
        forks: 0,
        size: 24199,
    updatedAt: "2026-06-05",
    },
    {
        slug: "Anamay-BMS",
        title: "Anamay BMS",
        category: "Full Stack Web",
        description:
            "BookMyShow clone built with Lovable — browse movies, view showtimes, book tickets, and select seats in real-time with secure payment integration.",
        image: "/images/project-Anamay-BMS.png",
        year: 2025,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/Anamay-BMS",
        homepage: "https://movie-fest-simulator.lovable.app/",
        language: "TypeScript",
        stars: 0,
        forks: 0,
        size: 466,
    updatedAt: "2025-06-17",
    },
    {
        slug: "Anamay-take-on-Spotify",
        title: "Anamay's Take on Spotify",
        category: "Full Stack Web",
        description:
            "A mood-based music platform with AI-driven recommendations and community-curated playlists prioritizing independent artists and offline listening.",
        image: "/images/project-Anamay-take-on-Spotify.png",
        year: 2025,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/Anamay-take-on-Spotify",
        homepage: null,
        language: "TypeScript",
        stars: 0,
        forks: 0,
        size: 162,
    updatedAt: "2025-06-17",
    },
    {
        slug: "ShelfWise",
        title: "ShelfWise",
        category: "Full Stack Web",
        description:
            "Where every click opens a new chapter. A full-stack library and book-discovery platform with personalized reading recommendations.",
        image: "/images/project-ShelfWise.png",
        year: 2025,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/ShelfWise",
        homepage: "https://bookword-bonanza-dbs-project-final.lovable.app/",
        language: "TypeScript",
        stars: 0,
        forks: 0,
        size: 243,
    updatedAt: "2025-06-17",
    },
    {
        slug: "ocean-visionary-flux-31",
        title: "Ocean Visionary Flux",
        category: "Full Stack Web",
        description:
            "An ocean-themed creative visualization and data dashboard exploring marine ecosystems through interactive web technologies and real-time rendering.",
        image: "/images/project-ocean-visionary-flux-31.png",
        year: 2025,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/ocean-visionary-flux-31",
        homepage: null,
        language: "TypeScript",
        stars: 0,
        forks: 0,
        size: 478,
    updatedAt: "2025-09-18",
    },

    // ─── Data/Systems ──────────────────────────────────────────────────
    {
        slug: "IndexForge",
        title: "IndexForge",
        category: "Data/Systems",
        description:
            "A data indexing and search-infrastructure toolkit for building high-performance querying systems over large structured datasets.",
        image: "/images/project-IndexForge.png",
        year: 2026,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/IndexForge",
        homepage: null,
        language: "Python",
        stars: 0,
        forks: 0,
        size: 880,
    updatedAt: "2026-06-03",
    },
    {
        slug: "college-labs",
        title: "College Labs",
        category: "Data/Systems",
        description:
            "A curated collection of academic lab implementations, data structures, algorithms, and system-programming experiments in Java.",
        image: "/images/project-college-labs.png",
        year: 2026,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/college-labs",
        homepage: null,
        language: "Java",
        stars: 0,
        forks: 0,
        size: 6469,
    updatedAt: "2026-06-05",
    },

    // ─── Games ─────────────────────────────────────────────────────────
    {
        slug: "flora-fight-frenzy",
        title: "Flora Fight Frenzy",
        category: "Games",
        description:
            "An action-packed web game inspired by Plants vs. Zombies. Strategize with unique plants to defend against waves of invading creatures.",
        image: "/images/project-flora-fight-frenzy.png",
        year: 2025,
        featured: false,
        githubUrl: "https://github.com/Flamechargerr/flora-fight-frenzy",
        homepage: "https://flora-fight-frenzy.vercel.app/",
        language: "Java",
        stars: 1,
        forks: 0,
        size: 59485,
    updatedAt: "2026-03-16",
    },
]

export const FEATURED_REPOS = ALL_REPOS.filter((p) => p.featured)

export const PROJECT_CATEGORIES: ProjectCategory[] = [
    "AI/ML",
    "Full Stack Web",
    "Data/Systems",
    "Games",
]

export const getReposByCategory = (category: ProjectCategory) =>
    ALL_REPOS.filter((p) => p.category === category)

export const getProjectBySlug = (slug: string) =>
    ALL_REPOS.find((p) => p.slug === slug)

export const FALLBACK_IMAGE = "/images/project-fallback.png"

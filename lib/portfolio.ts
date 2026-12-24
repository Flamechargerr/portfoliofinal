import { githubUrl, type Snapshot } from "./github-data"

export const profile = {
    site: "https://anamay.vercel.app",
    focus: "Data Science & Full Stack Development",
    contact: "Get in touch",
    location: "Mumbai, India",
    education: "B.Tech in Data Science Engineering at MIT Manipal",
    graduation: "May 2027",
    phone: "+91 9877454747",
    email: "tripathy.anamay23@gmail.com",
    linkedin: "https://www.linkedin.com/in/anamay-tripathy/",
    resume: "/resume.pdf",
}
export const bio = `I’m pursuing a ${profile.education} and expect to graduate in ${profile.graduation}. I build tools for data analysis and interactive web apps.`

export const background = {
    internship: {
        year: "June 2025 – July 2025", title: "Intern", organization: "Intellect Design Arena",
        logo: "💼", link: "https://www.intellectdesign.com",
        description: "Automated core banking reports with Python, SQL and n8n. Built data checks and dashboards for business and engineering teams.",
    },
    leadership: {
        year: "Jan 2024 – Dec 2025", title: "Operations & Web Lead", organization: "E-Cell, MIT Manipal",
        logo: "🚀", link: "https://ecellmit.in",
        description: "Led an eight-person team managing the website and logistics for the Manipal Entrepreneurship Summit.",
    },
    education: {
        year: `Aug 2023 – Expected ${profile.graduation}`, title: profile.education, organization: "Manipal Institute of Technology",
        logo: "🎓", link: "https://manipal.edu/mit.html",
        description: "Coursework in statistics, database systems, machine learning and operations research.",
    },
}
export const timeline = Object.values(background).map((event, i) => ({ ...event, position: String(i + 1).padStart(2, "0"), highlight: i === 0 }))

interface Achievement {
    id: number
    title: string
    event: string
    date: string
    description: string
    type: "certification" | "simulation" | "milestone"
    position?: string
    credentialUrl?: string
    icon: string
    gradient: string
}

export const achievements: Achievement[] = [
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
        type: "simulation",
        icon: "📈",
        gradient: "from-blue-600 to-indigo-400",
    },
    {
        id: 7,
        title: "Mastercard Consulting",
        event: "Forage Virtual Experience",
        date: "2026",
        description: "Simulation for credit card product design, strategy, and business analyst consulting workflows.",
        type: "simulation",
        icon: "🎯",
        gradient: "from-red-500 to-pink-500",
    },
    {
        id: 8,
        title: "LeetCode practice",
        event: "Data Structures & Algorithms",
        date: "2026",
        description: "Practiced dynamic programming, graphs, trees, and binary search.",
        type: "milestone",
        position: "Practice",
        icon: "🌟",
        gradient: "from-orange-500 to-amber-400",
    },
    {
        id: 9,
        title: background.leadership.title,
        event: background.leadership.organization,
        date: background.leadership.year,
        description: "Coordinated website development and event logistics for the Manipal Entrepreneurship Summit.",
        type: "milestone",
        position: "Leadership",
        icon: "🚀",
        gradient: "from-purple-600 to-indigo-500",
    },
]

export const credentials = achievements.filter(item => item.type === "certification")
export const simulations = achievements.filter(item => item.type === "simulation")
export const milestones = achievements.filter(item => item.type === "milestone")
export const careerText = timeline.map(t => `${t.title}, ${t.organization} (${t.year}). ${t.description}`).join(" ")
export const trainingText = [...credentials, ...simulations].map(c => `${c.title} (${c.event}, ${c.date})`).join(", ")

interface Project {
    slug: string
    id: string
    title: string
    category: string
    year: string
    description: string
    image?: string
    imageAlt?: string
    githubUrl?: string
    caseStudy?: boolean
    liveUrl?: string | null
    language?: string | null
    stars?: number
}

// Static map of repo name → display info (description, image, category, year)
const projects: Record<string, Omit<Project, "id" | "slug">> = {
    "ChargerOS": {
        title: "ChargerOS",
        category: "Web OS & Emulator",
        year: "2025",
        description: "Interactive browser desktop operating system simulation built with React and TypeScript. Features a draggable window manager, a virtual Unix-style filesystem with local persistence, a terminal emulator and built-in apps.",
        image: "/images/project-chargeros-apps.webp",
        imageAlt: "ChargerOS desktop running multiple built-in apps",
    },
    "MedRAG": {
        title: "MedRAG",
        category: "Literature Research",
        year: "2025",
        description: "Research prototype that retrieves biomedical passages with FAISS, generates cited answers and evaluates sentence-level support.",
        image: "/images/project-medrag-retrieval.webp",
        imageAlt: "MedRAG evidence workspace showing retrieved literature and source checks",
    },
    "wordforge": {
        title: "WordForge",
        category: "Word games and learning",
        year: "2026",
        description: "Daily word scrambles with browser-saved progress, anagram tools, and a Classroom with free printable lessons and worksheets.",
        image: "/images/project-wordforge-unscrambler.webp",
        imageAlt: "WordForge unscrambler showing the results for LISTEN",
        liveUrl: "https://wordforge.in/",
    },
    "crime-connect-fbi": {
        title: "Crime Connect",
        category: "Case management",
        year: "2025",
        description: "Centralized criminal registry & court system with an FBI-cinematic agent-level dashboard. Real-time PageRank analysis with force-directed graph rendering for graph data using TypeScript, D3.js, and Supabase.",
        image: "/images/project-crimeconnect-dashboard.webp",
        imageAlt: "Public Crime Connect demo dashboard with charts",
    },
    "HackOps": {
        title: "HackOps",
        category: "Cybersecurity Training",
        year: "2025",
        description: "Interactive CTF Security Lab — password-guessing game that simulates real-world attack scenarios. Features a terminal emulator, live hint system, and auth bypass challenges built with TypeScript and Supabase.",
        image: "/images/project-hackops.png",
    },
    "VARtificial-Intelligence": {
        title: "VARtificial",
        category: "Machine Learning",
        year: "2025",
        description: "A Premier League match predictor using pre-match form, Elo ratings and head-to-head history. A NumPy logistic regression model estimates the probabilities of a home win, draw or away win.",
        image: "/images/project-vartificial.png",
    },
    "smart-maps-3d": {
        title: "Smart Maps 3D",
        category: "Interactive Maps",
        year: "2026",
        description: "Compare walking, cycling and driving routes in Mumbai. Select a turn to see its direction and location on a 3D MapLibre map.",
        image: "/images/project-smartmaps-route.webp",
        imageAlt: "Smart Maps 3D route overview and turn list in Mumbai",
    },
    "intellect-emi-platform": {
        caseStudy: true,
        title: "Core Banking Analytics",
        category: "FinTech & Analytics",
        year: "2025",
        description: background.internship.description,
    },
    "ecell-mes-2025": {
        caseStudy: true,
        title: "E-Cell MES 2025",
        category: "Full Stack Web",
        year: "2025",
        description: background.leadership.description,
        liveUrl: "https://www.manipal.edu/news-and-events/news/manipal-entrepreneurship-summit-2025",
    },
}

export const featured = Object.entries(projects).map(([slug, project], i) => ({
    ...project, slug, id: String(i + 1).padStart(2, "0"),
}))

export function projectCards(stats: Snapshot["stats"]): Project[] {
    const live = new Map(stats?.projects.map(repo => [repo.name.toLowerCase(), repo]))
    return featured.map((project) => {
        const { slug } = project
        if (project.caseStudy) return project
        const repo = live.get(slug.toLowerCase())
        return {
            ...project,
            githubUrl: repo?.url ?? (stats ? undefined : `${githubUrl}/${slug}`),
            liveUrl: project.liveUrl ?? repo?.homepage,
            language: repo?.language, stars: repo?.stars,
        }
    })
}

export const projectNotes = ["wordforge", "MedRAG"].map(slug => {
    const item = projects[slug]
    return { name: item.title, role: item.category, company: item.year, content: item.description, url: item.liveUrl ?? `${githubUrl}/${slug}` }
})

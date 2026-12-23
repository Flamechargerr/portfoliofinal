export const account = "Flamechargerr"
export const githubUrl = `https://github.com/${account}`
export type Day = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }

function count(value: unknown): value is number {
    return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
}

export function calendar(payload: { contributions?: Day[] }, now = Date.now()) {
    const days = payload.contributions
    if (!Array.isArray(days) || days.length < 365 || days.length > 372) throw Error("Incomplete calendar")
    let previous = 0
    let total = 0
    for (const day of days) {
        const time = Date.parse(day.date)
        if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== day.date ||
            (previous && time - previous !== 86400000) || !count(day.count) ||
            !count(day.level) || day.level > 4) throw Error("Invalid contribution day")
        previous = time
        total += day.count
    }
    if (Math.abs(now - previous) > 3 * 86400000) throw Error("Stale calendar")
    return { days: days.map(({date, count, level}) => ({date, count, level})), total }
}

type Repo = {
    name: string
    description?: string | null
    private: boolean
    fork: boolean
    archived: boolean
    stargazers_count: number
    forks_count: number
    language: string | null
    homepage: string | null
    pushed_at: string | null
}

function website(raw: string | null) {
    if (!raw) return null
    try {
        const url = new URL(raw)
        return url.protocol === "https:" && !url.username && !url.password ? url.href : null
    } catch { return null }
}

export async function repositories(read: (path: string) => Promise<unknown>) {
    const repos = new Map<string, Repo>()
    // Follow all pages. Never present a partial response as the total.
    for (let page = 1; ; page++) {
        const rows = await read(`/repos?type=owner&sort=full_name&direction=asc&per_page=100&page=${page}`)
        if (!Array.isArray(rows) || rows.length > 100) throw Error("Invalid repository list")
        for (const row of rows as Repo[]) {
            if (row.private !== false || typeof row.name !== "string" || !/^[\w.-]+$/.test(row.name) ||
                typeof row.fork !== "boolean" || typeof row.archived !== "boolean" ||
                !count(row.stargazers_count) || !count(row.forks_count) ||
                !(row.language === null || typeof row.language === "string") ||
                !(row.pushed_at === null || (typeof row.pushed_at === "string" && Number.isFinite(Date.parse(row.pushed_at))))) {
                throw Error("Invalid public repository")
            }
            const key = row.name.toLowerCase()
            if (repos.has(key)) throw Error("Repository list changed during pagination")
            repos.set(key, row)
        }
        if (rows.length < 100) break
    }
    const projects = [...repos.values()].filter(r => !r.fork && !r.archived)
        .map(r => ({
            name: r.name, language: r.language, pushedAt: r.pushed_at,
            description: typeof r.description === "string" ? r.description.slice(0, 200) : null,
            stars: r.stargazers_count, forks: r.forks_count, homepage: website(r.homepage),
            url: `${githubUrl}/${r.name}`,
        }))
        .sort((a, b) => (b.pushedAt ?? "").localeCompare(a.pushedAt ?? ""))
    return {
        publicRepos: repos.size,
        stars: projects.reduce((total, r) => total + r.stars, 0),
        forks: projects.reduce((total, r) => total + r.forks, 0),
        projects,
        fetchedAt: new Date().toISOString(),
    }
}

export type Snapshot = {
    stats: Awaited<ReturnType<typeof repositories>> | null
    activity: ReturnType<typeof calendar> | null
}

import { unstable_cache } from "next/cache"
import { account, calendar, repositories } from "@/lib/github-data"

export const dynamic = "force-dynamic"

async function read(url: string, signal: AbortSignal) {
    const res = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": "portfoliofinal" },
        cache: "no-store", signal,
    })
    if (!res.ok) throw Error(`Upstream status ${res.status}`)
    return res.json()
}

// Cache only validated results. A calendar outage must not hide working repository data.
const getStats = unstable_cache(async () => {
    const signal = AbortSignal.timeout(7000)
    return repositories(path => read(`https://api.github.com/users/${account}${path}`, signal))
}, ["public-repos", account], { revalidate: 3600 })

const getActivity = unstable_cache(async () => {
    const data = await read(`https://github-contributions-api.jogruber.de/v4/${account}?y=last`, AbortSignal.timeout(5000))
    return calendar(data)
}, ["contributions", account], { revalidate: 3600 })

export async function GET() {
    const [cachedStats, cachedActivity] = await Promise.all([getStats().catch(() => null), getActivity().catch(() => null)])
    // A background revalidation can keep serving the last success during an outage.
    const now = Date.now()
    const stats = cachedStats && now - Date.parse(cachedStats.fetchedAt) <= 86400000 ? cachedStats : null
    const lastDay = cachedActivity?.days.at(-1)?.date
    const activity = lastDay && now - Date.parse(lastDay) <= 3 * 86400000 ? cachedActivity : null
    return Response.json({ stats, activity }, {
        status: stats || activity ? 200 : 503,
        headers: { "Cache-Control": "no-store" },
    })
}

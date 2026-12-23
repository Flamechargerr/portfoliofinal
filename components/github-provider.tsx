"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import type { Snapshot } from "@/lib/github-data"

const GitHub = createContext<Snapshot | undefined>(undefined)
export const useGitHub = () => useContext(GitHub)

export function GitHubProvider({ children }: { children: ReactNode }) {
    const [data, setData] = useState<Snapshot>()
    useEffect(() => {
        let active = true
        let timer: ReturnType<typeof setTimeout>
        let controller: AbortController | undefined
        async function refresh() {
            controller = new AbortController()
            const deadline = setTimeout(() => controller?.abort(), 12000)
            let next: Snapshot = { stats: null, activity: null }
            try {
                const res = await fetch("/api/github-stats", { signal: controller.signal })
                if (res.ok) {
                    const body = await res.json()
                    if (body && "stats" in body && "activity" in body) next = body
                }
            } catch {
                // Keep the static portfolio usable when the network is unavailable.
            } finally {
                clearTimeout(deadline)
            }
            if (!active) return
            setData(next)
            timer = setTimeout(refresh, next.stats && next.activity ? 3600000 : 300000)
        }
        refresh()
        return () => {
            active = false
            controller?.abort()
            clearTimeout(timer)
        }
    }, [])
    return <GitHub.Provider value={data}>{children}</GitHub.Provider>
}

"use client"

import { useEffect, useRef, useState, useCallback } from "react"

const TOTAL_FRAMES = 240
const FRAME_PATH = "/core-frames"
const FRAME_PREFIX = "frame_"
const BRAND_LIME = "#c8f550"

function getFrameSrc(index: number): string {
    const num = String(index + 1).padStart(4, "0")
    return `${FRAME_PATH}/${FRAME_PREFIX}${num}.webp`
}

export default function ScrollScrubBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const imagesRef = useRef(new Map<number, HTMLImageElement>())
    const currentFrameRef = useRef(0)
    const [loaded, setLoaded] = useState(false)

    // ─── CANVAS DRAW FRAME ──────────────────────────────────────────
    const drawFrame = useCallback((frameIndex: number) => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        const images = imagesRef.current
        const nearest = [...images.keys()].reduce((best, index) =>
            Math.abs(index - frameIndex) < Math.abs(best - frameIndex) ? index : best, -Infinity)
        const img = images.get(nearest)
        if (!img || !img.complete || !img.naturalWidth) return

        const dpr = window.devicePixelRatio || 1
        const rect = canvas.getBoundingClientRect()

        // Set dimensions with respect to DPI for sharp graphics
        if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
            canvas.width = rect.width * dpr
            canvas.height = rect.height * dpr
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

        ctx.clearRect(0, 0, rect.width, rect.height)

        const imgAspect = img.naturalWidth / img.naturalHeight
        const canvasAspect = rect.width / rect.height
        let drawW: number, drawH: number, offX: number, offY: number

        // Cover-fit math
        if (imgAspect > canvasAspect) {
            drawW = rect.width
            drawH = rect.width / imgAspect
            offX = 0
            offY = (rect.height - drawH) / 2
        } else {
            drawH = rect.height
            drawW = rect.height * imgAspect
            offX = (rect.width - drawW) / 2
            offY = 0
        }

        ctx.drawImage(img, offX, offY, drawW, drawH)
    }, [])

    // ─── FALLBACK ANIMATION (RUNS WHEN FRAMES ARE MISSING) ───────────
    useEffect(() => {
        if (loaded || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext("2d")
        if (!ctx) return

        let animationId: number
        
        const resizeCanvas = () => {
            const rect = canvas.getBoundingClientRect()
            const dpr = window.devicePixelRatio || 1
            canvas.width = rect.width * dpr
            canvas.height = rect.height * dpr
            ctx.scale(dpr, dpr)
        }
        resizeCanvas()
        window.addEventListener("resize", resizeCanvas)

        const particles: { x: number; y: number; speed: number; char: string }[] = []
        for (let i = 0; i < 40; i++) {
            particles.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                speed: Math.random() * 2 + 1,
                char: Math.random() > 0.5 ? "1" : "0"
            })
        }

        const drawFallback = (time: number) => {
            const width = canvas.width / (window.devicePixelRatio || 1)
            const height = canvas.height / (window.devicePixelRatio || 1)

            ctx.fillStyle = "#1b1c11" // Brand dark bg
            ctx.fillRect(0, 0, width, height)

            // Draw a subtle animated grid
            ctx.strokeStyle = "rgba(200, 245, 80, 0.03)"
            ctx.lineWidth = 0.5
            const gridSize = 60
            const offsetX = (time * 0.02) % gridSize
            const offsetY = (time * 0.02) % gridSize

            for (let x = offsetX; x < width; x += gridSize) {
                ctx.beginPath()
                ctx.moveTo(x, 0)
                ctx.lineTo(x, height)
                ctx.stroke()
            }
            for (let y = offsetY; y < height; y += gridSize) {
                ctx.beginPath()
                ctx.moveTo(0, y)
                ctx.lineTo(width, y)
                ctx.stroke()
            }

            // Draw floating matrix code packets
            ctx.fillStyle = "rgba(200, 245, 80, 0.15)"
            ctx.font = "10px Geist Mono, monospace"
            particles.forEach((p) => {
                p.y += p.speed
                if (p.y > height) {
                    p.y = -20
                    p.x = Math.random() * width
                }
                ctx.fillText(p.char, p.x, p.y)
                if (Math.random() > 0.98) {
                    p.char = Math.random() > 0.5 ? "1" : "0"
                }
            })

            // Draw a dashboard HUD prompt explaining what is needed
            ctx.fillStyle = "rgba(200, 245, 80, 0.4)"
            ctx.font = "9px Geist Mono, monospace"
            ctx.textAlign = "center"
            ctx.fillText("SYSTEM BACKGROUND SYNC // STANDBY // READY FOR AI VIDEO SEQUENCE", width / 2, height - 40)

            animationId = requestAnimationFrame(drawFallback)
        }

        animationId = requestAnimationFrame(drawFallback)

        return () => {
            window.removeEventListener("resize", resizeCanvas)
            cancelAnimationFrame(animationId)
        }
    }, [loaded])

    // Load just the nearby decorative frames, at low priority. Fast scrolls skip
    // intermediate downloads instead of queueing the entire animation on entry.
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
        if (connection?.saveData) return
        const cache = imagesRef.current
        const pending = new Map<number, HTMLImageElement>()
        const failed = new Set<number>()
        let direction = 1
        let timer: ReturnType<typeof setTimeout> | undefined
        let animation = 0
        let disposed = false
        let firstFrame = true

        const pump = () => {
            if (disposed || document.hidden) return
            const step = window.innerWidth < 768 ? 4 : 1
            const target = Math.floor(currentFrameRef.current / step) * step
            const wanted = [target, target + direction * step, target - direction * step]
            for (const index of wanted) {
                if (pending.size >= 2) break
                if (index < 0 || index >= TOTAL_FRAMES || cache.has(index) || pending.has(index) || failed.has(index)) continue
                const img = new Image()
                img.fetchPriority = "low"
                img.decoding = "async"
                pending.set(index, img)
                const complete = (ok: boolean) => {
                    pending.delete(index)
                    if (disposed) return
                    if (ok) {
                        cache.set(index, img)
                        if (cache.size > 24) {
                            const farthest = [...cache.keys()].sort((a, b) =>
                                Math.abs(b - currentFrameRef.current) - Math.abs(a - currentFrameRef.current))[0]
                            cache.delete(farthest)
                        }
                        if (firstFrame) {
                            firstFrame = false
                            setLoaded(true)
                        }
                        cancelAnimationFrame(animation)
                        animation = requestAnimationFrame(() => drawFrame(currentFrameRef.current))
                    } else {
                        failed.add(index)
                    }
                    if (!timer) pump()
                }
                img.onload = () => complete(true)
                img.onerror = () => complete(false)
                img.src = getFrameSrc(index)
            }
        }

        const update = () => {
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight
            const progress = height > 0 ? Math.max(0, Math.min(1, scrollY / height)) : 0
            const index = Math.min(TOTAL_FRAMES - 1, Math.floor(progress * TOTAL_FRAMES))
            if (index !== currentFrameRef.current) direction = index > currentFrameRef.current ? 1 : -1
            currentFrameRef.current = index
            cancelAnimationFrame(animation)
            animation = requestAnimationFrame(() => drawFrame(index))
            clearTimeout(timer)
            timer = setTimeout(() => { timer = undefined; pump() }, 100)
        }

        if (document.readyState === "complete") update()
        else window.addEventListener("load", update, { once: true })
        window.addEventListener("scroll", update, { passive: true })
        window.addEventListener("resize", update)
        document.addEventListener("visibilitychange", update)
        return () => {
            disposed = true
            window.removeEventListener("load", update)
            window.removeEventListener("scroll", update)
            window.removeEventListener("resize", update)
            document.removeEventListener("visibilitychange", update)
            clearTimeout(timer)
            cancelAnimationFrame(animation)
            for (const img of pending.values()) {
                img.onload = null
                img.onerror = null
            }
            cache.clear()
        }
    }, [drawFrame])

    return (
        <>
            {/* The global background canvas */}
            <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="fixed inset-0 w-full h-full z-0 pointer-events-none object-cover transition-opacity duration-700"
                style={{
                    opacity: 0.28,
                    mixBlendMode: "screen",
                }}
            />

            {/* Glowing vignette overlay to maintain high contrast with text */}
            <div 
                className="fixed inset-0 pointer-events-none z-[1] opacity-60"
                style={{
                    background: "radial-gradient(circle at 50% 50%, transparent 20%, rgba(27, 28, 17, 0.4) 60%, rgba(27, 28, 17, 0.95) 100%)"
                }}
            />

        </>
    )
}

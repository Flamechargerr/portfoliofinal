"use client"

import { useState } from "react"
import Image from "next/image"
import charger from "@/public/images/project-chargeros-apps.webp"
import medrag from "@/public/images/project-medrag-retrieval.webp"
import wordforge from "@/public/images/project-wordforge-unscrambler.webp"
import crime from "@/public/images/project-crimeconnect-dashboard.webp"
import hackops from "@/public/images/project-hackops.png"
import vartificial from "@/public/images/project-vartificial.png"
import maps from "@/public/images/project-smartmaps-route.webp"

const previews: Record<string, string | undefined> = {
  "/images/project-chargeros-apps.webp": charger.blurDataURL,
  "/images/project-medrag-retrieval.webp": medrag.blurDataURL,
  "/images/project-wordforge-unscrambler.webp": wordforge.blurDataURL,
  "/images/project-crimeconnect-dashboard.webp": crime.blurDataURL,
  "/images/project-hackops.png": hackops.blurDataURL,
  "/images/project-vartificial.png": vartificial.blurDataURL,
  "/images/project-smartmaps-route.webp": maps.blurDataURL,
}

export default function ProjectArtwork({ src, alt, warm }: { src: string; alt: string; warm: boolean }) {
  const [fallback, setFallback] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ready, setReady] = useState(false)
  const blur = previews[src]

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#14160e] md:aspect-auto md:h-full">
      {blur && !ready && <div aria-hidden="true" className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-top opacity-50 blur-xl" style={{ backgroundImage: `url("${blur}")` }} />}
      {!failed ? <Image
        key={fallback ? "original" : "optimized"}
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 767px) 90vw, 75vw"
        loading={warm ? "eager" : "lazy"}
        unoptimized={fallback}
        onLoad={() => setReady(true)}
        onError={() => {
          setReady(false)
          if (fallback) setFailed(true)
          else setFallback(true)
        }}
        className="object-contain object-top transition-transform duration-700 motion-reduce:transition-none md:object-cover md:object-center md:group-hover:scale-105"
      /> : <p className="relative p-4 text-sm text-white">Screenshot unavailable</p>}
    </div>
  )
}

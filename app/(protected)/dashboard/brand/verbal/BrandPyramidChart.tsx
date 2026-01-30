"use client"

import React, { useMemo, useState } from "react"

type BrandPyramidProps = {
  layers?: number
  aspectRatio?: string
  pyramid?: { [key: string]: string[] | undefined } | null
}

type SectionMap = {
  key: string
  title: string
  desc: string
  layerIndex: number
}

export default function BrandPyramidChart({
  layers = 6,
  aspectRatio = "4 / 5",
  pyramid = null,
}: BrandPyramidProps) {
  const viewW = 1000
  const viewH = 920
  const cx = viewW / 2

  const horizontalPadding = 80
  const baseHalf = cx - horizontalPadding

  const spaceBetweenLayers = 14
  const visualLayerHeight =
    (viewH - spaceBetweenLayers * (layers - 1)) / layers

  const [activeLayer, setActiveLayer] = useState<number | null>(null)

  const polygons = useMemo(() => {
    return Array.from({ length: layers }, (_, i) => {
      const visualTop = i * (visualLayerHeight + spaceBetweenLayers)
      const visualBottom = visualTop + visualLayerHeight

      const topHalf = (visualTop / viewH) * baseHalf
      const bottomHalf = (visualBottom / viewH) * baseHalf

      const centerY = (visualTop + visualBottom) / 2
      const layerWidth = (topHalf + bottomHalf)

      return {
        layerIndex: i,
        points: `${cx - topHalf},${visualTop} ${cx + topHalf},${visualTop} ${cx + bottomHalf},${visualBottom} ${cx - bottomHalf},${visualBottom}`,
        centerY,
        layerWidth,
        visualTop,
        visualBottom,
      }
    })
  }, [layers, visualLayerHeight, spaceBetweenLayers, baseHalf, viewH, cx])

  const sections: SectionMap[] = [
    {
      key: "look_and_feel",
      title: "Look & Feel",
      desc: "Most visible brand layer — your visual identity, design language, and aesthetic presence that customers experience first.",
      layerIndex: 0,
    },
    {
      key: "behaviour",
      title: "Behaviour",
      desc: "How the brand consistently acts and responds across all touchpoints and interactions.",
      layerIndex: 1,
    },
    {
      key: "tone_of_voice",
      title: "Tone of Voice",
      desc: "The distinctive way your brand communicates — the personality expressed through language and messaging.",
      layerIndex: 2,
    },
    {
      key: "attributes_and_benefits",
      title: "Attributes & Benefits",
      desc: "The tangible features you offer and the meaningful value they create for your audience.",
      layerIndex: 3,
    },
    {
      key: "culture",
      title: "Culture",
      desc: "The internal environment and practices that shape how your organisation operates day-to-day.",
      layerIndex: 4,
    },
    {
      key: "values_and_beliefs",
      title: "Values & Beliefs",
      desc: "Least visible but most impactful — the fundamental principles that guide every decision and action.",
      layerIndex: 5,
    },
  ]

  const isActive = (idx: number | null) => activeLayer === idx

  const activeSection = sections.find((s) => s.layerIndex === activeLayer)

  // Get short labels for pyramid layers
  const getShortLabel = (layerIndex: number): string => {
    const labels = [
      "L&F",
      "Behaviour",
      "Tone",
      "A&B",
      "Culture",
      "Values",
    ]
    return labels[layerIndex] || ""
  }

  const Card: React.FC<{ section: SectionMap }> = ({ section }) => {
    const tags = pyramid?.[section.key] ?? []
    const active = isActive(section.layerIndex)

    return (
      <div
        role="button"
        tabIndex={0}
        onMouseEnter={() => setActiveLayer(section.layerIndex)}
        onMouseLeave={() => setActiveLayer(null)}
        className={`
          relative rounded-2xl p-[1.5px]
          transition-all duration-300 ease-out cursor-pointer
          ${active ? "scale-[1.02]" : "hover:scale-[1.02]"}
        `}
        style={{
          background: active
            ? "linear-gradient(90deg, #CC3B3B, #AA378C, #65ADE0)"
            : "transparent",
        }}
      >
        {/* Inner card */}
        <div
          className={`
            rounded-2xl p-5 h-full
            bg-zinc-950
            border border-zinc-800
            ${active ? "shadow-lg border-transparent" : ""}
          `}
        >
          <div className="flex flex-col gap-3">
            <div>
              <h4 className="text-sm font-semibold">{section.title}</h4>
              <p className="text-xs text-zinc-400">{section.desc}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              {tags.length === 0 ? (
                <span className="text-xs text-zinc-500">No keywords</span>
              ) : (
                tags.map((t) => (
                  <span
                    key={t}
                    className={`px-3 py-1 text-xs rounded-full border
                      ${active
                        ? "bg-white text-black border-white"
                        : "text-zinc-300 border-zinc-700"
                      }`}
                  >
                    {t}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <section className="w-full min-h-screen py-8 sm:py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10">

          {/* Pyramid Column */}
          <div className="flex flex-col items-center justify-start gap-3 sm:gap-4">

            {/* Pyramid SVG */}
            <div className="w-full max-w-[320px] sm:max-w-[480px] lg:max-w-[560px]" style={{ aspectRatio }}>
              <svg viewBox={`0 0 ${viewW} ${viewH}`} className="w-full h-full">
                <defs>
                  <linearGradient id="pyrGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#CC3B3B" />
                    <stop offset="50%" stopColor="#AA378C" />
                    <stop offset="100%" stopColor="#65ADE0" />
                  </linearGradient>

                  <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="8" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {polygons.map((p) => {
                  const active = isActive(p.layerIndex)
                  const section = sections[p.layerIndex]
                  const shortLabel = getShortLabel(p.layerIndex)

                  // Calculate appropriate font size based on layer width
                  const fontSize = Math.min(42, Math.max(24, p.layerWidth * 0.12))

                  return (
                    <g key={p.layerIndex}>
                      <polygon
                        points={p.points}
                        fill={active ? "url(#pyrGrad)" : "#ffffff"}
                        stroke={active ? "rgba(255,255,255,0.9)" : "transparent"}
                        strokeWidth={active ? 3 : 0}
                        filter={active ? "url(#softGlow)" : undefined}
                        onMouseEnter={() => setActiveLayer(p.layerIndex)}
                        onMouseLeave={() => setActiveLayer(null)}
                        className={`transition-all duration-300 cursor-pointer origin-center ${active ? "opacity-100" : "opacity-95 hover:opacity-100"
                          }`}
                        style={{
                          transform: active ? "scale(1.015)" : "scale(1)",
                          transformOrigin: `${cx}px ${p.centerY}px`,
                        }}
                      />
                      {/* Layer text - using short labels for top layers */}
                      <text
                        x={cx}
                        y={p.centerY + fontSize * 0.35}
                        textAnchor="middle"
                        fontSize={fontSize}
                        fontWeight="600"
                        fill={active ? "#ffffff" : "#0a0a0a"}
                        className="pointer-events-none select-none transition-all duration-300"
                        style={{
                          fontFamily: "'Inter', system-ui, sans-serif",
                          letterSpacing: "-0.02em",
                        }}
                      >
                        {p.layerIndex === 0 ? shortLabel : section.title}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

{/* Cue Card */}
<div
  className={`
    relative w-full
    rounded-3xl
    border border-zinc-800
    bg-zinc-950
    min-h-[180px] sm:min-h-[160px]
    overflow-hidden
    transition-all duration-300
    ${activeSection ? "shadow-lg" : ""}
  `}
>
  {/* Height anchor (controls natural height) */}
  <div className="p-4 sm:p-5 opacity-0 pointer-events-none">
    {activeSection ? (
      <>
        <h3 className="text-base sm:text-lg font-semibold">
          {activeSection.title}
        </h3>
        <p className="text-sm leading-relaxed">
          {activeSection.desc}
        </p>
        <span className="text-xs">
          Layer {activeSection.layerIndex + 1} of {layers}
        </span>
      </>
    ) : (
      <p className="text-sm">
        Hover on the pyramid layers to explore brand dimensions
      </p>
    )}
  </div>

  {/* Animated content */}
  <div className="absolute inset-0 p-4 sm:p-5">
    {/* Active content */}
    <div
      className={`
        transition-all duration-300 ease-out
        ${activeSection
          ? "opacity-100 translate-y-0 blur-0"
          : "opacity-0 translate-y-2 blur-sm pointer-events-none"
        }
      `}
    >
      {activeSection && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            {/* Gradient dot */}
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{
                background:
                  "linear-gradient(90deg, #CC3B3B, #AA378C, #65ADE0)",
              }}
              aria-hidden="true"
            />

            <h3 className="text-base sm:text-lg font-semibold text-foreground">
              {activeSection.title}
            </h3>
          </div>

          <p className="text-sm text-muted-foreground leading-relaxed">
            {activeSection.desc}
          </p>

          <span className="text-xs text-muted-foreground/60 uppercase tracking-wider">
            Layer {activeSection.layerIndex + 1} of {layers}
          </span>
        </div>
      )}
    </div>

    {/* Placeholder */}
    <div
      className={`
        transition-all duration-300 ease-out
        ${activeSection
          ? "opacity-0 -translate-y-2 blur-sm pointer-events-none"
          : "opacity-100 translate-y-0 blur-0"
        }
      `}
    >
      <div className="flex items-center gap-3 text-muted-foreground">
        <svg
          className="w-5 h-5 flex-shrink-0 opacity-60"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"
          />
        </svg>
        <p className="text-sm">
          Hover on the pyramid layers to explore brand dimensions
        </p>
      </div>
    </div>
  </div>
</div>

</div>

          {/* Cards Column */}
          <div className="flex flex-col gap-3 sm:gap-4 rounded-3xl">
            {sections.map((s) => (
              <Card key={s.key} section={s} />
            ))}
          </div>

        </div>
      </div>
    </section>
  )
}

"use client"
import Link from "next/link"
import { PanelLeft, ChevronRight } from "lucide-react"
import React, { useEffect, useState } from "react"
import { useOnboarding } from "@/_providers/onboarding-provider"
import { getAudienceResults } from "@/_lib/onboarding-api"
import Box from "@mui/material/Box"
import MUISlider from "@mui/material/Slider"
import { TextAnimate } from "@/registry/magicui/text-animate"
import { ShineBorder } from "@/components/ui/shine-border"
import { AskAIButton } from "../../_components/AskAIButton";

type SliderScore = { auto?: boolean; value?: number };
type SliderOption = { label: string; value: number };
type SliderQuestion = {
  id: string;
  slug: string;
  question_type?: string;
  title?: string;
  question_text?: string;
  description?: string;
  options?: SliderOption[];
  display_order?: number;
  default_value?: number;
};
type AudienceResults = {
  id: string;
  brand_id: string;
  session_id: string;
  demographics?: Record<string, unknown>;
  slider_scores?: Record<string, SliderScore>;
  ai_summary?: Record<string, unknown>;
  slider_questions?: SliderQuestion[];
};

export default function BrandAudiencePage() {
  const { brand, isLoading } = useOnboarding()
  const [audience, setAudience] = useState<AudienceResults | null>(null)

  useEffect(() => {
    if (isLoading) return
    if (!brand?.brand_id) return
    let cancelled = false
    const load = async (attempt = 0) => {
      try {
        const res = await getAudienceResults(brand.brand_id)
        if (!cancelled) setAudience(res)
      } catch {
        if (attempt < 2) {
          setTimeout(() => load(attempt + 1), 600)
        }
      }
    }
    load()
    return () => { cancelled = true }
  }, [isLoading, brand?.brand_id])

  const sliderQuestions: SliderQuestion[] =
    (audience?.slider_questions || []).filter(q => (q.question_type || "slider") === "slider");

  const ai = (audience?.ai_summary ?? null) as { summary?: string; tips?: string[] } | null
  const [showSummary, setShowSummary] = useState(false)
  const [typedSummary, setTypedSummary] = useState("")

  useEffect(() => {
    setShowSummary(false)
    setTypedSummary("")
    if (ai?.summary) {
      const t = setTimeout(() => setShowSummary(true), 50)
      return () => clearTimeout(t)
    }
    return
  }, [ai?.summary])

  useEffect(() => {
    if (!showSummary || !ai?.summary) return
    let i = 0
    const s = ai.summary
    const id = window.setInterval(() => {
      i++
      setTypedSummary(s.slice(0, i))
      if (i >= s.length) window.clearInterval(id)
    }, 12)
    return () => window.clearInterval(id)
  }, [showSummary, ai?.summary])

  const typingDone = !!(showSummary && ai?.summary && typedSummary.length >= ai.summary.length)

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 w-full">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="space-y-4">
          <div className="flex items-center text-sm text-zinc-500 space-x-2">
            <PanelLeft className="w-4 h-4" />
            <span>|</span>
            <Link href="/dashboard/brand" className="hover:text-white transition-colors">
              Brand dashboard
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-zinc-300">Audience</span>
          </div>
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-light tracking-wide text-white">Audience</h1>


            <AskAIButton
              prompt={`
Explain this brand’s audience profile in simple terms.
Break down the demographics, mindset, and intent.
Also suggest how this audience should influence messaging and visuals.
    `}
            />
          </div>

        </div>

        <div className="space-y-6">
          <div className="border border-zinc-800 rounded-4xl bg-zinc-950 p-6 md:p-8 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Left side - Illustration */}
              <div className="flex flex-col items-stretch gap-4">
                <div className="w-full h-64 md:h-72 rounded-lg bg-gradient-to-br from-teal-400 via-teal-500 to-emerald-400 flex items-center justify-center overflow-hidden">
                  <svg
                    viewBox="0 0 200 200"
                    className="w-full h-full"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Simplified illustration SVG */}
                    <circle cx="100" cy="40" r="20" fill="#fbbf24" />
                    <rect x="80" y="65" width="40" height="35" rx="5" fill="#fbbf24" />
                    <rect x="70" y="105" width="20" height="50" fill="#7c3aed" />
                    <rect x="110" y="105" width="20" height="50" fill="#7c3aed" />
                    <circle cx="55" cy="85" r="12" fill="#f472b6" />
                    <circle cx="145" cy="85" r="12" fill="#f472b6" />
                    <circle cx="100" cy="140" r="25" fill="#06b6d4" opacity="0.6" />
                  </svg>
                </div>
                {ai?.summary && (
                  <div
                    className={`${showSummary
                      ? "opacity-100 translate-y-0 blur-0"
                      : "opacity-0 translate-y-1 blur-sm"
                      } transition-all duration-700`}
                  >
                    <div className="relative rounded-3xl p-[1.5px] overflow-hidden">
                      {/* Animated gradient border */}
                      <ShineBorder
                        shineColor={["#CC3B3B", "#AA378C", "#65ADE0"]}
                        className="rounded-3xl"
                      />

                      {/* Actual content card */}
                      <div
                        className="relative z-10 rounded-[22px] p-5"
                        style={{
                          background:
                            "linear-gradient(135deg, rgba(204,59,59,0.12), rgba(170,55,140,0.10), rgba(101,173,224,0.10))",
                        }}
                      >

                        {/* Header */}
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-[10px] uppercase tracking-widest text-zinc-400">
                            AI insight
                          </span>
                          <span className="h-px flex-1" />
                        </div>

                        {/* Summary text */}
                        <div className="text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap">
                          <TextAnimate animation="blurInUp" by="word" once>
                            {typedSummary || ai.summary}
                          </TextAnimate>
                        </div>

                        {/* Tips */}
                        {Array.isArray(ai.tips) && ai.tips.length > 0 && (
                          <div
                            className={`mt-4 ${typingDone
                              ? "opacity-100 translate-y-0"
                              : "opacity-0 translate-y-1"
                              } transition-all duration-500`}
                          >
                            <ul className="space-y-2 text-sm text-zinc-300">
                              {ai.tips.map((tip, idx) => (
                                <li key={idx} className="flex gap-2">
                                  <span className="text-blue-400">•</span>
                                  <span>{String(tip)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Right side - Demographics + Sliders (disabled, like SliderGame) */}
              <div className="flex flex-col justify-start space-y-6">
                {/* Demographic bubbles */}
                {audience?.demographics && (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(audience.demographics).flatMap(([key, val]) => {
                      if (val == null) return [] as React.ReactElement[];
                      const items = Array.isArray(val) ? val : [val];
                      return items.map((v, i) => (
                        <span
                          key={`${String(key)}-${i}`}
                          className="px-3 py-1 text-sm border border-zinc-700 rounded-full text-zinc-200"
                        >
                          {String(v)}
                        </span>
                      ));
                    })}
                  </div>
                )}

                {/* Slider questions */}
                {sliderQuestions.map((q) => {
                  const count = Math.max(2, q.options?.length || 3);
                  const middleIndex = Math.floor((count - 1) / 2);
                  const defaultNorm = typeof q.default_value === "number" ? q.default_value : 0.5;
                  const currentIndex = Math.round(defaultNorm * (count - 1));
                  const marks = Array.from({ length: count }, (_, i) => ({ value: i, label: "" }));
                  const showCenterLabel = count % 2 === 1 && count > 1;
                  const centerLabel = showCenterLabel ? (q.options?.[middleIndex]?.label ?? "") : "";

                  return (
                    <div key={q.id} className="space-y-2">
                      <div className="relative">
                        {/* Slider */}
                        <Box sx={{ px: 0.5 }}>
                          <MUISlider
                            disabled
                            min={0}
                            max={count - 1}
                            step={1}
                            marks={marks}
                            value={currentIndex}
                            aria-label={q.title || q.slug}
                            valueLabelDisplay="off"
                            sx={{
                              height: 10,
                              "& .MuiSlider-thumb": {
                                width: 14,
                                height: 14,
                                boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                              },
                              "& .MuiSlider-track": {
                                height: 2,
                                ...(count > 2 && {
                                  left:
                                    currentIndex < middleIndex
                                      ? `${(currentIndex / (count - 1)) * 100}%!important`
                                      : `${(middleIndex / (count - 1)) * 100}%!important`,
                                  width:
                                    currentIndex < middleIndex
                                      ? `${((middleIndex - currentIndex) / (count - 1)) * 100}%!important`
                                      : currentIndex > middleIndex
                                        ? `${((currentIndex - middleIndex) / (count - 1)) * 100}%!important`
                                        : '0%!important',
                                }),
                              },
                              "& .MuiSlider-rail": { height: 2, opacity: 0.4 },
                              "& .MuiSlider-mark": {
                                width: 10,
                                height: 10,
                                marginTop: 0,
                                borderRadius: "50%",
                                backgroundColor: "rgba(255,255,255,0.15)",
                                transform: "translate(-50%, -50%)",
                              },
                              "& .MuiSlider-markActive": { backgroundColor: "rgba(255,255,255,0.25)" },
                              "& .MuiSlider-markLabel": { display: "none" },
                            }}
                          />
                        </Box>

                        {/* Labels for left / center / right */}
                        <div className="block md:grid md:grid-cols-3 text-xs md:text-sm text-zinc-400 -mt-2">
                          {/* Mobile: left/right */}
                          <div className="flex items-start justify-between md:hidden">
                            <span className="text-left leading-tight max-w-[48%] wrap-break-word">{q.options?.[0]?.label}</span>
                            <span className="text-right leading-tight max-w-[48%] wrap-break-word">{q.options?.[count - 1]?.label}</span>
                          </div>
                          {/* Desktop */}
                          <span className="hidden md:block justify-self-start">{q.options?.[0]?.label}</span>
                          <span className="hidden md:block justify-self-center">{centerLabel}</span>
                          <span className="hidden md:block justify-self-end">{q.options?.[count - 1]?.label}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
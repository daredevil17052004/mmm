"use client";

import React, { useEffect, useState } from "react";
import { useOnboarding } from "@/_providers/onboarding-provider";
import { Input } from "@/components/ui/input";
import { ChevronRight, PanelLeft } from "lucide-react";
import Link from "next/link";
import { getBrandDNA } from "@/_lib/onboarding-api";
import Image from "next/image";
import { getArchetypeByKey } from "@/_lib/archetypes";
import BrandPyramidChart from "./BrandPyramidChart";
import { AskAIButton } from "../../_components/AskAIButton";

interface BrandDNA {
  id?: string;
  brand_id?: string;
  session_id?: string;
  primary_archetype?: string;
  secondary_archetype?: string;
  personality_pyramid?: {
    culture?: string[];
    behaviour?: string[];
    look_and_feel?: string[];
    tone_of_voice?: string[];
    values_and_beliefs?: string[];
    attributes_and_benefits?: string[];
    [key: string]: string[] | undefined;
  };
  all_selected_keywords?: Record<string, string[]>;
  golden_circle?: {
    what?: string;
    why?: string;
    how?: string;
    purpose_statement?: string;
  };
  [key: string]: unknown;
}

export default function BrandVerbalPage() {
  const { brand, isLoading, checkOnboardingStatus } = useOnboarding();
  const [dna, setDna] = useState<BrandDNA | null>(null);
  const [loading, setLoading] = useState(false);

  // Force refresh brand data on page mount to get latest statuses (prevents race right after onboarding)
  useEffect(() => {
    checkOnboardingStatus();
    // NOTE: Keep deps empty to avoid HMR warning about changing dependency array size between renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoading || !brand?.brand_id) return;

    let cancelled = false;

    const wait = (ms: number) => new Promise((res) => setTimeout(res, ms));

    const loadWithRetry = async (attempt = 1): Promise<void> => {
      try {
        setLoading(true);
        const res = await getBrandDNA(brand.brand_id);
        if (!cancelled) {
          setDna(res);
        }
      } catch (err: unknown) {
        const e = err as { detail?: string; status?: number; message?: string };
        const detail = e?.detail ?? e?.message ?? "";
        const shouldRetry = attempt < 3 && (String(detail).includes("Brand DNA not found") || e?.status === 404);
        if (shouldRetry && !cancelled) {
          await checkOnboardingStatus();
          await wait(attempt === 1 ? 250 : 600);
          return loadWithRetry(attempt + 1);
        }
        console.error("Failed to load brand DNA", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadWithRetry(1);

    return () => {
      cancelled = true;
    };
  }, [brand?.brand_id, isLoading, checkOnboardingStatus]);

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 w-full">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Breadcrumb & Header */}
        <div className="space-y-4">
          <div className="flex items-center text-sm text-zinc-500 space-x-2">
            <PanelLeft className="w-4 h-4" />
            <span>|</span>
            <Link href="/dashboard/brand" className="hover:text-white transition-colors">
              Brand dashboard
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-zinc-300">Verbal Identity</span>
            {loading && (
              <div className="text-sm text-zinc-500">Loading brand DNA…</div>
            )}
          </div>
          <h1 className="text-4xl font-light tracking-wide text-white">Verbal Identity</h1>
        </div>

        {/* Purpose Statement */}
        <div className="space-y-3 mt-2 w-full">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Purpose Statement</h2>

            <AskAIButton
              prompt={`
Explain what a brand purpose statement is
and how it defines my brand.
      `}
            />
          </div>
          <Input
            value={dna?.golden_circle?.purpose_statement ?? ""}
            readOnly
            placeholder="Enter a concise one-sentence brand purpose…"
            className="bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500 rounded-full h-12 px-6"
          />
        </div>

        {/* Golden Circle */}
        <div className="space-y-4 mt-12">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Golden Circle</h2>

            <AskAIButton
              prompt={`
Explain the Golden Circle
(WHY, HOW, WHAT)
and how it relates to my brand.
    `}
            />

          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* WHY */}
            <div
              className="
        relative rounded-3xl p-6 text-white space-y-2 overflow-hidden
        bg-linear-to-br from-[#CC3B3B] to-[#E05656]
        transition-all duration-300 ease-out
        hover:-translate-y-1 hover:shadow-xl hover:shadow-[#CC3B3B]/30
      "
            >
              {/* Micro highlight */}
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-white/20" />

              <h3 className="text-lg font-bold tracking-wide">WHY</h3>
              <p className="text-sm text-white/90 leading-relaxed">
                {dna?.golden_circle?.why || "Defining your brand's purpose..."}
              </p>
            </div>

            {/* WHAT */}
            <div
              className="
        relative rounded-3xl p-6 text-white space-y-2 overflow-hidden
        bg-linear-to-br from-[#AA378C] to-[#C04FA4]
        transition-all duration-300 ease-out
        hover:-translate-y-1 hover:shadow-xl hover:shadow-[#AA378C]/30
      "
            >
              {/* Micro highlight */}
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-white/20" />

              <h3 className="text-lg font-bold tracking-wide">WHAT</h3>
              <p className="text-sm text-white/90 leading-relaxed">
                {dna?.golden_circle?.what || "Defining what you offer..."}
              </p>
            </div>

            {/* HOW */}
            <div
              className="
        relative rounded-3xl p-6 text-white space-y-2 overflow-hidden
        bg-linear-to-br from-[#65ADE0] to-[#7EC3EE]
        transition-all duration-300 ease-out
        hover:-translate-y-1 hover:shadow-xl hover:shadow-[#65ADE0]/30
      "
            >
              {/* Micro highlight */}
              <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-white/20" />

              <h3 className="text-lg font-bold tracking-wide">HOW</h3>
              <p className="text-sm text-white/90 leading-relaxed">
                {dna?.golden_circle?.how || "Defining your unique approach..."}
              </p>
            </div>
          </div>
        </div>




        {/* Archetype */}
        <div className="space-y-6 mt-16">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Archetype</h2>

            <AskAIButton
              prompt={`
Explain brand archetypes
and how they influence my brand personality.
    `}
            />

          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[
              {
                label: "Primary Archetype",
                value: dna?.primary_archetype,
              },
              {
                label: "Secondary Archetype",
                value: dna?.secondary_archetype,
              },
            ].map(({ label, value }) => {
              const archData = getArchetypeByKey(value);

              return (
                <div
                  key={label}
                  className="relative pl-20 group"
                >
                  {/* Icon */}
                  <div
                    className="
              absolute top-1/2 -translate-y-1/2 left-0
              w-36 h-36 rounded-full
              flex items-center justify-center
              overflow-hidden z-10
              border border-zinc-700/60
              bg-zinc-900/60
              shadow-[0_0_0_rgba(255,255,255,0)]
              transition-all duration-500 ease-out
              group-hover:scale-[1.04]
              group-hover:shadow-[0_0_40px_rgba(255,255,255,0.12)]
            "
                  >
                    {/* Soft glow */}
                    <div
                      className="
                absolute inset-0 rounded-full
                bg-gradient-to-br from-white/10 via-transparent to-transparent
                opacity-0 group-hover:opacity-100
                transition-opacity duration-500
              "
                    />

                    {archData && (
                      <Image
                        src={archData.image}
                        alt={archData.name}
                        fill
                        className="
                  object-contain
                  transition-transform duration-500
                  group-hover:scale-105
                "
                      />
                    )}
                  </div>

                  {/* Card */}
                  <div
                    className="
              relative flex items-center
              rounded-3xl p-7 pl-28
              bg-zinc-900/70
              border border-zinc-800
              backdrop-blur-md
              transition-all duration-500 ease-out
              group-hover:-translate-y-1
              group-hover:border-zinc-700
              group-hover:shadow-[0_0_90px_rgba(255,255,255,0.08)]
            "
                  >
                    {/* Gradient wash */}
                    <div
                      className="
                pointer-events-none absolute inset-0 rounded-3xl
                bg-linear-to-r from-white/5 via-transparent to-transparent
                opacity-0 group-hover:opacity-100
                transition-opacity duration-500
              "
                    />

                    {/* Content */}
                    <div className="relative space-y-2">
                      <p className="text-sm text-zinc-400 tracking-wide">
                        {label}
                      </p>

                      <h3 className="text-2xl font-semibold text-white">
                        {archData?.name ?? "—"}
                      </h3>

                      <p className="text-sm text-zinc-300 leading-relaxed max-w-md">
                        {archData?.description ??
                          "Select an archetype to define your brand personality."}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Brand Pyramid */}
        {dna?.personality_pyramid && (
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Brand Pyramid</h2>


              <AskAIButton
                prompt={`
Explain the Brand Pyramid
and how each layer applies to my brand.
    `}
              />

            </div>
            <BrandPyramidChart pyramid={dna.personality_pyramid} />
          </section>
        )}

        {/* Brand Keywords */}
        {dna?.all_selected_keywords && (
          <section className="space-y-6 mt-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Brand Keywords</h2>

              <AskAIButton
                prompt={`Explain how these selected brand keywords guide messaging and design, and suggest how to use them consistently.`}
              />
            </div>

            {/* Interactive, responsive carousel */}
            <BrandKeywordsCards keywordsMap={dna.all_selected_keywords} />

          </section>
        )}

      </div>
    </div>
  );
}

/* =====================
   Brand Keywords Cards
   ===================== */
type BrandKeywordsCardsProps = {
  keywordsMap: Record<string, string[]>;
};

const BrandKeywordsCards: React.FC<BrandKeywordsCardsProps> = ({ keywordsMap }) => {
  const categories = Object.entries(keywordsMap);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {categories.map(([category, keywords]) => (
        <div
          key={category}
          className="
              rounded-3xl
              bg-zinc-950
              border border-zinc-800
              p-5
              transition-all duration-300
              hover:-translate-y-1
              hover:border-zinc-700
              hover:shadow-[0_0_40px_rgba(255,255,255,0.06)]
            "
        >
          {/* Header */}
          <div className="flex items-center gap-2 mb-3">
            <div
              className="w-2 h-2 rounded-full"
              style={{
                background: "linear-gradient(90deg, #CC3B3B, #AA378C, #65ADE0)",
              }}
            />
            <h3 className="text-base font-semibold text-white">
              {category}
            </h3>
          </div>

          {/* Keywords */}
          <div className="flex flex-wrap gap-2">
            {keywords.length === 0 ? (
              <span className="text-xs text-zinc-500">
                No keywords selected
              </span>
            ) : (
              keywords.map((kw) => (
                <span
                  key={kw}
                  className="
                      px-3 py-1
                      text-xs
                      rounded-full
                      border border-zinc-700
                      text-zinc-300
                      bg-zinc-900
                    "
                >
                  {kw}
                </span>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

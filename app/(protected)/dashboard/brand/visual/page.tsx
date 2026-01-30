"use client";

import React, { useEffect, useState } from "react";
import { useOnboarding } from "@/_providers/onboarding-provider";
import { getVisualIdentity, updateVisualIdentity } from "@/_lib/onboarding-api";
import { Loader2, Plus, ChevronRight, PanelLeft, X, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { ColorPicker } from "@/components/ui/color-picker";
import { toast } from "sonner";
import { AskAIButton } from "../../_components/AskAIButton";

interface VisualIdentityData {
  colors: string[];
  selected_images: Array<{
    id: string;
    url: string;
    description?: string;
  }>;
}

export default function VisualIdentityPage() {
  const { brand, checkOnboardingStatus, isLoading: brandLoading } = useOnboarding();
  const [data, setData] = useState<VisualIdentityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Debounce ref to prevent excessive API calls
  const debounceRef = React.useRef<NodeJS.Timeout | null>(null);

  // Force refresh brand data on page mount to get latest logo_url etc.
  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  useEffect(() => {
    async function loadData() {
      if (!brand?.brand_id) return;

      try {
        setLoading(true);
        const result = await getVisualIdentity(brand.brand_id);

        // Backend returns color_palette as array of objects with 'hex' property:
        // { hex: "#22373A", rgb: [...], name: "...", role: "primary", ... }
        const rawColors = result?.color_palette || [];
        const colors = rawColors.length > 0
          ? rawColors.map((c: any) => typeof c === 'string' ? c : c.hex).filter(Boolean)
          : [
            "#3B82F6", // Default Blue
            "#22C55E", // Default Green
            "#F97316", // Default Orange
          ];

        const images = (result?.selected_images || []).map((img: any) => {
          let url = img.file_url;
          if (url && url.startsWith('/') && !url.startsWith('http')) {
            // Prepend API base URL for relative paths
            let apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

            // Remove trailing slash if present
            if (apiBase.endsWith('/')) {
              apiBase = apiBase.slice(0, -1);
            }
            // Remove '/api' suffix if present (because static files are usually at root, not under /api)
            if (apiBase.endsWith('/api')) {
              apiBase = apiBase.slice(0, -4);
            }

            url = `${apiBase}${url}`;
          }
          return {
            id: img.id,
            url: url,
            description: img.title || img.mood_keywords?.join(", ")
          };
        });

        setData({
          colors,
          selected_images: images
        });
      } catch (err) {
        console.error("Failed to load visual identity", err);
        setError("Failed to load visual identity data");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [brand?.brand_id]);

  const handleColorChange = async (newColor: string, index: number) => {
    if (!data || !brand?.brand_id) return;

    // Optimistic update
    const newColors = [...data.colors];
    newColors[index] = newColor;
    setData({ ...data, colors: newColors });

    // Debounce API call
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(async () => {
      try {
        await updateVisualIdentity(brand.brand_id!, newColors);
      } catch (err) {
        console.error("Failed to update color", err);
        toast.error("Failed to save color change");
      }
    }, 500);
  };

  const handleAddColor = async () => {
    if (!data || !brand?.brand_id) return;

    const newColors = [...data.colors, "#949292ff"]; // Default to gray
    setData({ ...data, colors: newColors });

    try {
      await updateVisualIdentity(brand.brand_id, newColors);
      toast.success("Color added");
    } catch (err) {
      console.error("Failed to add color", err);
      toast.error("Failed to add color");
    }
  };

  const handleDeleteColor = async (index: number) => {
    if (!data || !brand?.brand_id) return;

    const newColors = data.colors.filter((_, i) => i !== index);
    setData({ ...data, colors: newColors });

    try {
      await updateVisualIdentity(brand.brand_id, newColors);
      toast.success("Color removed");
    } catch (err) {
      console.error("Failed to remove color", err);
      toast.error("Failed to remove color");
    }
  };


  if (loading || brandLoading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-black text-white">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-500" />
      </div>
    )
  }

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
            <span className="text-zinc-300">Visual Identity</span>
          </div>
          <h1 className="text-4xl font-light tracking-wide text-white">
            Visual Identity
          </h1>
        </div>

        {/* Logo Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium text-white/90">Logo</h2>

            <AskAIButton
              prompt={`
Explain what makes a strong brand logo
and how my logo should represent my brand.
    `}
            />
          </div>

          <div className="relative w-48 h-auto aspect-[3/1] bg-transparent flex items-center justify-start">
            {brand?.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={brand.logo_url}
                alt={`${brand.brand_name} Logo`}
                className="object-contain max-h-24 max-w-full"
              />
            ) : (
              <div className="text-zinc-500 italic">No logo uploaded</div>
            )}
          </div>
        </div>

        {/* Color Palette Section */}
        <div className="space-y-6">
<div className="flex items-center justify-between">
  <h2 className="text-xl font-medium text-white/90">Color Palette</h2>

  <AskAIButton
    prompt={`
Explain brand color palettes
and how these colors should reflect my brand.
    `}
  />
</div>

          <div className="flex flex-wrap gap-6 items-center">
            {/* Render Colors */}
            {data?.colors.map((color, index) => (
              <div key={index} className="flex flex-col items-center gap-2 group relative">
                <ColorPicker
                  color={color}
                  onChange={(c) => handleColorChange(c, index)}
                  className="relative group cursor-pointer"
                >
                  <div className="relative">
                    <div
                      className="w-20 h-20 rounded-full shadow-lg border-2 border-transparent group-hover:border-white/20 transition-all relative overflow-hidden"
                      style={{ backgroundColor: color }}
                      title={color}
                    />

                    {/* Hover Overlay with Edit Icon */}
                    <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <SlidersHorizontal className="w-6 h-6 text-white drop-shadow-md" />
                    </div>
                  </div>
                </ColorPicker>

                {/* Remove Button (only show on hover) */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteColor(index);
                  }}
                  className="absolute -top-2 -right-2 bg-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-zinc-700 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-sm border border-zinc-700"
                  title="Remove color"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {/* Add Color Button */}
            <button
              onClick={handleAddColor}
              className="w-20 h-20 rounded-full border border-white/20 flex items-center justify-center text-white/50 hover:text-white hover:border-white/50 transition-all hover:bg-white/5 group cursor-pointer"
              title="Add new color"
            >
              <Plus className="w-8 h-8 font-thin group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>

        {/* Mood Board Section */}
        <div className="space-y-6 pb-20">
<div className="flex items-center justify-between">
  <h2 className="text-xl font-medium text-white/90">Mood Board</h2>

  <AskAIButton
    prompt={`
Explain what a brand mood board is
and how it should visually express my brand.
    `}
  />
</div>


          {(!data?.selected_images || data.selected_images.length === 0) ? (
            <div className="p-12 border border-dashed border-zinc-800 rounded-xl text-center text-zinc-500">
              No mood board images selected yet.
            </div>
          ) : (
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
              {data.selected_images.map((img, idx) => (
                <div key={idx} className="break-inside-avoid relative group rounded-xl overflow-hidden bg-zinc-900 border border-zinc-900/50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.description || "Moodboard Image"}
                    className="w-full h-auto block transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  {img.description && (
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                      <p className="text-white text-sm line-clamp-2">
                        {img.description}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

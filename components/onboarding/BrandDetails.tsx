"use client"

import type React from "react"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

interface BrandDetailsProps {
  onSubmit: (details: { brandName: string; industry: string; description: string }) => void
}

const INDUSTRIES = [
  "Technology",
  "Healthcare",
  "Finance",
  "E-commerce",
  "Education",
  "Food & Beverage",
  "Manufacturing",
  "Retail",
  "Other",
]

export function BrandDetails({ onSubmit }: BrandDetailsProps) {
  const [brandName, setBrandName] = useState("")
  const [industry, setIndustry] = useState("")
  const [description, setDescription] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (brandName.trim() && industry && description.trim()) {
      onSubmit({ brandName, industry, description })
    }
  }

  const canSubmit = brandName.trim() && industry && description.trim().split(/\s+/).length >= 4

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold text-white text-center">Tell us about your brand</h1>
          <p className="text-gray-400 text-center">We'll use this to personalize your experience</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="brandName" className="text-sm font-medium text-gray-300">
              Brand Name
            </label>
            <Input
              id="brandName"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Enter your brand name"
              className="h-12 bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 rounded-xl"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="industry" className="text-sm font-medium text-gray-300">
              Industry
            </label>
            <select
              id="industry"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="h-12 w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl px-3 focus:outline-none focus:ring-2 focus:ring-white/20"
            >
              <option value="" disabled>
                Select your industry
              </option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium text-gray-300">
              Brand Description
            </label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what your brand does (minimum 4 words)"
              className="min-h-[100px] bg-zinc-900 border-zinc-800 text-white placeholder:text-zinc-600 rounded-xl resize-none"
            />
            <p className="text-xs text-gray-500">
              {
                description
                  .trim()
                  .split(/\s+/)
                  .filter((w) => w.length > 0).length
              }{" "}
              words
            </p>
          </div>

          <Button
            type="submit"
            disabled={!canSubmit}
            className="w-full h-12 bg-white hover:bg-white/90 text-black font-medium rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </Button>
        </form>
      </div>
    </div>
  )
}

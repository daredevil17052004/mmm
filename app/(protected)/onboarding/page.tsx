"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Search, TrendingUp, Upload, FileText, X, ImageIcon, Type, Download } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import { getIndustries, type Industry } from "@/_lib/industries-api"
import Loader from "@/components/loader"
import { delayHideLoader } from "@/utils/loader-delay"
import {
  getOnboardingStatus,
  createOnboarding,
  updateBrandIndustry,
  updateBrandLogo,
  updateBrandFont,
  updateBrandGuideline,
  updateBrandDescription,
  completeBrandDetails,
  updateOnboardingStatus,
  getGoogleFonts
} from "@/_lib/onboarding-api"

const MIN_DESCRIPTION_WORDS = 4
const MAX_DESCRIPTION_WORDS = 100;


export default function OnboardingPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const logoInputRef = useRef<HTMLInputElement>(null)
  const guidelineInputRef = useRef<HTMLInputElement>(null)

  // Get the user type from URL parameter
  const organizationType = searchParams.get('type') || 'individual'
  const brandId = searchParams.get('brandId')
  const stepParam = searchParams.get('step')

  const [currentStep, setCurrentStep] = useState(0)
  const [brandName, setBrandName] = useState("")
  const [selectedIndustry, setSelectedIndustry] = useState("")
  const [industrySearch, setIndustrySearch] = useState("")
  const [logoFile, setLogoFile] = useState<File | null>(null)

  // Font State
  const [fontTab, setFontTab] = useState<'google' | 'custom'>('google')
  const [selectedFontFamily, setSelectedFontFamily] = useState<string>("")
  const [fontSearch, setFontSearch] = useState("")
  const [fontFile, setFontFile] = useState<File | null>(null)

  const [guidelineFile, setGuidelineFile] = useState<File | null>(null)
  const [description, setDescription] = useState("")
  const [skippedGuideline, setSkippedGuideline] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentBrandId, setCurrentBrandId] = useState<string | null>(null)
  const [industries, setIndustries] = useState<Industry[]>([])
  const [googleFonts, setGoogleFonts] = useState<any[]>([])
  const [loadingFonts, setLoadingFonts] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch Google Fonts
  useEffect(() => {
    const fetchFonts = async () => {
      try {
        setLoadingFonts(true)
        const fonts = await getGoogleFonts()
        setGoogleFonts(fonts)
      } catch (err) {
        console.error("Failed to load fonts", err)
        // Fallback to basic list if API fails
        setGoogleFonts([
          { family: "Inter", category: "sans-serif" },
          { family: "Roboto", category: "sans-serif" },
          { family: "Open Sans", category: "sans-serif" }
        ])
      } finally {
        setLoadingFonts(false)
      }
    }
    fetchFonts()
  }, [])

  const [isLoading, setIsLoading] = useState(true)

  // Check for existing brand on component mount
  useEffect(() => {
    const checkExistingBrand = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const status = await getOnboardingStatus()
        if (status.has_brand && status.data?.brand_id) {
          setCurrentBrandId(status.data.brand_id)
          setBrandName(status.data.brand_name || "")
          setSelectedIndustry(status.data.industry || "")

          if (status.data.brand_font_family) {
            setSelectedFontFamily(status.data.brand_font_family)
          }

          // Set step based on existing status
          if (stepParam && brandId) {
            const stepMap: { [key: string]: number } = {
              'industry': 1,
              'logo': 2,
              'font': 3,
              'guideline': 4,
              'description': 5,
              'complete': 5
            }
            const targetStep = stepMap[stepParam]
            if (targetStep !== undefined) {
              setCurrentStep(targetStep)
              console.log('[Onboarding] Setting step to:', targetStep, 'for brandId:', brandId)
            }
          }
        }
      } catch (error) {
        console.error('[Onboarding] Error checking existing brand:', error)
        setError(error instanceof Error ? error.message : "Failed to load onboarding status")
      } finally {
        delayHideLoader(setIsLoading)
      }
    }

    checkExistingBrand()
  }, [stepParam, brandId])

  const totalSteps = 6

  // Fetch industries on component mount and when search changes
  useEffect(() => {
    const fetchIndustriesData = async () => {
      try {
        const data = await getIndustries(industrySearch || undefined)
        setIndustries(data)
      } catch (error) {
        console.error('Failed to fetch industries:', error)
      }
    }

    fetchIndustriesData()
  }, [industrySearch])

  const displayedIndustries = industries.slice(0, 4)

  const wordCount = description
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0).length

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setGuidelineFile(file)
    }
  }

  const handleFileRemove = () => {
    setGuidelineFile(null)
    if (guidelineInputRef.current) {
      guidelineInputRef.current.value = ""
    }
  }

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && file.type.startsWith("image/")) {
      setLogoFile(file)
    }
  }

  const fontInputRef = useRef<HTMLInputElement>(null)

  const handleFontFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Basic client-side validation for font Extensions
      const validExtensions = ['.ttf', '.otf', '.woff', '.woff2']
      const isValid = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext))

      if (isValid) {
        setFontFile(file)
        setFontTab('custom')
        // Clear google font selection if custom is uploaded
        setSelectedFontFamily("")
      } else {
        setError("Invalid font file. Please upload .ttf, .otf, .woff, or .woff2")
      }
    }
  }

  const handleFontFileRemove = () => {
    setFontFile(null)
    if (fontInputRef.current) {
      fontInputRef.current.value = ""
    }
  }

  const handleLogoRemove = () => {
    setLogoFile(null)
    if (logoInputRef.current) {
      logoInputRef.current.value = ""
    }
  }

  const handleGuidelineSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setGuidelineFile(file)
    }
  }

  const handleGuidelineRemove = () => {
    setGuidelineFile(null)
    if (guidelineInputRef.current) {
      guidelineInputRef.current.value = ""
    }
  }

  const handleContinue = async () => {
    if (isSubmitting) return

    try {
      setIsSubmitting(true)
      setError(null)

      // Step 0: Brand Name - Create initial onboarding
      if (currentStep === 0) {
        await handleBrandNameSubmit()
        return
      }

      // Step 1: Industry - Update industry
      if (currentStep === 1) {
        if (currentBrandId) {
          await updateBrandIndustry(currentBrandId, selectedIndustry)
          setCurrentStep((prev) => prev + 1)
        } else {
          setError("No brand ID found. Please restart the onboarding process.")
        }
        return
      }

      // Step 2: Logo - Update logo
      if (currentStep === 2) {
        if (currentBrandId && logoFile) {
          try {
            setIsSubmitting(true)
            const logoUrl = await updateBrandLogo(currentBrandId, logoFile)
            console.log('[Onboarding] Logo uploaded successfully:', logoUrl)
            setCurrentStep((prev) => prev + 1)
          } catch (error) {
            console.error('[Onboarding] Logo upload error:', error)
            setError(error instanceof Error ? error.message : "Failed to upload logo")
          } finally {
            setIsSubmitting(false)
          }
        } else {
          setError("No brand ID found or no logo selected.")
        }
        return
      }

      // Step 3: Font Selection
      if (currentStep === 3) {
        if (currentBrandId) {
          // Need at least one selection: either a google font name OR a custom font file
          if (selectedFontFamily || fontFile) {
            try {
              setIsSubmitting(true)
              await updateBrandFont(currentBrandId, selectedFontFamily || null, fontFile)
              setCurrentStep((prev) => prev + 1)
            } catch (error) {
              console.error('[Onboarding] Font update error:', error)
              setError(error instanceof Error ? error.message : "Failed to update font")
            } finally {
              setIsSubmitting(false)
            }
          } else {
            // Allow skip if strictly optional? For now enforcing selection per flow. 
            // Actually, let's treat it as required or provide specific skip logic. 
            // Assuming required as per other fields, or user can select a default.
            setError("Please select a font or upload your own.")
          }
        } else {
          setError("No brand ID found.")
        }
        return
      }

      // Step 4: Guideline upload
      if (currentStep === 4) {
        if (currentBrandId) {
          if (guidelineFile) {
            await updateBrandGuideline(currentBrandId, guidelineFile)
            // Complete brand details and move to games
            await completeBrandDetails(currentBrandId)
            // Don't reset isSubmitting since we're redirecting
            router.push(`/onboarding/game?brandId=${currentBrandId}`)
            return
          } else {
            // Skip guideline, move to description step
            setSkippedGuideline(true)
            setCurrentStep((prev) => prev + 1)
          }
        } else {
          setError("No brand ID found. Please restart the onboarding process.")
        }
        return
      }

      // Step 5: Description (only if guideline was skipped)
      if (currentStep === 5 && skippedGuideline && currentBrandId) {
        await updateBrandDescription(currentBrandId, description)
        await completeBrandDetails(currentBrandId)

        // Persist the submitted description just for the next page load
        const trimmed = description.trim()
        if (trimmed && typeof window !== "undefined") {
          window.sessionStorage.setItem("onboarding_brand_description", trimmed)
        }

        // Don't reset isSubmitting since we're redirecting
        router.push(`/onboarding/game?brandId=${currentBrandId}`)
        return
      }

      // Otherwise continue to next step
      if (currentStep < totalSteps - 1) {
        setCurrentStep((prev) => prev + 1)
      }
    } catch (error) {
      console.error("[Onboarding] Error:", error)
      setError(error instanceof Error ? error.message : "An error occurred. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBrandNameSubmit = async () => {
    try {
      setError(null)
      const result = await createOnboarding({
        brand_name: brandName,
        industry: selectedIndustry || "None",
        org_type: organizationType,
        onboarding_status: "onboarding_brand_details-name"
      })

      if (result.data?.brand_id) {
        setCurrentBrandId(result.data.brand_id)
        setCurrentStep((prev) => prev + 1)
        console.log("[Onboarding] Brand created:", result.data)
      } else {
        setError("Failed to create brand. Please try again.")
      }
    } catch (error) {
      console.error("[Onboarding] Error creating brand:", error)
      setError(error instanceof Error ? error.message : "Failed to create brand. Please try again.")
      throw error
    }
  }

  const handleSkip = () => {
    if (currentStep === 4) {
      setSkippedGuideline(true)
    }
    // Allow skipping for steps 2 (Logo), 3 (Font), and 4 (Guideline)
    if ([2, 3, 4].includes(currentStep)) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  const canContinue = () => {
    if (isSubmitting) return false
    if (currentStep === 0) return brandName.trim().length > 0
    if (currentStep === 1) return selectedIndustry.length > 0 && currentBrandId !== null
    if (currentStep === 2) return logoFile !== null && currentBrandId !== null
    if (currentStep === 3) return (selectedFontFamily.length > 0 || fontFile !== null) && currentBrandId !== null
    if (currentStep === 4) return currentBrandId !== null // Optional step
    if (currentStep === 5) return skippedGuideline && wordCount >= MIN_DESCRIPTION_WORDS && currentBrandId !== null
    return true
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader text="Loading..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center px-4 overflow-hidden">
      {/* Error Display */}
      {error && (
        <div className="absolute top-32 left-1/2 -translate-x-1/2 bg-red-500/20 border border-red-500/50 rounded-lg px-4 py-2 text-white text-sm max-w-md">
          {error}
          <button
            onClick={() => setError(null)}
            className="ml-2 text-white hover:text-red-200"
          >
            ×
          </button>
        </div>
      )}

      {/* Progress Indicator */}
      <div className="absolute top-24 left-1/2 -translate-x-1/2 flex gap-2">
        {Array.from({ length: 5 }).map((_, index) => {
          const filled = index < Math.min(currentStep, 5)
          return (
            <div
              key={index}
              className={`h-1 w-12 rounded-full transition-all duration-300 transform ${filled ? "bg-white scale-100" : "bg-white/20 scale-95"}`}
            />
          )
        })}
      </div>

      <div className={`w-full max-w-lg space-y-6 ${currentStep === 3 ? 'mt-24' : ''}`}>
        {/* Step 1: Brand Name */}
        {currentStep === 0 && (
          <>
            <h1 className="text-2xl sm:text-3xl text-center font-normal text-white">
              Hey! What&apos;s your brand called?
            </h1>
            <Input
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="Enter your brand name"
              className="h-14 bg-zinc-900/80 border-zinc-700/50 text-white placeholder:text-zinc-500 rounded-full px-6 text-base focus-visible:ring-zinc-600"
              autoFocus
            />
          </>
        )}

        {/* Step 2: Industry Selection */}
        {currentStep === 1 && (
          <>
            <h1 className="text-2xl sm:text-3xl text-center font-normal text-white">Nice! What industry are you in?</h1>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
              <Input
                value={industrySearch}
                onChange={(e) => setIndustrySearch(e.target.value)}
                placeholder="Tech"
                className="h-14 bg-zinc-900/80 border-zinc-700/50 text-white placeholder:text-zinc-500 rounded-full pl-12 pr-6 text-base focus-visible:ring-zinc-600"
              />
            </div>
            <div className="space-y-2 min-h-[200px] transition-all duration-300 ease-in-out">
              {displayedIndustries.map((industry) => (
                <button
                  key={industry.name}
                  onClick={() => setSelectedIndustry(industry.name)}
                  className={`w-full flex items-center justify-between px-6 py-3.5 rounded-full transition-all cursor-pointer ${selectedIndustry === industry.name
                    ? "bg-white text-black"
                    : "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700/80"
                    }`}
                >
                  <span className="text-left">{industry.name}</span>
                  {industry.trending && <TrendingUp className="h-4 w-4 text-zinc-400" />}
                </button>
              ))}

              {industrySearch.trim() && !industries.some(i => i.name.toLowerCase() === industrySearch.trim().toLowerCase()) && (
                <button
                  onClick={() => setSelectedIndustry(industrySearch.trim())}
                  className={`w-full flex items-center justify-between px-6 py-3.5 rounded-full transition-all cursor-pointer ${selectedIndustry === industrySearch.trim()
                    ? "bg-white text-black"
                    : "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700/80"
                    }`}
                >
                  <span className="text-left">Add "{industrySearch}"</span>
                  {selectedIndustry === industrySearch.trim() && (
                    <span className="text-xs bg-black/10 px-2 py-0.5 rounded-full">Custom</span>
                  )}
                </button>
              )}
            </div>
          </>
        )}

        {currentStep === 2 && (
          <>
            <h1 className="text-2xl sm:text-3xl text-center font-normal text-white">Upload your brand logo</h1>
            <div
              onClick={() => logoInputRef.current?.click()}
              className="border-2 border-dashed border-zinc-700/50 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-zinc-600/50 transition-colors bg-zinc-900/30"
            >
              {logoFile ? (
                <div className="flex flex-col items-center gap-4 w-full">
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden bg-zinc-800">
                    <Image
                      src={URL.createObjectURL(logoFile)}
                      alt="Brand logo preview"
                      fill
                      className="object-contain"
                      sizes="(max-width: 128px) 100vw, 128px"
                    />
                  </div>
                  <div className="flex items-center gap-3 w-full justify-between">
                    <div className="flex-1 text-center">
                      <p className="text-white font-medium">{logoFile.name}</p>
                      <p className="text-zinc-500 text-sm">{(logoFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleLogoRemove()
                      }}
                      className="p-2 hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
                    >
                      <X className="h-5 w-5 text-zinc-400" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <ImageIcon className="h-8 w-8 text-zinc-500" />
                  <p className="text-white text-center">Upload brand logo</p>
                  <p className="text-zinc-500 text-sm text-center">PNG, JPG, or SVG</p>
                </>
              )}
              <input ref={logoInputRef} type="file" onChange={handleLogoSelect} accept="image/*" className="hidden" />
            </div>
          </>
        )}

        {currentStep === 3 && (
          <>
            <h1 className="text-2xl sm:text-3xl text-center font-normal text-white mb-6">Choose your brand font</h1>

            {/* Tabs */}
            <div className="flex p-1 bg-zinc-900/80 rounded-full mb-6 mx-auto max-w-xs">
              <button
                onClick={() => setFontTab('google')}
                className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all ${fontTab === 'google' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                  }`}
              >
                Google Fonts
              </button>
              <button
                onClick={() => setFontTab('custom')}
                className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all ${fontTab === 'custom' ? 'bg-zinc-700 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
                  }`}
              >
                Upload Custom
              </button>
            </div>

            {fontTab === 'google' && (
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                  <Input
                    value={fontSearch}
                    onChange={(e) => setFontSearch(e.target.value)}
                    placeholder="Search fonts..."
                    className="h-12 bg-zinc-900/80 border-zinc-700/50 text-white placeholder:text-zinc-500 rounded-xl pl-10 pr-4 text-sm focus-visible:ring-zinc-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-2 no-scrollbar">
                  {loadingFonts ? (
                    <div className="col-span-2 text-center text-zinc-500 py-8">Loading fonts...</div>
                  ) : (
                    googleFonts
                      .filter(f => f.family.toLowerCase().includes(fontSearch.toLowerCase()))
                      .map((font) => (
                        <FontCard
                          key={font.family}
                          font={font}
                          isSelected={selectedFontFamily === font.family}
                          onSelect={() => {
                            if (selectedFontFamily === font.family) {
                              setSelectedFontFamily("")
                            } else {
                              setSelectedFontFamily(font.family)
                              setFontFile(null)
                            }
                          }}
                        />
                      ))
                  )}
                </div>
              </div>
            )}

            {fontTab === 'custom' && (
              <div
                onClick={() => fontInputRef.current?.click()}
                className="border-2 border-dashed border-zinc-700/50 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-zinc-600/50 transition-colors bg-zinc-900/30"
              >
                {fontFile ? (
                  <div className="flex items-center gap-3 w-full">
                    <FileText className="h-8 w-8 text-white" />
                    <div className="flex-1 text-left">
                      <p className="text-white font-medium">{fontFile.name}</p>
                      <p className="text-zinc-500 text-sm">{(fontFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleFontFileRemove()
                      }}
                      className="p-2 hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
                    >
                      <X className="h-5 w-5 text-zinc-400" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Download className="h-8 w-8 text-zinc-500" />
                    <p className="text-white text-center">Upload custom font</p>
                    <p className="text-zinc-500 text-sm text-center">TTF, OTF, WOFF, WOFF2</p>
                  </>
                )}
                <input
                  ref={fontInputRef}
                  type="file"
                  onChange={handleFontFileSelect}
                  accept=".ttf,.otf,.woff,.woff2"
                  className="hidden"
                />
              </div>
            )}
          </>
        )}

        {currentStep === 4 && (
          <>
            <h1 className="text-2xl sm:text-3xl text-center font-normal text-white">Do you have brand guidelines?</h1>
            <div
              onClick={() => guidelineInputRef.current?.click()}
              className="border-2 border-dashed border-zinc-700/50 rounded-2xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-zinc-600/50 transition-colors bg-zinc-900/30"
            >
              {guidelineFile ? (
                <div className="flex items-center gap-3 w-full">
                  <FileText className="h-8 w-8 text-white" />
                  <div className="flex-1 text-left">
                    <p className="text-white font-medium">{guidelineFile.name}</p>
                    <p className="text-zinc-500 text-sm">{(guidelineFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleGuidelineRemove()
                    }}
                    className="p-2 hover:bg-zinc-800 rounded-full transition-colors cursor-pointer"
                  >
                    <X className="h-5 w-5 text-zinc-400" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-zinc-500" />
                  <p className="text-white text-center">Upload Brand guidelines</p>
                  <p className="text-zinc-500 text-sm text-center">PDF, DOC, or DOCX</p>
                </>
              )}
              <input
                ref={guidelineInputRef}
                type="file"
                onChange={handleGuidelineSelect}
                accept=".pdf,.doc,.docx"
                className="hidden"
              />
            </div>
            <div className="flex justify-between items-center pt-4">
              <Button
                onClick={handleSkip}
                variant="ghost"
                className="text-white hover:bg-zinc-800 rounded-full px-6 h-10 cursor-pointer"
              >
                Skip
              </Button>
              <Button
                onClick={handleContinue}
                disabled={isSubmitting}
                className="bg-white hover:bg-white/90 text-black rounded-full px-6 h-10 cursor-pointer"
              >
                {isSubmitting ? "Completing..." : "Continue"}
              </Button>
            </div>
          </>
        )}

        {currentStep === 5 && skippedGuideline && (
          <>
            <h1 className="text-2xl sm:text-3xl text-center font-normal text-white">
              Describe your brand in a few words
            </h1>
            <div className="space-y-2">
              <Textarea
                value={description}
                onChange={(e) => {
                  const text = e.target.value
                  const words = text.trim().split(/\s+/).filter(Boolean)

                  if (words.length <= MAX_DESCRIPTION_WORDS) {
                    setDescription(text)
                  }
                }}
                placeholder="Example: We provide Eco-friendly packaging solutions for small businesses looking to reduce their environmental impact."
                className="h-[160px] bg-zinc-900/80 border-zinc-700/50 text-white placeholder:text-zinc-500/60 rounded-2xl px-6 py-4 text-base focus-visible:ring-zinc-600 resize-none"
              />

              <div className="text-right text-sm text-zinc-500">
                {wordCount}/{MAX_DESCRIPTION_WORDS} words
                {wordCount < MIN_DESCRIPTION_WORDS && (
                  <span className="text-zinc-600"> (minimum {MIN_DESCRIPTION_WORDS} words)</span>
                )}
              </div>

            </div>
          </>
        )}

        {(currentStep < 4 || (currentStep === 5 && skippedGuideline)) && (
          <div className={`flex ${[2, 3].includes(currentStep) ? "justify-between" : "justify-end"} pt-4`}>
            {[2, 3].includes(currentStep) && (
              <Button
                onClick={handleSkip}
                variant="ghost"
                className="text-white hover:bg-zinc-800 rounded-full px-6 h-10 cursor-pointer"
              >
                Skip
              </Button>
            )}
            <Button
              onClick={handleContinue}
              disabled={!canContinue() || isSubmitting}
              className="bg-white hover:bg-white/90 text-black rounded-full px-6 h-10 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isSubmitting ? "Submitting..." : "Continue"}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}



// Helper component for Font Card with dynamic preview
function FontCard({ font, isSelected, onSelect }: { font: any, isSelected: boolean, onSelect: () => void }) {
  useEffect(() => {
    // Dynamic font loading with text optimization
    // Only load the characters of the font name itself
    const fontName = font.family.replace(/ /g, '+');
    const text = encodeURIComponent(font.family); // Correctly encode text (keeps spaces)
    const link = document.createElement('link');
    link.href = `https://fonts.googleapis.com/css2?family=${fontName}&text=${text}&display=swap`;
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    return () => {
      // Optional: Cleanup if needed
    }
  }, [font.family]);

  return (
    <button
      onClick={onSelect}
      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer h-24 ${isSelected
        ? "bg-white border-white text-black"
        : "bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
        }`}
    >
      <span
        className="text-lg w-full text-center truncate px-2"
        style={{ fontFamily: `"${font.family}", sans-serif` }}
      >
        {font.family}
      </span>
      <span className="text-xs opacity-50 mt-1">{font.category}</span>
    </button>
  )
}

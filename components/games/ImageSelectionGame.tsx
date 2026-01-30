"use client"
import { useMemo, useState, useEffect } from "react"
import { Search, RefreshCw, Maximize2, Minimize2, CheckCircle2 } from "lucide-react"
import { GameInput } from "@/components/games/GameInput"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { useAuth } from "@/_providers/auth-provider"
import { uploadImage } from "@/_lib/image-game-api"
import type { ImageGameImage } from "@/_lib/onboarding-game-api"

interface ImageSelectionGameProps {
  images: string[]
  selectedImages: string[]
  onSelectImage: (imageUrl: string) => void
  onSearch: (query: string) => void
  onContinue: () => void
  sessionId?: string
  isLoadingImages?: boolean
  disabled?: boolean
  searchQuery?: string
  onSearchChange?: (val: string) => void
  onUploadComplete?: (image: ImageGameImage) => void
}

const ShimmerCard = ({ className = "" }: { className?: string }) => (
  <div
    className={`relative overflow-hidden rounded-lg bg-zinc-800 ${className}`}
  >
    <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
  </div>
)


const shuffle = <T,>(arr: T[]) => {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export const ImageSelectionGame: React.FC<ImageSelectionGameProps> = ({
  images,
  selectedImages,
  onSelectImage,
  onSearch,
  onContinue,
  sessionId,
  isLoadingImages = false,
  disabled = false,
  searchQuery = "",
  onSearchChange,
  onUploadComplete,
}) => {
  // const [search, setSearch] = useState("") // Removed in favor of controlled prop
  const [expanded, setExpanded] = useState(false)
  const [lastSubmittedQuery, setLastSubmittedQuery] = useState("")
  const [shuffledImages, setShuffledImages] = useState<string[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadedImages, setUploadedImages] = useState<string[]>([])

  useEffect(() => {
    if (!searchQuery) {
      setLastSubmittedQuery("")
    }
  }, [searchQuery])

  const { user } = useAuth()

  // Reset local state when images change (e.g. search results or parent adoption of upload)
  useEffect(() => {
    setShuffledImages([])
    setUploadedImages([]) // Clean up local uploads as they should now be in the 'images' prop
  }, [images])

  // Handle file upload using the unified API
  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !sessionId) {
      console.warn('Upload skipped: No file or session ID', { file: !!file, sessionId })
      return
    }

    setIsUploading(true)
    try {
      const result = await uploadImage(sessionId, user?.userId || '', file)
      console.log('Upload successful:', result)

      // Add uploaded image to display and auto-select it
      if (result.success && result.image) {
        // Prioritize thumbnail for grid display to avoid lag with large uploads
        const imageUrl = result.image.thumbnail_url || result.image.file_url

        if (imageUrl) {
          // Add to uploaded images list (prepend to show first)
          setUploadedImages(prev => [imageUrl, ...prev])

          // Notify parent about the new image object so it can be selected (Fixes "Unselectable Upload" bug)
          if (onUploadComplete) {
            onUploadComplete(result.image as unknown as ImageGameImage)
          }

          // Auto-select the uploaded image
          onSelectImage(imageUrl)
        }
      }

    } catch (error) {
      console.error('Upload error:', error)
      alert('Failed to upload image. Please try again.')
    } finally {
      setIsUploading(false)
      // Reset the file input so same file can be uploaded again
      event.target.value = ''
    }
  }

  // Combine: uploaded images first, then API images
  // We utilize the passed 'images' prop directly. If empty, it's empty (no fallback to hardcoded defaults).
  const baseImages = shuffledImages.length > 0 ? shuffledImages : images
  const displayImages = [...uploadedImages, ...baseImages.filter(img => !uploadedImages.includes(img))]

  // filtered list - we trust the parent/backend updates 'images' based on search
  // so we DON'T filter locally by URL string
  const filtered = useMemo(() => {
    return displayImages
  }, [displayImages])

  const gridImages = useMemo(() => {
    // mobile: 7 images + upload
    // sm+: 11 images + upload
    const mobileLimit = 7
    const desktopLimit = 11

    // Tailwind sm breakpoint = 640px
    const isSmUp = typeof window !== "undefined" && window.innerWidth >= 640

    const limit = isSmUp ? desktopLimit : mobileLimit
    return [...filtered.slice(0, limit), "upload"]
  }, [filtered])

  const collapsedShimmerCount = useMemo(() => {
    // mobile: 7
    // sm+: 11
    const isSmUp = typeof window !== "undefined" && window.innerWidth >= 640
    return isSmUp ? 12 : 8
  }, [])


  // handlers
  const handleRefresh = () => {
    if (disabled) return
    setShuffledImages(shuffle(displayImages))
  }
  const toggleExpanded = () => {
    if (disabled) return
    setExpanded((v) => !v)
  }

  return (
    <div className="space-y-2">
      {/* Top content - LEFT ALIGNED */}
      <div className="px-4 pt-4 pb-2 text-left">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-white">Select Your Moodboard</h3>
            <p className="text-zinc-400 text-xs mt-1">
              Choose multiple images that best represent your brand&apos;s visual identity
            </p>
          </div>

          {/* Action buttons when not expanded (top-right) */}
          {!expanded && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                disabled={disabled}
                aria-label="Refresh images"
                className="flex items-center gap-2 px-2 py-1 rounded-md text-xs text-white hover:text-white/80 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                onClick={toggleExpanded}
                disabled={disabled}
                aria-label="Expand images"
                className="flex items-center gap-2 px-2 py-1 rounded-md text-xs text-white hover:text-white/80 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Maximize2 className="h-4 w-4" />
                <span className="hidden sm:inline">Expand</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Grid container with top-right actions and expanded search */}
      <div className="px-4">
        <div className="relative">
          {/* Expanded search bar (only visible when expanded) */}
          {expanded && (
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="mx-auto w-full max-w-xl">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    value={searchQuery}
                    onChange={(e) => {
                      const val = e.target.value
                      onSearchChange?.(val)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchQuery?.trim() && !disabled) {
                        if (searchQuery !== lastSubmittedQuery) {
                          setLastSubmittedQuery(searchQuery)
                          onSearch(searchQuery)
                        }
                      }
                    }}
                    placeholder="Search images..."
                    className="w-full pl-10 pr-4 py-2 rounded-full bg-zinc-800/60 placeholder:text-zinc-500 text-sm text-white outline-none focus:ring-1 focus:ring-white/20 transition"
                  />
                </div>
              </div>

              {/* top-right quick actions */}
              <div className="flex items-center gap-2 ml-3">
                <button
                  onClick={handleRefresh}
                  disabled={disabled}
                  aria-label="Refresh images"
                  className="flex items-center gap-2 px-2 py-1 rounded-md text-xs text-white hover:text-white/80 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span className="hidden sm:inline">Refresh</span>
                </button>

                <button
                  onClick={toggleExpanded}
                  disabled={disabled}
                  aria-label="Collapse images"
                  className="flex items-center gap-2 px-2 py-1 rounded-md text-xs text-white hover:text-white/80 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minimize2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Collapse</span>
                </button>
              </div>
            </div>
          )}

          {/* Grid (masonry in expanded, regular grid when collapsed) */}
          <div className={expanded ? "p-1" : ""}>
            {/* expanded -> CSS column masonry; collapsed -> CSS grid */}
            {expanded ? (
              // Masonry using CSS columns; make it scrollable with fixed height
              <div
                className="h-[60vh] overflow-y-auto pr-3 pt-2 pb-4"
                style={{ WebkitOverflowScrolling: "touch" }}
              >
                <div className="columns-2 sm:columns-3 md:columns-4 gap-3" style={{ columnGap: "0.5rem" }}>
                  {isLoadingImages ? (
                    Array.from({ length: 16 }).map((_, i) => (
                      <ShimmerCard
                        key={`shimmer-expanded-${i}`}
                        className="mb-3 h-[180px] sm:h-[220px] md:h-[260px]"
                      />
                    ))
                  ) : (
                    filtered.map((item, index) => {
                      if (item === "upload") {
                        return (
                          <div
                            key={`upload-${index}`}
                            className="mb-3 break-inside-avoid rounded-lg overflow-hidden border-2 border-dashed border-zinc-600 bg-zinc-800/50 p-6 flex items-center justify-center cursor-pointer"
                          >
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleUpload}
                              disabled={isUploading || disabled}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            <div className="text-zinc-500 text-2xl">
                              {isUploading ? "⏳" : "+"}
                            </div>
                            <div className="text-zinc-500 text-xs ml-2">
                              {isUploading ? "Uploading..." : "Upload"}
                            </div>
                          </div>
                        )
                      }

                      const isSelected = selectedImages.includes(item)
                      return (
                        <div
                          key={item + index}
                          onClick={() => {
                            if (disabled) return
                            onSelectImage(item)
                          }}
                          style={{ cursor: disabled ? "not-allowed" : "pointer" }}
                          className={`mb-3 break-inside-avoid rounded-lg overflow-hidden relative border transition-all ${isSelected ? "border-white/50 ring-1 ring-white/50" : "border-transparent hover:border-zinc-600"
                            }`}
                        >
                          {isSelected && (
                            <div className="absolute top-1 right-1 md:top-2 md:right-2 z-10">
                              <CheckCircle2 className="w-4 h-4 md:w-6 md:h-6 text-white fill-black" />
                            </div>
                          )}
                          {/* using native img for masonry (variable heights) */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item}
                            alt={`img-${index}`}
                            loading="lazy"
                            className="w-full h-auto object-cover block rounded-md"
                            onError={(e) => {
                              const t = e.target as HTMLImageElement
                              t.src =
                                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23374151'/%3E%3Ctext x='50' y='50' text-anchor='middle' dy='.3em' fill='%239CA3AF' font-size='12' font-family='sans-serif'%3ENo Image%3C/text%3E%3C/svg%3E"
                            }}
                          />
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            ) : (
              <div>
                {!isLoadingImages && filtered.length === 0 && (
                  <div className="text-zinc-500 text-sm py-4 text-center italic">
                    No images found. Try a different search or upload your own.
                  </div>
                )}
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1">

                  {isLoadingImages
                    ? Array.from({ length: collapsedShimmerCount }).map((_, i) => (
                      <ShimmerCard key={`shimmer-${i}`} className="aspect-square" />
                    ))

                    : gridImages.map((item, index) => {
                      if (item === "upload") {
                        return (
                          <div
                            key="upload-collapsed"
                            className="aspect-square bg-zinc-800/50 border-2 border-dashed border-zinc-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-zinc-500 hover:bg-zinc-800/70 transition-colors relative overflow-hidden"
                          >
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleUpload}
                              disabled={isUploading || disabled}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <div className="text-zinc-500 text-2xl mb-1">
                              {isUploading ? "⏳" : "+"}
                            </div>
                            <div className="text-zinc-500 text-xs">
                              {isUploading ? "Uploading..." : "Upload"}
                            </div>
                          </div>
                        )
                      }

                      const isSelected = selectedImages.includes(item)
                      return (
                        <div
                          key={item}
                          className={`aspect-square rounded-lg overflow-hidden cursor-pointer relative border transition-all ${isSelected
                            ? "border-white/50 ring-1 ring-white/50"
                            : "border-transparent hover:border-zinc-600"
                            }`}
                          onClick={() => {
                            if (disabled) return
                            onSelectImage(item)
                          }}
                        >
                          {isSelected && (
                            <div className="absolute top-1 right-1 md:top-2 md:right-2 z-10">
                              <CheckCircle2 className="w-4 h-4 md:w-6 md:h-6 text-white fill-black" />
                            </div>
                          )}
                          <Image
                            src={item || ''}
                            alt={`Option ${index + 1}`}
                            width={400}
                            height={400}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const t = e.target as HTMLImageElement
                              t.src =
                                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23374151'/%3E%3Ctext x='50' y='50' text-anchor='middle' dy='.3em' fill='%239CA3AF' font-size='12' font-family='sans-serif'%3ENo Image%3C/text%3E%3C/svg%3E"
                            }}
                          />
                        </div>
                      )
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom input row */}
      <GameInput
        value={searchQuery}
        onChange={(val) => onSearchChange?.(val)}
        placeholder={
          searchQuery?.trim()
            ? "Press Enter to search..."
            : selectedImages.length > 0
              ? "Click the checkmark to continue..."
              : "Search for images or select to continue"
        }
        onSubmit={() => {
          if (disabled) return

          const query = searchQuery?.trim() || ""
          const isSameQuery = query === lastSubmittedQuery

          // If we have a new query, search.
          // If query is same as last time, assume user wants to continue with current state/selection.
          if (query && !isSameQuery) {
            setLastSubmittedQuery(query)
            onSearch(query)
          } else {
            onContinue()
            // collapse back to grid view after sending
            setExpanded(false)
          }
        }}
        submitDisabled={selectedImages.length === 0 && !searchQuery.trim()}
        disabled={disabled}
        loading={disabled}
        leftIcon={<Search className="h-4 w-4" />}
      />
    </div>
  )
}

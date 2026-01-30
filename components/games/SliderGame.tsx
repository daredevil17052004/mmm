"use client"

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useCallback,
} from "react"
import MUISlider from "@mui/material/Slider"
import Box from "@mui/material/Box"
import { Search } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { GameInput } from "@/components/games/GameInput"

interface Question {
  id: string
  title?: string
  options: { label: string; value?: number }[]
}

interface SliderGameProps {
  title: string
  questions: Question[]
  values: Record<string, number>
  onChange: (questionId: string, normalizedValue: number) => void
  totalQuestions?: number
  completedCount?: number
  onComplete?: () => void
  onBatchSubmit?: (batchValues: { questionId: string; label: string }[], userText?: string) => void
  disabled?: boolean
  loading?: boolean
}

export type SliderGameHandle = {
  next: () => void
}

const FADE_VARIANTS = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
}

const SliderGameInner = (
  { title, questions, values, onChange, totalQuestions, completedCount, onComplete, onBatchSubmit, disabled = false, loading = false }: SliderGameProps,
  ref: React.Ref<SliderGameHandle>
) => {
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({})
  const [showPill, setShowPill] = useState<Record<string, boolean>>({})
  const [userInput, setUserInput] = useState("")

  const isLoading = loading
  const isDisabled = disabled || isLoading

  // Backend sends only current batch, so questions array IS the current batch
  const currentQuestions = questions
  const totalBatches = totalQuestions ? Math.max(1, Math.ceil(totalQuestions / 3)) : 1
  const currentBatch = totalQuestions && completedCount !== undefined
    ? Math.floor(completedCount / 3) + 1
    : 1

  const normalizedToIndex = (norm: number, count: number) =>
    Math.round(norm * (count - 1))

  const indexToNormalized = (index: number, count: number) =>
    count > 1 ? index / (count - 1) : 0

  // Initialize defaults for current batch (prefer server current, then AI suggested, then neutral 0.6)
  useEffect(() => {
    currentQuestions.forEach((q) => {
      if (values[q.id] === undefined) {
        const count = Math.max(1, q.options.length)

        // Determine the source value (server current / ai suggestion / neutral)
        let sourceValue: number | undefined = undefined

        // If backend provided a 'current' numeric value (explicit saved)
        // Note: in some responses backend stores {value, auto} in slider_scores — but we expect API to expose q.current.value
        // We check that first.
        if ((q as any).current && typeof (q as any).current.value === "number") {
          sourceValue = (q as any).current.value
        } else if (typeof (q as any).ai_suggested_value === "number") {
          sourceValue = (q as any).ai_suggested_value
        } else {
          sourceValue = 0.6 // fallback neutral
        }

        // Find option index whose option.value is closest to sourceValue
        let bestIndex = 0
        let bestDiff = Number.POSITIVE_INFINITY
        q.options.forEach((opt, idx) => {
          if (typeof opt.value === "number") {
            const diff = Math.abs(opt.value - sourceValue!)
            if (diff < bestDiff) {
              bestDiff = diff
              bestIndex = idx
            }
          }
        })

        const norm = indexToNormalized(bestIndex, count)
        onChange(q.id, norm)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions])


  const goNext = useCallback(() => {
    // Backend handles batch progression, so this is mainly for completion
    onComplete?.()
  }, [onComplete])

  // allow parent to call next()
  useImperativeHandle(ref, () => ({ next: goNext }), [goNext])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      Object.values(timers).forEach(clearTimeout)
    }
  }, [])

  return (
    <div className="space-y-3">
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-white">{title}</h3>
          {totalQuestions && (
            <span className="text-xs text-zinc-500">
              {currentBatch} of {totalBatches}
            </span>
          )}
        </div>

        {/* Animated batch container */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={questions.map(q => q.id).join(',')}
              variants={FADE_VARIANTS}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <div className="space-y-5">
                {isLoading ? (
                  (currentQuestions.length ? currentQuestions : [0, 1, 2]).map((_, index) => (
                    <div key={index} className="space-y-5">
                      <div className="relative">
                        {/* Slider container with padding */}
                        <div className="px-0.5">
                          <div className="relative h-6">
                            {/* Slider track skeleton */}
                            <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-zinc-800/50 rounded-full">
                              <div className="absolute h-full w-2/3 left-1/4 bg-zinc-700/60 rounded-full animate-pulse" />
                            </div>

                            {/* Slider marks skeletons */}
                            <div className="absolute top-1/2 left-0 -right-2 mt-1 -translate-y-1/2 flex justify-between px-0">
                              {[0, 1, 2, 3, 4].map((i) => (
                                <div
                                  key={i}
                                  className="w-2.5 h-2.5 rounded-full bg-zinc-700/40 animate-pulse"
                                  style={{
                                    transform: "translate(-50%, -50%)",
                                  }}
                                />
                              ))}
                            </div>

                            {/* Slider thumb skeleton */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-white/80 animate-pulse shadow-md" />
                          </div>
                        </div>
                      </div>

                      {/* Labels skeleton */}
                      <div className="grid grid-cols-2 md:grid-cols-3 text-sm text-zinc-400 gap-2 -mt-2">
                        <div className="justify-self-start h-3 w-12 bg-zinc-700/30 rounded animate-pulse" />
                        <div className="hidden md:block justify-self-center h-3 w-12 bg-zinc-700/30 rounded animate-pulse" />
                        <div className="justify-self-end h-3 w-12 bg-zinc-700/30 rounded animate-pulse" />
                      </div>
                    </div>
                  ))
                ) : (
                  currentQuestions.map((q) => {
                    const count = Math.max(1, q.options.length)
                    const middleIndex = Math.floor((count - 1) / 2)

                    // default index based on option.value closest to 0.6
                    let defaultIndex = middleIndex
                    let bestDiff = Number.POSITIVE_INFINITY
                    q.options.forEach((opt, idx) => {
                      if (typeof opt.value === "number") {
                        const diff = Math.abs(opt.value - 0.6)
                        if (diff < bestDiff) {
                          bestDiff = diff
                          defaultIndex = idx
                        }
                      }
                    })

                    // current index (integer) shown on MUI slider
                    const currentIndex =
                      values[q.id] !== undefined
                        ? normalizedToIndex(values[q.id], count)
                        : defaultIndex

                    // build marks so MUI renders ticks exactly at each step
                    const marks = q.options.map((opt, i) => ({
                      value: i,
                      label: "", // hide all labels from marks
                    }))

                    // pill label text (option label for selected)
                    const pillLabel = q.options[currentIndex]?.label ?? q.title ?? ""

                    // show center label ONLY when there is a true middle (odd count)
                    const showCenterLabel = count % 2 === 1 && count > 1
                    const centerLabel = showCenterLabel ? (q.options[middleIndex]?.label ?? "") : ""

                    return (
                      <div key={q.id} className="space-y-">
                        <div className="relative">
                          {/* Floating pill — position by percent of index (aligns with marks) */}
                          <div
                            className={`pointer-events-none absolute -top-6 z-10 -translate-x-1/2 px-3 py-1 text-[10px] rounded-full bg-zinc-700/80 text-white transition-opacity whitespace-nowrap ${showPill[q.id] ? "opacity-100" : "opacity-0"
                              }`}
                            style={{
                              left: `${(currentIndex / Math.max(1, count - 1)) * 100}%`,
                              minWidth: "fit-content",
                              width: "auto",
                            }}
                          >
                            {pillLabel}
                          </div>

                          {/* Slider */}
                          <Box sx={{ px: 0.5 }}>
                            <MUISlider
                              disabled={isDisabled}
                              min={0}
                              max={count - 1}
                              step={1}
                              marks={marks}
                              value={currentIndex}
                              onChange={(_e, val) => {
                                if (isDisabled) return
                                const idx = Array.isArray(val) ? val[0] : (val as number)
                                const norm = indexToNormalized(idx, count)
                                onChange(q.id, norm)

                                // show pill briefly
                                setShowPill((s) => ({ ...s, [q.id]: true }))
                                clearTimeout(timersRef.current[q.id])
                                timersRef.current[q.id] = setTimeout(() => {
                                  setShowPill((s) => ({ ...s, [q.id]: false }))
                                }, 900)
                              }}
                              aria-label={q.title ?? q.id}
                              valueLabelDisplay="off"
                              sx={{
                                color: "#fff",
                                height: 10,
                                "& .MuiSlider-thumb": {
                                  width: 14,
                                  height: 14,
                                  boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                                },
                                
                                "& .MuiSlider-track": {
                                  height: 2,
                                  // Bidirectional track from center (except for 2-value sliders)
                                  ...(count > 2 && {
                                    left: currentIndex < middleIndex
                                      ? `${(currentIndex / (count - 1)) * 100}%!important`
                                      : `${(middleIndex / (count - 1)) * 100}%!important`,
                                    width: currentIndex < middleIndex
                                      ? `${((middleIndex - currentIndex) / (count - 1)) * 100}%!important`
                                      : currentIndex > middleIndex
                                        ? `${((currentIndex - middleIndex) / (count - 1)) * 100}%!important`
                                        : '0%!important',
                                  }),
                                },

                                "& .MuiSlider-rail": {
                                  height: 2,
                                  opacity: 0.25,
                                  backgroundColor: "#2a2a2a",
                                },

                                "& .MuiSlider-mark": {
                                  width: 10,
                                  height: 10,
                                  marginTop: 0,
                                  borderRadius: "50%",
                                  backgroundColor: "rgba(255,255,255,0.15)",
                                  transform: "translate(-50%, -50%)",
                                },
                                "& .MuiSlider-markActive": {
                                  backgroundColor: "rgba(255,255,255,0.25)",
                                },
                                "& .MuiSlider-markLabel": {
                                  display: "none",
                                },
                              }}
                            />
                          </Box>
                        </div>

                        {/* Labels for left / center / right */}
                        <div className="block md:grid md:grid-cols-3 text-xs md:text-sm text-zinc-400 -mt-2">
                          {/* Mobile: left/right only, anchored to edges */}
                          <div className="flex items-start justify-between md:hidden">
                            <span className="text-left leading-tight max-w-[48%] break-words">{q.options[0]?.label}</span>
                            <span className="text-right leading-tight max-w-[48%] break-words">{q.options[count - 1]?.label}</span>
                          </div>
                          {/* Desktop+: left/center/right */}
                          <span className="hidden md:block justify-self-start">{q.options[0]?.label}</span>
                          <span className="hidden md:block justify-self-center">
                            {centerLabel}
                          </span>
                          <span className="hidden md:block justify-self-end">
                            {q.options[count - 1]?.label}
                          </span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <GameInput
        value={userInput}
        onChange={setUserInput}
        placeholder="Adjust the sliders above, or describe your brand voice preferences..."
        submitDisabled={isDisabled}
        loading={isLoading}
        onSubmit={() => {
          // Get current batch selections for chat message
          const batchValues = currentQuestions.map(q => {
            const count = Math.max(1, q.options.length)

            let defaultIndex = Math.floor((count - 1) / 2)
            let bestDiff = Number.POSITIVE_INFINITY
            q.options.forEach((opt, idx) => {
              if (typeof opt.value === "number") {
                const diff = Math.abs(opt.value - 0.6)
                if (diff < bestDiff) {
                  bestDiff = diff
                  defaultIndex = idx
                }
              }
            })

            const currentIndex = values[q.id] !== undefined
              ? normalizedToIndex(values[q.id], count)
              : defaultIndex
            return {
              questionId: q.id,
              label: q.options[currentIndex]?.label || ""
            }
          })

          // Get user text input (trimmed)
          const userText = userInput.trim() || undefined

          // Send batch selections and user text to parent
          onBatchSubmit?.(batchValues, userText)

          // Clear input after submission
          setUserInput("")
        }}
        leftIcon={<Search className="h-4 w-4" />}
      />
    </div>
  )
}

export const SliderGame = forwardRef<SliderGameHandle, SliderGameProps>(SliderGameInner)
export default SliderGame

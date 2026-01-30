"use client"

import type React from "react"
import { useState, useEffect, useCallback, useRef, useMemo } from "react"

import { useRouter, useSearchParams } from "next/navigation"
import { Search, Loader2, Check } from "lucide-react"

import {
  type KeywordGameStatus,
  type KeywordBubble,
  type KeywordSliderGameStatus,
  type KeywordSliderGameResult,
  type GoldenCircleStatus,
  startImageGame,
  selectImages,
  completeImageGame,
  type ImageGameImage,
  type ImageGameStartResponse,
  type ImageGameSelectResponse,
  startAudienceGame,
  submitAudienceDemographics,
  submitAudienceSliderBatch
} from "@/_lib/onboarding-game-api"
import type { GameData, KeywordSliderQuestion, AudienceGameSession } from "@/types/game.types"
import { useOnboarding } from "@/hooks/useOnboarding"

import { ChatMessages, type ChatBlock, type ChatMessage } from "@/components/games/ChatMessages"
import { SliderGame } from "@/components/games/SliderGame"
import { ImageSelectionGame } from "@/components/games/ImageSelectionGame"
import AudienceGame from "@/components/games/AudienceGame" // New import
import { GameInput } from "@/components/games/GameInput"
import { motion } from "framer-motion"

const MIN_SELECTION_PER_ROUND = 1
const MIN_THINKING_MS = 800

const minDelay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

export default function OnboardingGamePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const brandId = searchParams.get("brandId")

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const welcomeInitializedRef = useRef(false)

  const [selectedKeywords, setSelectedKeywords] = useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  // const [isLoading, setIsLoading] = useState(true)


  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [gameStarted, setGameStarted] = useState(false)
  const [userInput, setUserInput] = useState("")
  const [tieBreakerSelection, setTieBreakerSelection] = useState<string | null>(null)
  const [autoStartFromDescription, setAutoStartFromDescription] = useState(false)
  const [showResults] = useState(false)


  // Unified onboarding state (keyword game + phases)
  const {
    state,
    phase,
    payload,
    act,
    loading,
  } = useOnboarding(brandId)

  const addMessageToUI = useCallback((message: Omit<ChatMessage, 'timestamp'>) => {
    setMessages(prev => [...prev, { ...message, timestamp: new Date() }])
  }, [])

  const sendUserMessage = useCallback(
    (blocks: ChatBlock[]) => {
      if (!blocks.length) return

      addMessageToUI({
        id: `user-${Date.now()}`,
        type: "user",
        blocks,
      })

      // Normalize for backend
      return blocks.flatMap(b => {
        if (b.kind === "keywords") return b.values
        if (b.kind === "text") return [b.value]
        // images and other non-text blocks are not forwarded to backend text payload
        return []
      })
    },
    [addMessageToUI],
  )




  const [keywordSliderQuestions, setKeywordSliderQuestions] = useState<KeywordSliderQuestion[]>([])
  const [keywordSliderValues, setKeywordSliderValues] = useState<Record<string, number>>({})
  const [keywordSliderSessionId, setKeywordSliderSessionId] = useState<string | null>(null)

  // Audience Game State
  const [audienceSession, setAudienceSession] = useState<AudienceGameSession | null>(null)
  // const [audienceSliderValues, setAudienceSliderValues] = useState<Record<string, number>>({}) // Managed in component or session state

  const [imageSelection, setImageSelection] = useState<GameData["imageSelection"]>({
    sessionId: undefined,
    selectedImageIds: [],
    selectedImageUrls: [],
    availableImages: [],
    context: { archetypes: [], keywords: [], voice_params: {} },
    status: "",
    phase: 1,
    selected_count: 0,
    target_count: 9,
    can_upload: false,
    can_search: false,
    can_generate: false,
    resumed: false,
  })
  const [committedImageIds, setCommittedImageIds] = useState<string[]>([])
  const [isLoadingImages, setIsLoadingImages] = useState(false)

  const thinkingMessageId = useRef<string | null>(null)

  const isBusy = loading || isSubmitting

  const keywordStatus: KeywordGameStatus | null =
    phase === 'onboarding_keyword_game' && payload
      ? (payload as KeywordGameStatus)
      : null

  const isTieBreaker = !!(
    keywordStatus &&
    keywordStatus.status === "tie_breaker" &&
    keywordStatus.tie_breaker_pair
  )

  const filteredBubbles: KeywordBubble[] = useMemo(
    () => keywordStatus?.bubbles ?? [],
    [keywordStatus],
  )

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    })
  }, [messages.length])

  const showThinking = useCallback(() => {
    const id = `thinking-${Date.now()}`
    thinkingMessageId.current = id

    addMessageToUI({
      id,
      type: "assistant",
      blocks: [{ kind: "text", value: "Thinking…" }],
    })
  }, [addMessageToUI])

  const removeThinking = useCallback(() => {
    if (!thinkingMessageId.current) return
    const id = thinkingMessageId.current
    setMessages((prev) => prev.filter((m) => m.id !== id))
    thinkingMessageId.current = null
  }, [])

  useEffect(() => {
    if (!state?.messages || state.messages.length === 0) return

    removeThinking()

    state.messages.forEach((srvMsg) => {
      const content = srvMsg.content
      const blocks: ChatBlock[] = Array.isArray(content)
        ? content.map((c: unknown) => ({ kind: "text" as const, value: String(c) }))
        : [{ kind: "text" as const, value: String(content) }]

      addMessageToUI({
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        type: srvMsg.role as "user" | "assistant" | "system",
        blocks,
      })
    })

  }, [state, addMessageToUI, removeThinking])

  useEffect(() => {
    if (!brandId) {
      console.error("Brand ID is required")
      setIsLoading(false)
      return
    }

    // HARD idempotency guard
    if (welcomeInitializedRef.current) return
    welcomeInitializedRef.current = true

    const welcomeMessage1 = {
      id: "welcome-1",
      type: "system" as const,
      blocks: [{ kind: "text" as const, value: "Thanks! I've learned about your brand." }],
    }

    const welcomeMessage2 = {
      id: "welcome-2",
      type: "system" as const,
      blocks: [{
        kind: "text" as const, value:
          "I'm excited to help discover your brand's unique personality!\n" +
          "We'll play some fun games together. Ready to start?\n" +
          "Type 'ready' to begin!",
      }]
    }

    const run = async () => {
      let storedDescription: string | null = null
      if (typeof window !== "undefined") {
        storedDescription = window.sessionStorage.getItem("onboarding_brand_description")
        if (storedDescription) {
          window.sessionStorage.removeItem("onboarding_brand_description")
        }
      }

      if (storedDescription && storedDescription.trim()) {
        const trimmed = storedDescription.trim()

        // Show a short acknowledgment, then the user's own description as a chat bubble
        addMessageToUI(welcomeMessage1)
        addMessageToUI({
          id: `user-desc-${Date.now()}`,
          type: "user",
          blocks: [{ kind: "text", value: trimmed }],
        })

        // Automatically start the keyword game without requiring "Ready"
        setAutoStartFromDescription(true)
      } else {
        // No description provided earlier – fall back to the normal welcome + Ready flow
        addMessageToUI(welcomeMessage1)
        addMessageToUI(welcomeMessage2)
      }

      setIsLoading(false)
    }

    run()
  }, [brandId, addMessageToUI])

  useEffect(() => {
    // This effect handles transition from keyword game to slider game
    // It will NOT run when resuming directly to slider phase (initializeGame handles that)
    if (phase === 'onboarding_keyword_slider_game' && !keywordSliderSessionId && gameStarted) {

      const run = async () => {
        try {
          const res = await act('start')
          if (res.success && res.game_response) {
            const slider = res.game_response as KeywordSliderGameStatus

            // Map questions using strand_slug as the stable key
            const questions: KeywordSliderQuestion[] = slider.questions.map((q) => ({
              id: q.strand_slug || q.id,
              title: q.title,
              description: q.description,
              strand_slug: q.strand_slug,
              category: q.category,
              display_order: q.display_order,
              options: q.options,
            }))

            // Map backend scores (discrete values like 0.2-1.0) into
            // SliderGame's normalized positions (0-1 based on option index)
            const normalizedValues: Record<string, number> = {}

            slider.questions.forEach((q) => {
              // Use strand_slug as the stable key (fallback to id)
              const key = q.strand_slug || q.id

              // Prefer an explicit current value, otherwise fall back to ai suggestion (backend: ai_suggested_value)
              const serverScore = (q.current && typeof q.current.value === "number")
                ? q.current.value
                : (typeof q.ai_suggested_value === "number" ? q.ai_suggested_value : undefined)


              // Skip if no valid server score
              if (typeof serverScore !== "number") return

              const count = Math.max(1, q.options.length)
              if (count <= 1) {
                normalizedValues[key] = 0
                return
              }

              // Find the option whose value is closest to the backend score
              let bestIndex = 0
              let bestDiff = Number.POSITIVE_INFINITY
              q.options.forEach((opt, idx) => {
                if (typeof opt.value === "number") {
                  const diff = Math.abs(opt.value - serverScore)
                  if (diff < bestDiff) {
                    bestDiff = diff
                    bestIndex = idx
                  }
                }
              })

              // Convert option index to normalized value (0-1)
              const norm = count > 1 ? bestIndex / (count - 1) : 0
              normalizedValues[key] = norm
            })

            setKeywordSliderQuestions(questions)
            setKeywordSliderSessionId(slider.session_id)
            setKeywordSliderValues(normalizedValues)
          }
        } catch (err) {
          console.error("Failed to start slider game:", err)
        }
      }

      run()
    }
  }, [phase, act, keywordSliderSessionId, gameStarted])

  useEffect(() => {
    if (phase !== 'onboarding_image_game' || imageSelection.sessionId || !brandId) {
      return
    }

    const run = async () => {
      try {
        setIsLoadingImages(true)
        const response = await startImageGame(brandId)
        // The user's snippet seems to imply `payload` might contain the image game response
        // If `payload` is used, the `startImageGame` call might be redundant or handled differently.
        // Assuming `response` is the `currentPhaseData.game_response` equivalent for this context.
        const currentPhaseDataGameResponse = response as ImageGameStartResponse | ImageGameSelectResponse;

        setImageSelection((prev) => ({
          ...prev,
          sessionId: currentPhaseDataGameResponse.session_id,
          selectedImageIds: [],
          selectedImageUrls: [],
          availableImages: response.initial_images || [], // Restored!
          can_upload: response.can_upload ?? prev.can_upload,
          can_search: response.can_search ?? prev.can_search,
          can_generate: response.can_generate ?? prev.can_generate,
          resumed: response.resumed ?? prev.resumed,
        }))
      } catch (err) {
        console.error("Failed to initialize image game:", err)
      } finally {
        setIsLoadingImages(false)
      }
    }

    run()
  }, [phase, imageSelection.sessionId, brandId])

  // Initialize Audience Game when phase switches
  useEffect(() => {
    if (phase === 'onboarding_audience_game' && brandId && !audienceSession) {
      const initAudience = async () => {
        try {
          // Start game if not already
          const res = await startAudienceGame(brandId)
          if (res.game_response) {
            setAudienceSession(res.game_response)

            // Render any messages returned by the backend (assistant/system/user)
            if (Array.isArray(res.messages) && res.messages.length > 0) {
              res.messages.forEach((srvMsg: any, idx: number) => {
                const content = srvMsg.content
                const blocks: ChatBlock[] = Array.isArray(content)
                  ? content.map((c: unknown) => ({ kind: "text" as const, value: String(c) }))
                  : [{ kind: "text" as const, value: String(content) }]

                addMessageToUI({
                  id: `aud-msg-${Date.now()}-${idx}`,
                  type: (srvMsg.role as "user" | "assistant" | "system") || "assistant",
                  blocks,
                })
              })
            } else {
              addMessageToUI({
                id: 'aud-start', type: 'system',
                blocks: [{ kind: 'text', value: "Let's define your target audience demographics." }]
              })
            }
          }

        } catch (e) { console.error(e) }
      }
      initAudience()
    }
  }, [phase, brandId, audienceSession, addMessageToUI])


  const handleComplete = useCallback(() => {
    if (!brandId) return
    // Don't show results overlay, let the phase transition handle it.
    // setShowResults(true)

    // Trigger phase update check if needed, or wait for polling/revalidation
    // acts('get_status') might be needed if phase doesn't update auto
  }, [brandId])

  const initializeGame = useCallback(async () => {
    if (!brandId) return

    try {
      setIsSubmitting(true)
      showThinking()

      // Start with golden circle - backend will deduce or ask questions
      const [response] = await Promise.all([
        act("start_golden_circle"),
        minDelay(MIN_THINKING_MS),
      ])

      if (response.success) {
        setGameStarted(true)

        // Handle different phases based on response
        const currentPhase = response.current_phase

        // Golden Circle phase - need user confirmation
        if (currentPhase === 'onboarding_golden_circle' && response.game_response) {
          console.log('[Golden Circle] In progress, status:', response.game_response)
          // Messages will be handled by the message useEffect
        }

        // Golden Circle is already complete - start keyword game
        if (currentPhase === 'onboarding_keyword_game') {
          console.log('[InitializeGame] Golden circle complete, starting keyword game')
          // Call start to get keyword bubbles
          const keywordResponse = await act("start")
          if (keywordResponse.success && keywordResponse.game_response) {
            console.log('[InitializeGame] Keyword game started with bubbles')
          }
        }

        // If resuming at slider game - initialize slider state
        if (currentPhase === 'onboarding_keyword_slider_game' && response.game_response) {
          const slider = response.game_response as KeywordSliderGameStatus

          const questions: KeywordSliderQuestion[] = slider.questions.map((q) => ({
            id: q.strand_slug || q.id,
            title: q.title,
            description: q.description,
            strand_slug: q.strand_slug,
            category: q.category,
            display_order: q.display_order,
            options: q.options,
          }))

          const normalizedValues: Record<string, number> = {}
          slider.questions.forEach((q) => {
            const key = q.strand_slug || q.id
            const serverScore =
              typeof q.current?.value === "number"
                ? q.current.value
                : typeof q.ai_suggested_value === "number"
                  ? q.ai_suggested_value
                  : undefined

            if (typeof serverScore !== "number") return

            const count = Math.max(1, q.options.length)
            if (count <= 1) {
              normalizedValues[key] = 0
              return
            }

            let bestIndex = 0
            let bestDiff = Number.POSITIVE_INFINITY
            q.options.forEach((opt, idx) => {
              if (typeof opt.value === "number") {
                const diff = Math.abs(opt.value - serverScore)
                if (diff < bestDiff) {
                  bestDiff = diff
                  bestIndex = idx
                }
              }
            })

            const norm = count > 1 ? bestIndex / (count - 1) : 0
            normalizedValues[key] = norm
          })

          setKeywordSliderQuestions(questions)
          setKeywordSliderValues((prev) => ({ ...prev, ...normalizedValues }))
        }
      }
    } catch (err) {
      console.error("Failed to start game:", err)
    } finally {
      removeThinking()
      setIsSubmitting(false)
    }
  }, [act, brandId, showThinking, removeThinking])

  useEffect(() => {
    if (!autoStartFromDescription) return
    initializeGame()
  }, [autoStartFromDescription, initializeGame])

  const toggleKeyword = useCallback((keywordId: string) => {
    setSelectedKeywords((prev) => {
      const next = new Set(prev)
      if (next.has(keywordId)) {
        next.delete(keywordId)
      } else {
        next.add(keywordId)
      }
      return next
    })
  }, [])

  const handleContinue = useCallback(async () => {
    if (!keywordStatus || !brandId || isBusy) return

    const keywordWords = filteredBubbles
      .filter(b => selectedKeywords.has(b.id))
      .map(b => b.word)

    const text = userInput.trim()

    if (keywordWords.length < MIN_SELECTION_PER_ROUND && !text) return

    try {
      setIsSubmitting(true)

      const blocks: ChatBlock[] = []

      if (keywordWords.length) {
        blocks.push({
          kind: "keywords",
          values: keywordWords,
        })
      }

      if (text) {
        blocks.push({
          kind: "text",
          value: text,
        })
      }

      const userMessages = sendUserMessage(blocks)

      // 3) Then show thinking bubble
      showThinking()

      const [response] = await Promise.all([
        act("select_keywords", {
          keyword_ids: Array.from(selectedKeywords),
          ...(text && { user_text: text }),
          session_id: keywordStatus.session_id,
        },
          userMessages,
        ),
        minDelay(MIN_THINKING_MS),
      ])

      // 4) If the backend returned AI-suggested keywords, show them as assistant bubbles
      const gameResponse = response?.game_response as KeywordGameStatus | undefined
      const aiSuggested = gameResponse?.ai_suggested

      if (Array.isArray(aiSuggested) && aiSuggested.length > 0) {
        addMessageToUI({
          id: `ai-keywords-${Date.now()}`,
          type: "ai_keywords",
          blocks: [{ kind: "keywords", values: aiSuggested }],
        })
      }

      setSelectedKeywords(new Set())
      setUserInput("")
    } catch (err) {
      console.error("Failed to continue keyword game:", err)
    } finally {
      removeThinking()
      setIsSubmitting(false)
    }
  }, [
    act,
    brandId,
    keywordStatus,
    selectedKeywords,
    userInput,
    filteredBubbles,
    addMessageToUI,
    isBusy,
    showThinking,
    removeThinking,
  ])

  const handleTieBreaker = useCallback(
    async (winnerId: string, loserId: string, winnerWord: string) => {
      if (!brandId || !keywordStatus || !keywordStatus.tie_breaker_pair || isBusy) return

      try {
        setIsSubmitting(true)
        const userMessages = sendUserMessage([
          { kind: "keywords", values: [winnerWord] }
        ])

        // Then show thinking bubble
        showThinking()

        await Promise.all([
          act("tiebreak", {
            winner_id: winnerId,
            loser_id: loserId,
            column_slug: keywordStatus.tie_breaker_pair.column,
            session_id: keywordStatus.session_id,
          },
            userMessages
          ),
          minDelay(MIN_THINKING_MS),
        ])

        setTieBreakerSelection(null)
      } catch (err) {
        console.error("Failed to submit tie breaker:", err)
      } finally {
        removeThinking()
        setIsSubmitting(false)
      }
    },
    [act, brandId, keywordStatus, addMessageToUI, isBusy, showThinking, removeThinking],
  )

  const handleSliderBatchSubmit = useCallback(async (
    batchValues: { questionId: string; label: string }[],
    userText?: string
  ) => {
    if (!keywordSliderSessionId || !brandId || isBusy) return

    try {
      setIsSubmitting(true)

      // Convert normalized UI values (0-1 based on option index)
      // back to discrete option.value scores for the backend (e.g., 0.2, 0.4, 0.6, 0.8, 1.0)
      const sliderValuesForApi: Record<string, number> = {}

      // Only process current batch questions
      keywordSliderQuestions.forEach((q) => {
        // Use strand_slug as the stable key (fallback to id)
        const key = q.strand_slug || q.id
        const normalizedValue = keywordSliderValues[key]

        // If missing, default to neutral 0.6
        if (normalizedValue === undefined) {
          sliderValuesForApi[key] = 0.6
          return
        }

        const count = Math.max(1, q.options.length)

        // Convert normalized value to option index
        const optionIndex = count > 1 ? Math.round(normalizedValue * (count - 1)) : 0
        const selectedOption = q.options[optionIndex]

        // Use the discrete value from the selected option
        const discreteValue = typeof selectedOption?.value === "number" ? selectedOption.value : 0.6
        sliderValuesForApi[key] = discreteValue
      })

      const labels = batchValues.map(b => b.label).filter(Boolean)

      // Combine slider labels and user text for chat message
      const chatMessageParts: string[] = []
      if (labels.length > 0) {
        chatMessageParts.push(...labels)
      }
      if (userText && userText.trim()) {
        chatMessageParts.push(userText.trim())
      }

      // Send user message for chat (slider selections + user text)
      if (chatMessageParts.length > 0) {
        const userMessageBlocks: ChatBlock[] = []

        // Add slider selections as keywords
        if (labels.length > 0) {
          userMessageBlocks.push({ kind: "keywords", values: labels })
        }

        // Add user text as text block
        if (userText && userText.trim()) {
          userMessageBlocks.push({ kind: "text", value: userText.trim() })
        }

        sendUserMessage(userMessageBlocks)
      }

      showThinking()

      // Send user text to backend - backend will process it and auto-select sliders
      const [response] = await Promise.all([
        act(
          "submit_slider_batch",
          {
            session_id: keywordSliderSessionId,
            slider_values: sliderValuesForApi,
            ...(userText && userText.trim() && { user_text: userText.trim() }),
          },
          chatMessageParts.length > 0 ? chatMessageParts : undefined
        ),
        minDelay(MIN_THINKING_MS),
      ])

      // Handle response - update questions if more batches, or complete if done
      if (response.success && response.game_response) {
        const gameResponse = response.game_response as KeywordSliderGameStatus | KeywordSliderGameResult

        if (gameResponse.status === "completed") {
          // Game is complete - phase transition will happen automatically via backend
          // Clear slider state as we're moving to next phase
          setKeywordSliderQuestions([])
          setKeywordSliderValues({})
          return
        }

        // Update with next batch of questions
        const slider = gameResponse as KeywordSliderGameStatus
        if (slider.questions && slider.questions.length > 0) {
          const questions: KeywordSliderQuestion[] = slider.questions.map((q) => ({
            id: q.strand_slug || q.id,
            title: q.title,
            description: q.description,
            strand_slug: q.strand_slug,
            category: q.category,
            display_order: q.display_order,
            options: q.options,
          }))

          // Map backend scores into normalized positions
          // Backend may have auto-selected sliders based on user text
          const normalizedValues: Record<string, number> = {}
          slider.questions.forEach((q) => {
            const key = q.strand_slug || q.id
            const serverScore = (q.current && typeof q.current.value === "number")
              ? q.current.value
              : (typeof q.ai_suggested_value === "number" ? q.ai_suggested_value : undefined)


            if (typeof serverScore !== "number") return

            const count = Math.max(1, q.options.length)
            if (count <= 1) {
              normalizedValues[key] = 0
              return
            }

            // Find the option whose value is closest to the backend score
            let bestIndex = 0
            let bestDiff = Number.POSITIVE_INFINITY
            q.options.forEach((opt, idx) => {
              if (typeof opt.value === "number") {
                const diff = Math.abs(opt.value - serverScore)
                if (diff < bestDiff) {
                  bestDiff = diff
                  bestIndex = idx
                }
              }
            })

            // Convert option index to normalized value (0-1)
            const norm = count > 1 ? bestIndex / (count - 1) : 0
            normalizedValues[key] = norm
          })

          setKeywordSliderQuestions(questions)
          // Update values - backend may have auto-selected based on user text
          setKeywordSliderValues((prev) => ({ ...prev, ...normalizedValues }))
        }
      }

    } catch (err) {
      console.error("Failed to submit slider batch:", err)
    } finally {
      removeThinking()
      setIsSubmitting(false)
    }
  }, [act, brandId, keywordSliderSessionId, keywordSliderQuestions, keywordSliderValues, isBusy, showThinking, removeThinking, sendUserMessage])

  const handleKeywordSliderComplete = useCallback(async () => {
    // This is called when all batches are complete
    // The backend will have already marked it as completed
    if (!keywordSliderSessionId || isBusy) return
    // Phase transition will happen automatically via backend response
  }, [keywordSliderSessionId, isBusy])

  const handleKeywordSliderChange = useCallback((questionId: string, value: number) => {
    setKeywordSliderValues((prev) => ({ ...prev, [questionId]: value }))
  }, [])

  const [preSearchImages, setPreSearchImages] = useState<ImageGameImage[] | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const latestQueryRef = useRef("")

  const handleSearch = useCallback(async (query: string) => {
    if (!imageSelection.sessionId || !brandId || isBusy) return

    console.log(`[handleSearch] Query: "${query}"`, { preSearchImagesLength: preSearchImages?.length })
    latestQueryRef.current = query

    // Clear search -> Restore original images
    if (!query.trim()) {
      if (preSearchImages) {
        console.log("[handleSearch] Restoring pre-search images")
        setImageSelection((prev) => ({
          ...prev,
          availableImages: preSearchImages
        }))
        setPreSearchImages(null)
      } else {
        console.log("[handleSearch] No pre-search images to restore")
      }
      return
    }

    // New search -> Save current images if not already saved
    if (!preSearchImages) {
      console.log("[handleSearch] Saving current images as pre-search backup")
      setPreSearchImages(imageSelection.availableImages)
    }

    try {
      setIsLoadingImages(true)
      const { searchImages } = await import("@/_lib/onboarding-game-api") // Dynamic import to avoid circular dependency if any

      const response = await searchImages(brandId, imageSelection.sessionId, query)

      // Racing check: if query changed while we were waiting, ignore this valid result
      if (query !== latestQueryRef.current) {
        console.log(`[handleSearch] Ignoring stale result for "${query}" (current: "${latestQueryRef.current}")`)
        return
      }

      console.log("[handleSearch] Response:", response)

      if (response.success && response.images) {
        console.log(`[handleSearch] Updating availableImages with ${response.images.length} results`)
        setImageSelection((prev) => ({
          ...prev,
          availableImages: response.images
        }))
      }
    } catch (error) {
      console.error("Search failed:", error)
    } finally {
      setIsLoadingImages(false)
    }
  }, [imageSelection.sessionId, imageSelection.availableImages, brandId, isBusy, preSearchImages])

  const handleSelectImage = useCallback(
    async (url: string) => {
      if (isBusy) return
      const currentSelected = imageSelection.selectedImageUrls
      const isSelected = currentSelected.includes(url)

      if (isSelected) {
        const newSelected = currentSelected.filter((imgUrl) => imgUrl !== url)
        setImageSelection((prev) => ({
          ...prev,
          selectedImageUrls: newSelected,
          selectedImageIds: prev.selectedImageIds.filter(
            (_, index) => currentSelected[index] !== url,
          ),
        }))
      } else {
        const newSelected = [...currentSelected, url]
        const imageId = imageSelection.availableImages.find(
          (img) => img.file_url === url || img.thumbnail_url === url
        )?.id

        if (imageId) {
          setImageSelection((prev) => ({
            ...prev,
            selectedImageUrls: newSelected,
            selectedImageIds: [...prev.selectedImageIds, imageId],
          }))
        }
      }
    },
    [imageSelection, isBusy],
  )

  const handleUploadComplete = useCallback((image: ImageGameImage) => {
    setImageSelection((prev) => {
      // 1. Add to known available images if not present
      const exists = prev.availableImages.some((img) => img.id === image.id)
      const newAvailable = exists ? prev.availableImages : [image, ...prev.availableImages]

      // 2. Select the uploaded image
      // Note: We prioritize thumbnail_url for consistency with ImageSelectionGame display optimization
      const displayUrl = image.thumbnail_url || image.file_url
      const isSelected = prev.selectedImageIds.includes(image.id)

      if (isSelected) {
        return { ...prev, availableImages: newAvailable }
      }

      return {
        ...prev,
        availableImages: newAvailable,
        selectedImageIds: [...prev.selectedImageIds, image.id],
        selectedImageUrls: [...prev.selectedImageUrls, displayUrl],
      }
    })

    // 3. Update backup list if we are in a search/refinement context
    // This ensures the upload isn't "lost" if the user clears the search query
    setPreSearchImages((curr) => {
      if (!curr) return null
      const inBackup = curr.some((img) => img.id === image.id)
      return inBackup ? curr : [image, ...curr]
    })
  }, [])

  const handleImageGameContinue = useCallback(async () => {
    if (!imageSelection.sessionId || !brandId || isBusy) return

    try {
      // 1. Identify new selections that haven't been committed
      const newIds = imageSelection.selectedImageIds.filter(
        id => !committedImageIds.includes(id)
      )

      // Show only newly selected images in chat before submitting
      if (newIds.length > 0) {
        // Get URLs for the newly selected images only
        const newlySelectedUrls = imageSelection.availableImages
          .filter(img => newIds.includes(img.id))
          .map(img => img.file_url || img.thumbnail_url)

        if (newlySelectedUrls.length > 0) {
          addMessageToUI({
            id: `user-images-${Date.now()}`,
            type: "user",
            blocks: [{
              kind: "images",
              values: newlySelectedUrls
            }]
          })
        }
      }

      setIsSubmitting(true)

      // Only show thinking spinner if we are NOT potentially completing the game
      // User requested NO spinner during transition
      const totalSelected = imageSelection.selectedImageIds.length
      if (totalSelected < 10) {
        showThinking()
      }

      const { selectImages } = await import("@/_lib/onboarding-game-api")

      // 2. Send batch to backend
      const currentAvailableIds = imageSelection.availableImages.map(img => img.id)
      const response = await selectImages(brandId, imageSelection.sessionId, newIds, undefined, currentAvailableIds)

      if (response.success) {
        // Auto-complete if backend says we met the target (is_completed)
        // OR if we met the minimum (can_complete) and user clicked "Continue"
        if (response.is_completed || response.can_complete) {
          // Game Over -> Complete
          // USE act() to update shared state so 'phase' changes!
          await Promise.all([
            act('complete_image_game', { session_id: imageSelection.sessionId }),
            minDelay(MIN_THINKING_MS),
          ]).then(responses => {
            const res = responses[0]
          })
          setIsSubmitting(false)
          // handleComplete() // Phase transition handles it
        } else {
          // 3. Continue Game -> Refresh with suggestions
          const newImages = response.suggested_images || []

          // Replace available images with new suggestions to "refresh" the view
          // This forces the user to choose from the new refinement batch
          if (newImages.length > 0) {
            setImageSelection(prev => ({
              ...prev,
              availableImages: newImages,
            }))
            // CRITICAL: Clear pre-search backup so we don't "revert" to old images when we clear the query
            setPreSearchImages(null)
            // Clear search query to indicate new phase and show all new images
            setSearchQuery("")
          } else {
            // If no new images (weird), keeps current or maybe handle gracefully
            console.warn("No new images returned for refinement")
          }

          // Mark these IDs as committed
          setCommittedImageIds(prev => [...prev, ...newIds])

          removeThinking()
          setIsSubmitting(false)
          // Optional: scroll to bottom or provide feedback
        }
      } else {
        console.error("Select images failed", response)
        removeThinking()
        setIsSubmitting(false)
      }

    } catch (error) {
      console.error('Failed to update image game:', error)
      removeThinking()
      setIsSubmitting(false)
    }
  }, [imageSelection, brandId, isBusy, showThinking, removeThinking, handleComplete, committedImageIds])

  if (isLoading && messages.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-white mb-4" />
        <p className="text-white/70">Preparing your brand discovery...</p>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <div className="sticky top-0 z-10 bg-black/40 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-3">
          {(() => {
            const steps = [
              'onboarding_keyword_game',
              'onboarding_keyword_slider_game',
              'onboarding_image_game',
              'onboarding_audience_game',
            ] as const
            const labels = ['Keyword', 'Slider', 'Images', 'Audience']
            const idx = Math.max(0, steps.indexOf((phase as any) || 'onboarding_keyword_game'))
            const pctFor = (i: number) => {
              if (i < idx) return 100
              if (i > idx) return 0
              switch (steps[i]) {
                case 'onboarding_keyword_game':
                  return Math.max(0, Math.min(100, Number(keywordStatus?.progress_percentage || 0)))
                case 'onboarding_keyword_slider_game': {
                  const gr = state?.game_response as any
                  const total = Number(gr?.total_questions || 13)
                  const answered = Number(gr?.completed_count || 0)
                  return total > 0 ? Math.round((answered / total) * 100) : 0
                }
                case 'onboarding_image_game': {
                  const total = 10
                  const selected = imageSelection.selectedImageUrls.length
                  return Math.min(100, Math.round((selected / total) * 100))
                }
                case 'onboarding_audience_game': {
                  if (!audienceSession) return 0
                  if ((audienceSession as any).phase === 'demographics') return 0
                  const total = Number(audienceSession?.total_count || 0)
                  const answered = Number(audienceSession?.completed_count || 0)
                  return total > 0 ? Math.round((answered / total) * 100) : 0
                }
                default:
                  return 0
              }
            }
            return (
              <div className="py-1 grid grid-cols-4 gap-3 items-center text-center w-full lg:w-1/2 mx-auto">
                {steps.map((_, i) => {
                  const pct = pctFor(i)
                  const isDone = pct >= 100
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div className="h-full bg-white transition-all duration-500 ease-out" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })()}
        </div>
      </div>

      <div
        className="flex-1 min-h-0 overflow-y-auto px-4 pt-24 transition-all duration-300 no-scrollbar"
      >
        <ChatMessages messages={messages} />
        <div ref={messagesEndRef} className="h-24" />
      </div>

      <div className="shrink-0 border-zinc-800/50">
        <motion.div
          layout
          transition={{ type: "tween", duration: 0.25, ease: "easeInOut" }}
          className="max-w-4xl mx-auto px-4 py-6"
        >
          {!gameStarted ? (
            <div className="space-y-4">
              <div className="bg-zinc-900/60 rounded-3xl border border-zinc-800/50 backdrop-blur-sm mb-3 overflow-hidden">
                {/* Top actions */}
                <div className="flex flex-wrap gap-2 p-4">
                  <button
                    disabled={isBusy}
                    onClick={() => {
                      if (isBusy) return
                      const userMsgId = Date.now().toString() + Math.random().toString(36).slice(2)
                      const sysMsgId = userMsgId + "-sys"

                      // Add user message then system message
                      addMessageToUI({
                        id: userMsgId,
                        type: "user",
                        blocks: [{ kind: "text", value: "ready" }],
                      })

                      addMessageToUI({
                        id: sysMsgId,
                        type: "system",
                        blocks: [{ kind: "text", value: "Awesome, let's play the game!" }],
                      })

                      setUserInput("")
                      initializeGame()
                    }}
                    className={`px-4 py-2 rounded-full bg-white text-black hover:bg-white/90 flex items-center gap-2 text-sm transition ${isBusy ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                      }`}
                  >
                    <Check className="h-3 w-3" />
                    Ready
                  </button>
                </div>

                {/* Input row (form submit handles Enter + click consistently) */}
                <GameInput
                  value={userInput}
                  onChange={setUserInput}
                  placeholder="Or type 'ready' to begin..."
                  leftIcon={<Search className="h-4 w-4" />}
                  submitDisabled={userInput.trim().toLowerCase() !== "ready" || isBusy}
                  disabled={isBusy}
                  loading={isBusy}
                  onSubmit={() => {
                    if (isBusy) return
                    const userMsgId = Date.now().toString()
                    const sysMsgId = userMsgId + "-sys"
                    addMessageToUI({
                      id: userMsgId, type: "user",
                      blocks: [{ kind: "text", value: "ready" }],
                    })

                    addMessageToUI({
                      id: sysMsgId,
                      type: "system",
                      blocks: [{ kind: "text", value: "Awesome, let's play the game!" }],
                    })

                    setUserInput("")
                    initializeGame()
                  }}
                />

              </div>

            </div>
          ) : (
            <div className="space-y-4">
              {/* Golden Circle phase - chat input for confirmation/questions */}
              {phase === 'onboarding_golden_circle' && (() => {
                const goldenCircle = state?.game_response as GoldenCircleStatus | undefined

                const handleGoldenCircleConfirm = async () => {
                  if (isBusy) return
                  addMessageToUI({
                    id: `user-${Date.now()}`,
                    type: "user",
                    blocks: [{ kind: "text", value: "yes" }],
                  })
                  setIsSubmitting(true)
                  try {
                    const confirmResponse = await act("confirm_golden_circle", {
                      what: goldenCircle?.what,
                      why: goldenCircle?.why,
                      how: goldenCircle?.how,
                    })

                    // After confirming golden circle, start the keyword game
                    if (confirmResponse.success && confirmResponse.current_phase === 'onboarding_keyword_game') {
                      addMessageToUI({
                        id: `system-${Date.now()}`,
                        type: "system",
                        blocks: [{ kind: "text", value: "Great! Your brand's Golden Circle is saved. Let's move on to discover your brand's personality!" }],
                      })
                      // Start the keyword game to get bubbles
                      await act("start")
                    }
                  } finally {
                    setIsSubmitting(false)
                  }
                }

                return (
                  <div className="bg-zinc-900/60 rounded-3xl border border-zinc-800/50 backdrop-blur-sm mb-3 overflow-hidden">
                    <div className="flex flex-wrap gap-2 p-4">
                      {goldenCircle?.status === 'awaiting_confirmation' && (
                        <button
                          disabled={isBusy}
                          onClick={handleGoldenCircleConfirm}
                          className={`px-4 py-2 rounded-full bg-white text-black hover:bg-white/90 flex items-center gap-2 text-sm transition ${isBusy ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                        >
                          <Check className="h-3 w-3" />
                          Confirm
                        </button>
                      )}
                    </div>
                    <GameInput
                      value={userInput}
                      onChange={setUserInput}
                      placeholder={
                        goldenCircle?.status === 'awaiting_confirmation'
                          ? "Type 'yes' to confirm, or tell me what you'd like to change..."
                          : goldenCircle?.status === 'needs_purpose'
                            ? "Enter your brand purpose statement (one concise sentence)..."
                            : "Enter your response here..."
                      }
                      submitDisabled={!userInput.trim() || isBusy}
                      disabled={isBusy}
                      loading={isBusy}
                      onSubmit={async () => {
                        if (isBusy || !userInput.trim()) return
                        const message = userInput
                        const text = message.trim().toLowerCase()
                        addMessageToUI({
                          id: `user-${Date.now()}`,
                          type: "user",
                          blocks: [{ kind: "text", value: message }],
                        })
                        setUserInput("")
                        setIsSubmitting(true)
                        try {
                          // Only allow text confirmation if we're actually waiting for it
                          if (goldenCircle?.status === 'awaiting_confirmation' && (text === "yes" || text === "confirm")) {
                            const confirmResponse = await act("confirm_golden_circle", {
                              what: goldenCircle?.what,
                              why: goldenCircle?.why,
                              how: goldenCircle?.how,
                            })

                            // After confirming golden circle, start the keyword game
                            if (confirmResponse.success && confirmResponse.current_phase === 'onboarding_keyword_game') {
                              addMessageToUI({
                                id: `system-${Date.now()}`,
                                type: "system",
                                blocks: [{ kind: "text", value: "Great! Your brand's Golden Circle is saved. Let's move on to discover your brand's personality!" }],
                              })
                              await act("start")
                            }
                          } else if (goldenCircle?.status === 'needs_purpose') {
                            const submitResponse = await act("submit_purpose_statement", {
                              purpose_statement: message,
                            })
                            if (submitResponse.success && submitResponse.current_phase === 'onboarding_keyword_game') {
                              // Optionally show a short system message
                              addMessageToUI({
                                id: `system-${Date.now()}`,
                                type: "system",
                                blocks: [{ kind: "text", value: "Purpose statement saved. Moving to Keyword Selection…" }],
                              })
                              // Start keyword game to fetch bubbles
                              await act("start")
                            }
                          } else {
                            await act("golden_circle_chat", {
                              user_message: message,
                              existing_values: {
                                what: goldenCircle?.what,
                                why: goldenCircle?.why,
                                how: goldenCircle?.how,
                              }
                            })
                          }
                        } finally {
                          setIsSubmitting(false)
                        }
                      }}
                    />
                  </div>
                )
              })()}

              {phase === 'onboarding_keyword_game' && (
                <div className="bg-zinc-900/60 rounded-3xl border border-zinc-800/50 backdrop-blur-sm mb-3">
                  {isTieBreaker && keywordStatus.tie_breaker_pair ? (
                    <div>
                      <div className="flex flex-wrap gap-1 p-4 justify-start">
                        {[keywordStatus.tie_breaker_pair.keyword_1, keywordStatus.tie_breaker_pair.keyword_2].map((kw) => {
                          const isSelected = tieBreakerSelection === kw.id
                          return (
                            <button
                              key={kw.id}
                              disabled={isBusy}
                              onClick={() => {
                                if (isBusy) return
                                setTieBreakerSelection(kw.id)
                              }}
                              className={`
                                px-3 py-2 rounded-full border transition-all duration-200 cursor-pointer
                                flex items-center gap-2 text-sm whitespace-nowrap
                                ${isSelected
                                  ? "bg-white text-black border-white"
                                  : "bg-transparent text-white border-zinc-700 hover:border-zinc-500"
                                }
                                ${isBusy ? " opacity-50 cursor-not-allowed" : ""}
                              `}
                            >
                              {isSelected && <Check className="h-3 w-3 shrink-0" />}
                              <span>{kw.word}</span>
                            </button>
                          )
                        })}
                      </div>

                      <GameInput
                        value=""
                        onChange={() => { }}
                        placeholder="Select your preferred keyword"
                        submitDisabled={!tieBreakerSelection || isBusy}
                        loading={isBusy}
                        disabled={isBusy}
                        onSubmit={() => {
                          if (isBusy) return
                          if (tieBreakerSelection && keywordStatus.tie_breaker_pair) {
                            const winner =
                              keywordStatus.tie_breaker_pair.keyword_1.id === tieBreakerSelection
                                ? keywordStatus.tie_breaker_pair.keyword_1
                                : keywordStatus.tie_breaker_pair.keyword_2
                            const loser =
                              keywordStatus.tie_breaker_pair.keyword_1.id === tieBreakerSelection
                                ? keywordStatus.tie_breaker_pair.keyword_2
                                : keywordStatus.tie_breaker_pair.keyword_1
                            handleTieBreaker(winner.id, loser.id, winner.word)
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <div className="">
                      <div className="flex flex-wrap gap-1 min-h-[44px] justify-start p-4">
                        {filteredBubbles.slice(0, 8).map((bubble: KeywordBubble) => {
                          const isSelected = selectedKeywords.has(bubble.id)

                          return (
                            <button
                              key={bubble.id}
                              disabled={isBusy}
                              onClick={() => {
                                if (isBusy) return
                                toggleKeyword(bubble.id)
                              }}
                              className={`
                                px-3 py-2 rounded-full border transition-all duration-200 flex items-center gap-2 text-sm whitespace-nowrap
                                ${isSelected
                                  ? "bg-white text-black border-white"
                                  : "bg-transparent text-white border-zinc-700 hover:border-zinc-500"
                                }
                                ${isBusy ? " opacity-50 cursor-not-allowed" : " cursor-pointer"}
                              `}
                            >
                              {isSelected && <Check className="h-3 w-3 shrink-0" />}
                              <span>{bubble.word}</span>
                            </button>
                          )
                        })}
                      </div>

                      <GameInput
                        value={userInput}
                        onChange={setUserInput}
                        placeholder="Describe your brand or click keywords above..."
                        leftIcon={<Search className="h-4 w-4" />}
                        submitDisabled={
                          (selectedKeywords.size < MIN_SELECTION_PER_ROUND &&
                            !userInput.trim()) ||
                          isBusy
                        }
                        disabled={isBusy}
                        loading={isBusy}
                        onSubmit={handleContinue}
                      />
                    </div>
                  )}
                </div>
              )}
              {(phase === 'onboarding_keyword_slider_game' ||
                phase === 'onboarding_audience_game' ||
                phase === 'onboarding_image_game') && (
                  <div>
                    {phase === 'onboarding_keyword_slider_game' && (
                      <div className="bg-zinc-900/60 rounded-3xl border border-zinc-800/50 backdrop-blur-sm mb-3">
                        <SliderGame
                          title="Voice & Personality Slider"
                          questions={keywordSliderQuestions}
                          values={keywordSliderValues}
                          onChange={handleKeywordSliderChange}
                          totalQuestions={keywordSliderQuestions.length > 0 && state?.game_response && typeof state.game_response === 'object' && 'total_questions' in state.game_response ? (state.game_response as KeywordSliderGameStatus).total_questions : undefined}
                          completedCount={state?.game_response && typeof state.game_response === 'object' && 'completed_count' in state.game_response ? (state.game_response as KeywordSliderGameStatus).completed_count : undefined}
                          onComplete={handleKeywordSliderComplete}
                          onBatchSubmit={handleSliderBatchSubmit}
                          disabled={isBusy}
                          loading={isBusy}
                        />
                      </div>
                    )}

                    {phase === 'onboarding_image_game' && !showResults && (
                      <div className="bg-zinc-900/60 rounded-3xl border border-zinc-800/50 backdrop-blur-sm mb-3">
                        <ImageSelectionGame
                          images={imageSelection.availableImages.map(
                            (img) => img.thumbnail_url || img.file_url,
                          )}
                          selectedImages={imageSelection.selectedImageUrls}
                          sessionId={imageSelection.sessionId}
                          isLoadingImages={isLoadingImages || isSubmitting}
                          onSelectImage={handleSelectImage}
                          onSearch={handleSearch}
                          onContinue={handleImageGameContinue}
                          disabled={isBusy}
                          searchQuery={searchQuery}
                          onSearchChange={(val) => {
                            setSearchQuery(val)
                            if (val.trim() === "") {
                              handleSearch("")
                            }
                          }}
                          onUploadComplete={handleUploadComplete}
                        />
                      </div>
                    )}


                    {phase === 'onboarding_audience_game' && audienceSession && (
                      <div className="bg-zinc-900/60 rounded-3xl border border-zinc-800/50 backdrop-blur-sm mb-3">
                        <AudienceGame
                          session={audienceSession}
                          isLoading={isSubmitting}
                          onSubmitDemographics={async (demographics, labels, userText) => {
                            if (!audienceSession.session_id) return
                            setIsSubmitting(true)

                            // Add user message with selection
                            const blocks: any[] = []
                            if (labels && labels.length > 0) {
                              blocks.push({
                                kind: 'keywords', // Helper type in ChatUI to show bubble/keywords
                                values: labels
                              })
                            }
                            if (userText && userText.trim()) {
                              blocks.push({ kind: 'text', value: userText })
                            } else if (labels && labels.length > 0) {
                              // If no text but we have labels, maybe just generic text or none is fine.
                              // blocks.push({ kind: 'text', value: "Selected audience demographics" })
                            }

                            // Only add if we have something to show
                            if (blocks.length > 0) {
                              addMessageToUI({
                                id: Date.now().toString(),
                                type: 'user',
                                blocks
                              })
                            }

                            // Show thinking bubble
                            showThinking()

                            try {
                              const res = await submitAudienceDemographics(brandId!, audienceSession.session_id, demographics)
                              if (res.game_response) {
                                setAudienceSession(res.game_response)
                                addMessageToUI({
                                  id: 'aud-demo-done', type: 'system',
                                  blocks: [{ kind: 'text', value: "Thanks! Now let's explore your audience personality." }]
                                })
                              }
                            } catch (e) { console.error(e) }
                            finally {
                              removeThinking()
                              setIsSubmitting(false)
                            }
                          }}
                          onSubmitSliderBatch={async (values, labels, userText) => {
                            if (!audienceSession.session_id) return
                            setIsSubmitting(true)

                            // Show user selection in chat
                            const chatBlocks: ChatBlock[] = []
                            if (labels && labels.length > 0) {
                              chatBlocks.push({ kind: "keywords", values: labels })
                            }
                            if (userText && userText.trim()) {
                              chatBlocks.push({ kind: "text", value: userText.trim() })
                            }

                            if (chatBlocks.length > 0) {
                              addMessageToUI({
                                id: `user-aud-${Date.now()}`,
                                type: "user",
                                blocks: chatBlocks
                              })
                            }

                            // Show thinking bubble
                            showThinking()

                            try {
                              const [res] = await Promise.all([
                                submitAudienceSliderBatch(brandId!, audienceSession.session_id, values),
                                minDelay(MIN_THINKING_MS)
                              ])

                              if (res.game_response) {
                                if (res.game_response.status === 'completed' as any) {
                                  addMessageToUI({
                                    id: 'aud-done', type: 'system',
                                    blocks: [{ kind: 'text', value: "Audience analysis complete! Detailed profile generating..." }]
                                  })
                                  // Redirect or show final results
                                  router.push(`/dashboard/brand?brandId=${brandId}`)
                                } else {
                                  setAudienceSession(res.game_response)

                                  // Render any messages returned by the backend with this response
                                  if (Array.isArray(res.messages) && res.messages.length > 0) {
                                    res.messages.forEach((srvMsg: any, idx: number) => {
                                      const content = srvMsg.content
                                      const blocks: ChatBlock[] = Array.isArray(content)
                                        ? content.map((c: unknown) => ({ kind: "text" as const, value: String(c) }))
                                        : [{ kind: "text" as const, value: String(content) }]

                                      addMessageToUI({
                                        id: `aud-resp-msg-${Date.now()}-${idx}`,
                                        type: (srvMsg.role as "user" | "assistant" | "system") || "assistant",
                                        blocks,
                                      })
                                    })
                                  }

                                  // Optionally show AI reasoning if available (as assistant message)
                                  if (res.game_response.ai_reasoning) {
                                    addMessageToUI({
                                      id: `aud-ai-reason-${Date.now()}`,
                                      type: 'assistant',
                                      blocks: [{ kind: 'text', value: String(res.game_response.ai_reasoning) }]
                                    })
                                  }
                                }
                              }

                            } catch (e) { console.error(e) }
                            finally {
                              removeThinking()
                              setIsSubmitting(false)
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
            </div>
          )}

          {/* Progress indicator */}
          {gameStarted ? (
            isTieBreaker ? (
              <div className="text-center text-xs text-zinc-500">
                Choose the keyword that best represents your brand
              </div>
            ) : (
              <div className="text-center text-xs text-zinc-500">
                {(() => {
                  if (phase === 'onboarding_keyword_game') {
                    return (
                      <>
                        {selectedKeywords.size} selected{selectedKeywords.size < MIN_SELECTION_PER_ROUND ? ` (or describe your brand)` : ''} • {keywordStatus?.progress_percentage || 0}% complete
                      </>
                    )
                  }
                  if (phase === 'onboarding_keyword_slider_game') {
                    const gameResponse = state?.game_response as KeywordSliderGameStatus | undefined
                    const total = gameResponse?.total_questions || 13
                    const answered = gameResponse?.completed_count || 0
                    const pct = Math.round((answered / total) * 100)
                    return (
                      <>
                        {answered}/{total} answered • {pct}% complete
                      </>
                    )
                  }
                  if (phase === 'onboarding_image_game') {
                    const total = 10
                    const selected = imageSelection.selectedImageUrls.length
                    const pct = Math.min(100, Math.round((selected / total) * 100))
                    return (
                      <>
                        {selected}/{total} images selected • {pct}% complete
                      </>
                    )
                  }
                  if (phase === 'onboarding_audience_game') {
                    if (audienceSession?.phase === 'demographics') {
                      return <>Demographics</>
                    }
                    const total = audienceSession?.total_count || 0
                    const answered = audienceSession?.completed_count || 0
                    const pct = total > 0 ? Math.round((answered / total) * 100) : 0
                    return (
                      <>
                        {answered}/{total} traits • {pct}% complete
                      </>
                    )
                  }
                  return (
                    <>
                      {keywordStatus?.progress_percentage || 0}% complete
                    </>
                  )
                })()}
              </div>
            )
          ) : (
            <div className="text-center text-xs text-zinc-500">
              Ready to discover your brand personality
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
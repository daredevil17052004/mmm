import { useState, useCallback, useEffect } from 'react'
import type { GameData, GamePhase, KeywordSliderQuestion, AudienceSliderQuestion } from '@/types/game.types'
import {
  startKeywordSliderGame,
  submitKeywordSliderGame as submitKeywordSliderGameAPI,
  startImageGame,
  selectImages,
  completeImageGame,
  getImageGameSessionStatus, // New import
  startAudienceGame, // New import
  submitAudienceDemographics as submitAudienceDemographicsAPI, // Renamed import
  submitAudienceSliderBatch as submitAudienceSliderBatchAPI, // Renamed import
} from '@/_lib/onboarding-game-api'

// These are fallback questions - the actual questions should be fetched from the API
// The API returns questions with strand_slug as the id
const KEYWORD_SLIDER_QUESTIONS: KeywordSliderQuestion[] = [
  {
    id: 'voice_casual_formal',
    title: 'Communication Style',
    options: [
      { label: 'Very Casual', value: 0.2 },
      { label: 'Casual', value: 0.4 },
      { label: 'Neutral', value: 0.6 },
      { label: 'Formal', value: 0.8 },
      { label: 'Very Formal', value: 1.0 },
    ],
  },
  {
    id: 'voice_funny_serious',
    title: 'Tone',
    options: [
      { label: 'Very Funny', value: 0.2 },
      { label: 'Funny', value: 0.4 },
      { label: 'Neutral', value: 0.6 },
      { label: 'Serious', value: 0.8 },
      { label: 'Very Serious', value: 1.0 },
    ],
  },
  {
    id: 'voice_enthusiastic_matter_of_fact',
    title: 'Expression Style',
    options: [
      { label: 'Very Enthusiastic', value: 0.2 },
      { label: 'Enthusiastic', value: 0.4 },
      { label: 'Neutral', value: 0.6 },
      { label: 'Matter of Fact', value: 0.8 },
      { label: 'Very Matter of Fact', value: 1.0 },
    ],
  },
  {
    id: 'voice_respectful_irreverent',
    title: 'Brand Attitude',
    options: [
      { label: 'Very Respectful', value: 0.2 },
      { label: 'Respectful', value: 0.4 },
      { label: 'Neutral', value: 0.6 },
      { label: 'Irreverent', value: 0.8 },
      { label: 'Very Irreverent', value: 1.0 },
    ],
  },
  {
    id: 'voice_trendy_classic',
    title: 'Style Positioning',
    options: [
      { label: 'Very Trendy', value: 0.2 },
      { label: 'Trendy', value: 0.4 },
      { label: 'Balanced', value: 0.6 },
      { label: 'Classic', value: 0.8 },
      { label: 'Timeless', value: 1.0 },
    ],
  },
  {
    id: 'voice_friendly_professional',
    title: 'Brand Demeanor',
    options: [
      { label: 'Very Friendly', value: 0.2 },
      { label: 'Friendly', value: 0.4 },
      { label: 'Balanced', value: 0.6 },
      { label: 'Professional', value: 0.8 },
      { label: 'Very Professional', value: 1.0 },
    ],
  },
  {
    id: 'voice_simple_complex',
    title: 'Messaging Complexity',
    options: [
      { label: 'Very Simple', value: 0.2 },
      { label: 'Simple', value: 0.4 },
      { label: 'Moderate', value: 0.6 },
      { label: 'Complex', value: 0.8 },
      { label: 'Very Complex', value: 1.0 },
    ],
  },
  {
    id: 'personality_introverted_extroverted',
    title: 'Brand Energy',
    options: [
      { label: 'Very Introverted', value: 0.2 },
      { label: 'Introverted', value: 0.4 },
      { label: 'Balanced', value: 0.6 },
      { label: 'Extroverted', value: 0.8 },
      { label: 'Very Extroverted', value: 1.0 },
    ],
  },
  {
    id: 'personality_analytical_creative',
    title: 'Thinking Style',
    options: [
      { label: 'Very Analytical', value: 0.2 },
      { label: 'Analytical', value: 0.4 },
      { label: 'Balanced', value: 0.6 },
      { label: 'Creative', value: 0.8 },
      { label: 'Very Creative', value: 1.0 },
    ],
  },
  {
    id: 'personality_conventional_unconventional',
    title: 'Brand Approach',
    options: [
      { label: 'Very Conventional', value: 0.2 },
      { label: 'Conventional', value: 0.4 },
      { label: 'Moderate', value: 0.6 },
      { label: 'Unconventional', value: 0.8 },
      { label: 'Very Unconventional', value: 1.0 },
    ],
  },
  {
    id: 'personality_masculine_feminine',
    title: 'Brand Character',
    options: [
      { label: 'Very Masculine', value: 0.2 },
      { label: 'Masculine', value: 0.4 },
      { label: 'Neutral', value: 0.6 },
      { label: 'Feminine', value: 0.8 },
      { label: 'Very Feminine', value: 1.0 },
    ],
  },
  {
    id: 'personality_youthful_mature',
    title: 'Brand Age',
    options: [
      { label: 'Very Youthful', value: 0.2 },
      { label: 'Youthful', value: 0.4 },
      { label: 'Ageless', value: 0.6 },
      { label: 'Mature', value: 0.8 },
      { label: 'Very Mature', value: 1.0 },
    ],
  },
  {
    id: 'personality_affordable_premium',
    title: 'Value Positioning',
    options: [
      { label: 'Very Affordable', value: 0.2 },
      { label: 'Affordable', value: 0.4 },
      { label: 'Mid-Range', value: 0.6 },
      { label: 'Premium', value: 0.8 },
      { label: 'Luxury', value: 1.0 },
    ],
  },
]

const AUDIENCE_SLIDER_QUESTIONS: AudienceSliderQuestion[] = [
  {
    id: 'age-group',
    title: 'Age Group',
    options: [
      { label: 'Children', value: 0.2 },
      { label: 'Teenagers', value: 0.4 },
      { label: '20s', value: 0.6 },
      { label: '30s', value: 0.8 },
      { label: '40s', value: 1.0 },
    ],
  },
  {
    id: 'gender',
    title: 'Gender',
    options: [
      { label: 'Male', value: 0.2 },
      { label: 'Female', value: 1.0 },
    ],
  },
]

export const useGameFlow = (brandId: string) => {
  const [gameData, setGameData] = useState<GameData>({
    keywordSelection: {
      selectedKeywords: [],
      sessionId: undefined,
      progress: 0,
    },
    keywordSlider: {},
    keywordSliderSession: undefined,
    audienceSlider: {},
    audienceGame: {
      demographics: {},
      sliderValues: {},
      phase: 'demographics',
      progress: 0,
      currentBatch: [],
      sessionId: undefined,
      aiReasoning: undefined, // Added aiReasoning
    },
    imageSelection: {
      sessionId: undefined,
      selectedImageIds: [],
      selectedImageUrls: [],
      availableImages: [],
      context: {
        archetypes: [],
        keywords: [],
        voice_params: {}
      },
      status: '',
      phase: 1,
      selected_count: 0,
      target_count: 9,
      can_upload: false,
      can_search: false,
      can_generate: false,
      resumed: false,
    },
    currentPhase: null,
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingImages, setIsLoadingImages] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initialize sliders with defaults
  useEffect(() => {
    const defaultKeyword: Record<string, number> = {}
    KEYWORD_SLIDER_QUESTIONS.forEach((q) => (defaultKeyword[q.id] = 0.5))

    const defaultAudience: Record<string, number> = {}
    AUDIENCE_SLIDER_QUESTIONS.forEach((q) => (defaultAudience[q.id] = 0.5))

    setGameData((prev) => ({
      ...prev,
      keywordSlider: defaultKeyword,
      audienceSlider: defaultAudience,
    }))
  }, [])

  const updateKeywordSelection = useCallback((data: Partial<GameData['keywordSelection']>) => {
    setGameData((prev) => ({
      ...prev,
      keywordSelection: { ...prev.keywordSelection, ...data },
    }))
  }, [])

  const updateKeywordSlider = useCallback((questionId: string, value: number) => {
    setGameData((prev) => ({
      ...prev,
      keywordSlider: { ...prev.keywordSlider, [questionId]: value },
    }))
  }, [])

  const updateAudienceSlider = useCallback((questionId: string, value: number) => {
    setGameData((prev) => ({
      ...prev,
      audienceSlider: { ...prev.audienceSlider, [questionId]: value },
    }))
  }, [])

  const updateImageSelection = useCallback((data: Partial<GameData['imageSelection']>) => {
    setGameData((prev) => ({
      ...prev,
      imageSelection: { ...prev.imageSelection, ...data },
    }))
  }, [])

  /**
   * Initialize the image game session with the backend
   * Should be called when entering the image game phase
   */
  const initializeImageGame = useCallback(async () => {
    if (!brandId) return

    setIsLoading(true)
    setIsLoadingImages(true)
    setError(null)

    try {
      const response = await startImageGame(brandId)

      // Update game state with image game data
      console.log("Image game response:", response)
      setGameData((prev) => ({
        ...prev,
        imageSelection: {
          ...prev.imageSelection,
          sessionId: response.session_id,
          selectedImageIds: [],
          selectedImageUrls: [],
          availableImages: response.initial_images,
          context: response.context,
          status: response.status,
          phase: response.phase,
          selected_count: response.selected_count,
          target_count: response.target_count,
          can_upload: response.can_upload,
          can_search: response.can_search,
          can_generate: response.can_generate,
          resumed: response.resumed,
        },
      }))
    } catch (err) {
      console.error("Failed to initialize image game:", err)
      setError(err instanceof Error ? err.message : "Failed to load images")
    } finally {
      setIsLoading(false)
      setIsLoadingImages(false)
    }
  }, [brandId])

  /**
   * Submit image selections to the backend
   */
  const submitImageSelection = useCallback(async (imageIds: string[], interactionTimeMs?: number) => {
    const sessionId = gameData.imageSelection.sessionId
    if (!sessionId || !brandId) {
      throw new Error('No active image game session or brand ID')
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await selectImages(brandId, sessionId, imageIds, interactionTimeMs)

      // Update local state with response
      setGameData((prev) => ({
        ...prev,
        imageSelection: {
          ...prev.imageSelection,
          selectedImageIds: imageIds,
          selected_count: response.selected_count,
          phase: response.phase,
        },
      }))

      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit image selection')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [gameData.imageSelection.sessionId, brandId])

  /**
   * Complete the image game and get results
   */
  const completeImageGameSession = useCallback(async () => {
    const sessionId = gameData.imageSelection.sessionId
    if (!sessionId || !brandId) {
      throw new Error('No active image game session or brand ID')
    }

    setIsLoading(true)
    setError(null)

    try {
      const response = await completeImageGame(brandId, sessionId)

      // Update phase to completed
      setGameData((prev) => ({
        ...prev,
        currentPhase: 'onboarding_completed'
      }))

      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete image game')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [gameData.imageSelection.sessionId, brandId])

  const setCurrentPhase = useCallback((phase: GamePhase) => {
    setGameData((prev) => ({ ...prev, currentPhase: phase }))
  }, [])

  const setKeywordSliderSession = useCallback((session: GameData['keywordSliderSession']) => {
    setGameData((prev) => ({
      ...prev,
      keywordSliderSession: session,
      keywordSlider: session?.current_values || prev.keywordSlider
    }))
  }, [])

  /**
   * Initialize the keyword slider game session with the backend
   * Should be called when entering the slider game phase
   */
  const initializeSliderGame = useCallback(async () => {
    if (!brandId) return

    setIsLoading(true)
    setError(null)

    try {
      const response = await startKeywordSliderGame(brandId)
      if (response.success && response.game_response) {
        setKeywordSliderSession({
          session_id: response.game_response.session_id,
          brand_id: response.game_response.brand_id,
          status: response.game_response.status,
          questions: response.game_response.questions,
          current_values: response.game_response.current_values || {}
        })
        // Update local slider values with values from server (or defaults)
        setGameData((prev) => ({
          ...prev,
          keywordSlider: response.game_response?.current_values || prev.keywordSlider
        }))
      }
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start slider game')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [brandId, setKeywordSliderSession])

  /**
   * Submit the keyword slider game to the backend
   * Converts UI values (0-1) to API values (0.2-1.0) before sending
   */
  const submitKeywordSliderGame = useCallback(async () => {
    const sessionId = gameData.keywordSliderSession?.session_id || ''
    // if (!sessionId) {
    //   throw new Error('No active slider game session')
    // }

    setIsLoading(true)
    setError(null)

    try {
      // Use slider values directly (already in API format: 0.2, 0.4, 0.6, 0.8, 1.0)
      const response = await submitKeywordSliderGameAPI(sessionId, gameData.keywordSlider)

      // Backend controls phase transition via response.game_response.next_phase
      if (response.success && response.next_phase) {
        setCurrentPhase(response.next_phase as GamePhase)
      }

      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit slider game')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [gameData.keywordSliderSession?.session_id, gameData.keywordSlider, setCurrentPhase])

  const submitAllGames = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      // placeholder submit which would include brandId and payload
      await new Promise((res) => setTimeout(res, 500))
      setCurrentPhase('onboarding_completed')
      return { success: true, brandId }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [brandId, setCurrentPhase])

  return {
    gameData,
    isLoading,
    isLoadingImages,
    error,
    updateKeywordSelection,
    updateKeywordSlider,
    updateAudienceSlider,
    updateImageSelection,
    setCurrentPhase,
    setKeywordSliderSession,
    initializeSliderGame,
    initializeImageGame,
    submitKeywordSliderGame,
    submitImageSelection,
    completeImageGameSession,
    submitAllGames,
    keywordSliderQuestions: KEYWORD_SLIDER_QUESTIONS,
    audienceSliderQuestions: AUDIENCE_SLIDER_QUESTIONS,
  }
}

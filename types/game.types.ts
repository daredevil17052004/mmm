export type GamePhase =
  | 'onboarding_keyword_game'
  | 'onboarding_keyword_slider_game'
  | 'onboarding_image_game'
  | 'onboarding_audience_game'
  | 'onboarding_completed'

export interface SliderOption {
  label: string
  value: number
}

export interface KeywordSliderQuestion {
  id: string
  title: string
  description?: string
  strand_slug?: string
  category?: 'brand_voice' | 'brand_personality_spectrum'
  display_order?: number
  options: SliderOption[]
  current?: {
    value: number
    auto: boolean
  }
}

// Alias for backwards compatibility with legacy code
export type AudienceSliderQuestion = KeywordSliderQuestion

// Audience Game Types
export interface AudienceDemographicOption {
  label: string
  value: string | number
}

export interface AudienceQuestion {
  id: string
  slug: string
  question_type: 'demographic' | 'slider'
  title: string
  question_text?: string
  description?: string
  options: SliderOption[] | AudienceDemographicOption[]
  current_value?: any
  display_order?: number
}

export interface AudienceGameSession {
  phase: 'demographics' | 'sliders'
  session_id: string
  questions: AudienceQuestion[]
  completed_count?: number
  total_count?: number
  ai_reasoning?: string
  status?: 'active' | 'completed'
}

export interface KeywordSliderSession {
  session_id: string
  brand_id: string
  status: 'active' | 'completed'
  questions: KeywordSliderQuestion[]
  current_values: Record<string, number>
}

export interface GameData {
  keywordSelection: {
    selectedKeywords: string[]
    sessionId?: string
    progress: number
  }
  keywordSlider: Record<string, number>
  keywordSliderSession?: KeywordSliderSession

  // Audience Game Data
  audienceGame: {
    sessionId?: string
    demographics: Record<string, any>
    sliderValues: Record<string, number>
    currentBatch?: AudienceQuestion[]
    phase: 'demographics' | 'sliders'
    progress: number
    aiReasoning?: string
  }

  // Audience slider values (for backwards compatibility)
  audienceSlider?: Record<string, number>

  imageSelection: {
    sessionId?: string
    selectedImageIds: string[]
    selectedImageUrls: string[]
    availableImages: Array<{
      id: string
      file_url: string
      thumbnail_url: string
      dominant_colors: Array<{
        hex: string
        percentage: number
        name: string
      }>
      style_keywords: string[]
      category: string
    }>
    context: {
      archetypes: string[]
      keywords: string[]
      voice_params: Record<string, number>
    }
    status: string
    phase: number
    selected_count: number
    target_count: number
    can_upload: boolean
    can_search: boolean
    can_generate: boolean
    resumed: boolean
  }
  currentPhase: GamePhase | null
}

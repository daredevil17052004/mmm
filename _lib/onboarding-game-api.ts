import { fetchAuthSession } from "./amplify"

/* =====================================================
   Onboarding phases
===================================================== */

export type OnboardingPhase =
  | "onboarding_golden_circle"
  | "onboarding_keyword_game"
  | "onboarding_keyword_slider_game"
  | "onboarding_image_game"
  | "onboarding_audience_game"
  | "onboarding_completed"

/* =====================================================
   Keyword game types (PHASE: onboarding_keyword_game)
===================================================== */

export interface KeywordBubble {
  id: string
  word: string
  pool_source?: string
}

export interface KeywordGameStatus {
  session_id: string
  status: "active" | "tie_breaker" | "completed"
  progress_percentage: number
  total_selected: number
  current_iteration: number
  bubbles: KeywordBubble[]
  selected_keywords: { id: string; word: string }[]
  min_keywords_required: number
  tie_breaker_pair?: {
    column: string
    keyword_1: { id: string; word: string; score: number }
    keyword_2: { id: string; word: string; score: number }
  }
  ai_suggested?: string[]
  ai_reasoning?: string
}

/* =====================================================
   Keyword Slider game types (PHASE: onboarding_keyword_slider_game)
===================================================== */

export interface SliderOption {
  label: string
  value: number
}

export interface SliderQuestion {
  id: string
  strand_slug: string
  title: string
  description?: string
  options: SliderOption[]
  display_order: number
  category: "brand_voice" | "brand_personality_spectrum"
  current?: {
    value: number
    auto: boolean
  }
  ai_suggested_value?: number
}

export interface KeywordSliderGameStatus {
  session_id: string
  brand_id: string
  status: "active" | "completed"
  questions: SliderQuestion[]
  current_values?: Record<string, number>
  resuming?: boolean
  total_questions?: number
  completed_count?: number
}

export interface BrandVoiceSummary {
  [key: string]: {
    label: string
    score: number
  }
}

export interface KeywordSliderGameResult {
  status: "completed"
  slider_scores: Record<string, number>
  brand_voice_summary: BrandVoiceSummary
  brand_personality_summary: BrandVoiceSummary
  next_phase?: OnboardingPhase
}

export interface KeywordSliderGameResultsResponse {
  brand_id: string
  slider_scores: Record<string, number>
  brand_voice_summary: BrandVoiceSummary
  brand_personality_summary: BrandVoiceSummary
}

/* =====================================================
   Golden Circle types (PHASE: onboarding_golden_circle)
===================================================== */

export interface GoldenCircleStatus {
  status: "pending" | "needs_input" | "awaiting_confirmation" | "needs_purpose" | "confirmed" | "error"
  what: string | null
  why: string | null
  how: string | null
  purpose_statement?: string | null
  message: string
  confidence: number
}

/* =====================================================
   Unified onboarding API contracts
===================================================== */

export type OnboardingGameAction =
  | "start_golden_circle"
  | "golden_circle_chat"
  | "confirm_golden_circle"
  | "submit_purpose_statement"
  | "start"
  | "select_keywords"
  | "tiebreak"
  | "submit_keyword_sliders"
  | "submit_slider_batch"
  | "get_slider_questions"
  | "save_slider_progress"
  | "get_slider_results"
  | "get_status"
  | "start_audience_game"
  | "submit_audience_demographics"
  | "submit_audience_slider_batch"
  | "start_image_game"
  | "select_images"
  | "reject_images"
  | "search_images"
  | "generate_images"
  | "upload_image"
  | "get_more_images"
  | "get_suggestions"
  | "complete_image_game"
  | "get_image_status"
  | "get_image_results"

export interface OnboardingGameRequestPayload {
  brand_id: string
  action: OnboardingGameAction
  data?: Record<string, unknown>
  session_id?: string
  user_message?: string | string[]
}

export interface OnboardingServerMessage {
  role: "user" | "system" | "assistant"
  content: string | string[]
}

export interface OnboardingGameResponse<TGame = unknown> {
  success: boolean
  current_phase?: OnboardingPhase
  next_phase?: OnboardingPhase
  game_response?: TGame
  ai_guidance?: string
  session_id?: string
  is_complete: boolean
  error?: string
  messages?: OnboardingServerMessage[]
}

/* =====================================================
   Core API caller
===================================================== */

const API_BASE = process.env.NEXT_PUBLIC_API_URL

async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await fetchAuthSession()
  const accessToken = session.tokens?.accessToken?.toString()

  if (!accessToken) {
    throw new Error("Not authenticated")
  }

  return {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  }
}

// In onboarding-game-api.ts
export async function callOnboardingGame<TGame = unknown>(
  brandId: string,
  action: OnboardingGameAction,
  options?: {
    data?: Record<string, unknown>;
    session_id?: string;
    user_message?: string | string[]
  }
): Promise<OnboardingGameResponse<TGame>> {
  const headers = await getAuthHeaders()

  const body: OnboardingGameRequestPayload = {
    brand_id: brandId,
    action,
    ...(options?.data && { data: options.data }),
    ...(options?.session_id && { session_id: options.session_id }),
    ...(options?.user_message !== undefined && { user_message: options.user_message })
  }

  const res = await fetch(`${API_BASE}/onboarding-game/`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(error || "Failed to call onboarding game")
  }
  const data = await res.json()
  console.log(data)

  return data
}

/* =====================================================
   Golden Circle wrappers
===================================================== */

export async function startGoldenCircle(
  brandId: string
): Promise<OnboardingGameResponse<GoldenCircleStatus>> {
  return callOnboardingGame<GoldenCircleStatus>(brandId, "start_golden_circle")
}

export async function goldenCircleChat(
  brandId: string,
  userMessage: string,
  existingValues?: { what?: string | null; why?: string | null; how?: string | null }
): Promise<OnboardingGameResponse<GoldenCircleStatus>> {
  return callOnboardingGame<GoldenCircleStatus>(brandId, "golden_circle_chat", {
    data: {
      user_message: userMessage,
      existing_values: existingValues || {}
    }
  })
}

export async function confirmGoldenCircle(
  brandId: string,
  values: { what: string; why: string; how: string }
): Promise<OnboardingGameResponse<GoldenCircleStatus>> {
  return callOnboardingGame<GoldenCircleStatus>(brandId, "confirm_golden_circle", {
    data: values
  })
}

export async function submitPurposeStatement(
  brandId: string,
  purpose: string
): Promise<OnboardingGameResponse<GoldenCircleStatus>> {
  return callOnboardingGame<GoldenCircleStatus>(brandId, "submit_purpose_statement", {
    data: { purpose_statement: purpose }
  })
}

/* =====================================================
   Keyword Game wrappers
===================================================== */

export async function startKeywordGame(
  brandId: string
): Promise<OnboardingGameResponse<KeywordGameStatus>> {
  return callOnboardingGame<KeywordGameStatus>(brandId, "start")
}

export async function selectKeywords(
  brandId: string,
  keywordIds: string[],
  userText?: string,
  sessionId?: string
): Promise<OnboardingGameResponse<KeywordGameStatus>> {
  const data: Record<string, unknown> = { keyword_ids: keywordIds }

  if (userText?.trim()) data.user_text = userText.trim()
  if (sessionId) data.session_id = sessionId

  return callOnboardingGame<KeywordGameStatus>(brandId, "select_keywords", { data })
}

export async function resolveKeywordTieBreaker(
  brandId: string,
  winnerId: string,
  loserId: string,
  columnSlug?: string,
  sessionId?: string
): Promise<OnboardingGameResponse<KeywordGameStatus>> {
  const data: Record<string, unknown> = {
    winner_id: winnerId,
    loser_id: loserId,
    ...(columnSlug && { column_slug: columnSlug }),
    ...(sessionId && { session_id: sessionId }),
  }

  return callOnboardingGame<KeywordGameStatus>(brandId, "tiebreak", { data })
}

export async function getKeywordGameStatus(
  brandId: string
): Promise<OnboardingGameResponse<KeywordGameStatus>> {
  return callOnboardingGame<KeywordGameStatus>(brandId, "get_status")
}

/* =====================================================
   Keyword Slider Game wrappers
===================================================== */

export async function startKeywordSliderGame(
  brandId: string
): Promise<OnboardingGameResponse<KeywordSliderGameStatus>> {
  return callOnboardingGame<KeywordSliderGameStatus>(brandId, "start")
}

export async function submitKeywordSliderGame(
  sessionId: string,
  sliderValues: Record<string, number>
): Promise<OnboardingGameResponse<KeywordSliderGameResult>> {
  return callOnboardingGame<KeywordSliderGameResult>("", "submit_keyword_sliders", {
    data: { session_id: sessionId, slider_values: sliderValues },
  })
}

export async function saveKeywordSliderProgress(
  sessionId: string,
  sliderValues: Record<string, number>
): Promise<OnboardingGameResponse<{ session_id: string; saved_values: Record<string, number> }>> {
  return callOnboardingGame("", "save_slider_progress", {
    data: { session_id: sessionId, slider_values: sliderValues },
  })
}

export async function getKeywordSliderQuestions() {
  return callOnboardingGame("", "get_slider_questions")
}

export async function getKeywordSliderResults(
  brandId: string
): Promise<OnboardingGameResponse<KeywordSliderGameResultsResponse>> {
  return callOnboardingGame<KeywordSliderGameResultsResponse>(brandId, "get_slider_results")
}

/* =====================================================
   Image game
===================================================== */

export {
  startImageGame,
  selectImages,
  rejectImages,
  searchImages,
  generateImages,
  getMoreImages,
  getSuggestions,
  getImageGameSessionStatus,
  getImageGameResults,
  completeImageGame,
  uploadImage,
  type ImageGameImage,
  type ImageGameStartResponse,
  type ImageGameSelectResponse,
  type ImageGameCompleteResponse,
  type ImageGameUploadResponse,
} from "./image-game-api"

/* =====================================================
   Audience Slider Game wrappers
   ===================================================== */
import type { AudienceGameSession } from "../types/game.types"

// We can reuse KeywordSliderGameResult if structure is similar, 
// or define generic one. 
// For now we assume the backend returns AudienceGameSession or 'status: completed'

export async function startAudienceGame(
  brandId: string
): Promise<OnboardingGameResponse<AudienceGameSession>> {
  return callOnboardingGame<AudienceGameSession>(brandId, "start_audience_game")
}

export async function submitAudienceDemographics(
  brandId: string,
  sessionId: string,
  demographics: Record<string, string | number>
): Promise<OnboardingGameResponse<AudienceGameSession>> {
  return callOnboardingGame<AudienceGameSession>(brandId, "submit_audience_demographics", {
    data: {
      session_id: sessionId,
      demographics
    }
  })
}

export async function submitAudienceSliderBatch(
  brandId: string,
  sessionId: string,
  sliderValues: Record<string, number>
): Promise<OnboardingGameResponse<AudienceGameSession>> {
  return callOnboardingGame<AudienceGameSession>(brandId, "submit_audience_slider_batch", {
    data: {
      session_id: sessionId,
      slider_values: sliderValues
    }
  })
}

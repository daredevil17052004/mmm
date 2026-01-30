/**
 * Image Game API Client - Unified Endpoint Version
 * 
 * All image game operations now go through the unified 
 * /api/onboarding-game/ endpoint using action-based routing.
 * 
 * This provides:
 * - Single endpoint for all game operations
 * - Consistent state management via LangGraph
 * - Automatic phase transitions
 */

import { fetchAuthSession } from "./amplify"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

// Base URL for static files served by the Python server (without /api)
const STATIC_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/api$/, '')

/**
 * Normalize image URLs to point to the correct server.
 * Images are stored on the Python server, so URLs like "/static/images/..."
 * need to be prefixed with the server base URL.
 */
function normalizeImageUrl(url: string | undefined | null): string {
  if (!url) return ''
  // If already absolute URL, return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  // Prefix relative URLs with the server base URL
  return `${STATIC_BASE_URL}${url}`
}

/**
 * Normalize all URLs in an ImageGameImage object
 */
function normalizeImageUrls(image: ImageGameImage): ImageGameImage {
  return {
    ...image,
    file_url: normalizeImageUrl(image.file_url),
    thumbnail_url: normalizeImageUrl(image.thumbnail_url),
  }
}

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface ImageGameImage {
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
}

export interface ImageGameStartResponse {
  session_id: string
  brand_id: string
  status: string
  phase: number
  context: {
    archetypes: string[]
    keywords: string[]
    voice_params: Record<string, number>
  }
  initial_images: ImageGameImage[]
  selected_count: number
  target_count: number
  can_upload: boolean
  can_search: boolean
  can_generate: boolean
  resumed: boolean
}

export interface ImageGameSelectResponse {
  success: boolean
  selected_count: number
  remaining_to_select: number
  can_complete: boolean
  is_completed: boolean
  suggested_images: ImageGameImage[]
  phase: number
  session_id?: string
  error?: string
}

export interface ImageGameCompleteResponse {
  success: boolean
  session_id: string
  brand_id: string
  results?: {
    color_palette: Array<{ hex: string; role: string; percentage: number }>
    visual_style: Record<string, number>
    moodboard: Record<string, unknown>
    coherence_score: number
  }
}

export interface ImageGameUploadResponse {
  success: boolean
  message?: string
  image?: {
    id: string
    file_url: string
    thumbnail_url: string
  }
  selected_count?: number
}

export interface OnboardingGameResponse<T = unknown> {
  success: boolean
  current_phase?: string
  game_response?: T
  is_complete?: boolean
  session_id?: string
  messages?: Array<{ role: string; content: string }>
  error?: string
}

// ============================================================================
// UNIFIED API CALL HELPER
// ============================================================================

async function callOnboardingGame<T>(
  brandId: string,
  action: string,
  data?: Record<string, unknown>
): Promise<OnboardingGameResponse<T>> {
  try {
    const session = await fetchAuthSession()
    const token = session.tokens?.accessToken?.toString()

    const response = await fetch(`${API_BASE_URL}/onboarding-game/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({
        brand_id: brandId,
        action,
        data,
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`API error (${response.status}): ${errorText}`)
    }

    return response.json()
  } catch (error) {
    console.error(`Image game action '${action}' failed:`, error)
    throw error
  }
}

// ============================================================================
// IMAGE GAME API FUNCTIONS
// ============================================================================

/**
 * Start or resume an image game session
 */
export async function startImageGame(brandId: string): Promise<ImageGameStartResponse> {
  const response = await callOnboardingGame<ImageGameStartResponse>(
    brandId,
    'start_image_game'
  )

  if (!response.success || !response.game_response) {
    throw new Error('Failed to start image game')
  }

  // Normalize image URLs and return the game_response
  const gameResponse = response.game_response
  console.log("startImageGame response: ", response)
  return {
    ...gameResponse,
    initial_images: gameResponse.initial_images?.map(normalizeImageUrls) || [],
  }
}

/**
 * Submit image selections
 */
export async function selectImages(
  brandId: string,
  sessionId: string,
  imageIds: string[],
  interactionTimeMs?: number,
  currentImageIds?: string[],
): Promise<ImageGameSelectResponse> {
  const response = await callOnboardingGame<ImageGameSelectResponse>(
    brandId,
    'select_images',
    {
      session_id: sessionId,
      image_ids: imageIds,
      interaction_time_ms: interactionTimeMs,
      current_image_ids: currentImageIds,
    }
  )

  if (!response.success || !response.game_response) {
    throw new Error('Failed to select images')
  }

  // Normalize suggested image URLs
  const result = response.game_response
  return {
    ...result,
    suggested_images: result.suggested_images?.map(normalizeImageUrls) || [],
  }
}

/**
 * Reject images (they won't appear in suggestions)
 */
export async function rejectImages(
  brandId: string,
  sessionId: string,
  imageIds: string[]
): Promise<{ success: boolean }> {
  const response = await callOnboardingGame<{ success: boolean }>(
    brandId,
    'reject_images',
    {
      session_id: sessionId,
      image_ids: imageIds,
    }
  )

  return response.game_response || { success: false }
}

/**
 * Search for images by text query
 */
export async function searchImages(
  brandId: string,
  sessionId: string,
  query: string,
  limit: number = 10
): Promise<{ success: boolean; images: ImageGameImage[]; query: string; total_results: number }> {
  const response = await callOnboardingGame<{
    success: boolean
    images: ImageGameImage[]
    query: string
    total_results: number
  }>(brandId, 'search_images', {
    session_id: sessionId,
    query,
    limit,
  })

  const result = response.game_response || { success: false, images: [], query, total_results: 0 }
  return {
    ...result,
    images: result.images?.map(normalizeImageUrls) || [],
  }
}

/**
 * Generate AI images based on brand context
 */
export async function generateImages(
  brandId: string,
  sessionId: string,
  count: number = 4,
  additionalPrompt?: string
): Promise<{ success: boolean; images: ImageGameImage[]; count: number }> {
  const response = await callOnboardingGame<{
    success: boolean
    images: ImageGameImage[]
    count: number
  }>(brandId, 'generate_images', {
    session_id: sessionId,
    count,
    additional_prompt: additionalPrompt,
  })

  const result = response.game_response || { success: false, images: [], count: 0 }
  return {
    ...result,
    images: result.images?.map(normalizeImageUrls) || [],
  }
}

/**
 * Get more images (pagination)
 */
export async function getMoreImages(
  brandId: string,
  sessionId: string,
  page: number = 1,
  limit: number = 10
): Promise<{ success: boolean; images: ImageGameImage[]; page: number; has_more: boolean }> {
  const response = await callOnboardingGame<{
    success: boolean
    images: ImageGameImage[]
    page: number
    has_more: boolean
  }>(brandId, 'get_more_images', {
    session_id: sessionId,
    page,
    limit,
  })

  const result = response.game_response || { success: false, images: [], page, has_more: false }
  return {
    ...result,
    images: result.images?.map(normalizeImageUrls) || [],
  }
}

/**
 * Get image suggestions based on current selections
 */
export async function getSuggestions(
  brandId: string,
  sessionId: string,
  limit: number = 4
): Promise<{ success: boolean; images: ImageGameImage[]; message?: string }> {
  const response = await callOnboardingGame<{
    success: boolean
    images: ImageGameImage[]
    message?: string
  }>(brandId, 'get_suggestions', {
    session_id: sessionId,
    limit,
  })

  const result = response.game_response || { success: false, images: [] }
  return {
    ...result,
    images: result.images?.map(normalizeImageUrls) || [],
  }
}

/**
 * Get current session status
 */
export async function getImageGameSessionStatus(
  brandId: string,
  sessionId: string
): Promise<{
  session_id: string
  status: string
  selected_count: number
  can_complete: boolean
}> {
  const response = await callOnboardingGame<{
    session_id: string
    status: string
    selected_count: number
    can_complete: boolean
  }>(brandId, 'get_image_status', {
    session_id: sessionId,
  })

  return response.game_response || { session_id: sessionId, status: 'unknown', selected_count: 0, can_complete: false }
}

/**
 * Get completed game results
 */
export async function getImageGameResults(
  brandId: string
): Promise<ImageGameCompleteResponse> {
  const response = await callOnboardingGame<ImageGameCompleteResponse>(
    brandId,
    'get_image_results'
  )

  return response.game_response || { success: false, session_id: '', brand_id: brandId }
}

/**
 * Complete the image game
 */
export async function completeImageGame(
  brandId: string,
  sessionId: string
): Promise<ImageGameCompleteResponse> {
  const response = await callOnboardingGame<ImageGameCompleteResponse>(
    brandId,
    'complete_image_game',
    { session_id: sessionId }
  )

  if (!response.success || !response.game_response) {
    throw new Error('Failed to complete image game')
  }

  return response.game_response
}

/**
 * Upload an image to the image game session.
 * This uses a separate endpoint because file uploads require multipart/form-data.
 */
export async function uploadImage(
  sessionId: string,
  userId: string,
  file: File
): Promise<ImageGameUploadResponse> {
  const session = await fetchAuthSession()
  const token = session?.tokens?.idToken?.toString()

  const formData = new FormData()
  formData.append('file', file)
  formData.append('session_id', sessionId)
  formData.append('user_id', userId)

  const response = await fetch(`${API_BASE_URL}/onboarding-game/upload`, {
    method: 'POST',
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: formData,
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Failed to upload image: ${error}`)
  }

  const result: ImageGameUploadResponse = await response.json()

  // Normalize image URLs in the response
  if (result.image) {
    result.image.file_url = normalizeImageUrl(result.image.file_url)
    result.image.thumbnail_url = normalizeImageUrl(result.image.thumbnail_url)
  }

  return result
}

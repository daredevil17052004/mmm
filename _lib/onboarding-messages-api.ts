/**
 * Onboarding Chat Messages API - for storing chat messages during onboarding flow.
 */

export interface ChatMessage {
  id: string
  brand_id: string
  role: 'user' | 'system' | 'assistant'
  content: string
  created_at: string
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

// Get all chat messages for a brand
export async function getChatMessages(
  brandId: string, 
  limit?: number
): Promise<ChatMessage[]> {
  try {
    const url = new URL(`${API_BASE}/onboarding-messages/brand/${brandId}`)
    if (limit) {
      url.searchParams.set('limit', limit.toString())
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to get messages: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error getting chat messages:', error)
    throw error
  }
}
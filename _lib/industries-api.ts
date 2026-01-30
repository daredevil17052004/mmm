/**
 * Industries API - Client-side API functions for industry management
 * 
 * Provides functions to interact with the industries endpoints:
 * - Get all industries with optional search filtering
 * - Get trending industries
 */

import { fetchAuthSession } from 'aws-amplify/auth'

// Industry interface
export interface Industry {
  id: string
  name: string
  trending: boolean
  created_at: string
}

// API base URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

/**
 * Get all industries with optional search filtering
 * @param search - Optional search term to filter industries
 * @returns Promise<Industry[]> - List of industries
 */
export async function getIndustries(search?: string): Promise<Industry[]> {
  try {
    const session = await fetchAuthSession()
    const token = session.tokens?.accessToken?.toString()

    if (!token) {
      throw new Error('No authentication token found')
    }

    let url = `${API_BASE_URL}/industries/`
    if (search) {
      url += `?search=${encodeURIComponent(search)}`
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch industries: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching industries:', error)
    throw error
  }
}
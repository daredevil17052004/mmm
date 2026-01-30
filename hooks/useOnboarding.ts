import { useState, useCallback } from 'react'
import type { OnboardingGameAction, OnboardingGameResponse } from '@/_lib/onboarding-game-api'
import { callOnboardingGame } from '@/_lib/onboarding-game-api'

export function useOnboarding(brandId: string | null | undefined) {
  const [state, setState] = useState<OnboardingGameResponse<unknown> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const act = useCallback(
    async (action: OnboardingGameAction, data?: Record<string, unknown>, userMessage?: string | string[]) => {
      if (!brandId) {
        throw new Error('brandId is required for useOnboarding')
      }

      setLoading(true)
      setError(null)
      try {
        const res = await callOnboardingGame<any>(brandId, action, {
          ...(data ? { data } : {}),
          ...(userMessage ? { user_message: userMessage } : {})
        })

        setState(res)
        return res
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to call onboarding API'
        setError(message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [brandId],
  )

  const phase = state?.current_phase
  const payload = state?.game_response ?? null

  return {
    state,
    loading,
    error,
    act,
    phase,
    payload,
  }
}

// Mock API for client-side-only onboarding flow
type OnboardingStatus =
  | null
  | "onboarding_brand_details"
  | "onboarding_keyword_game"
  | "onboarding_slider_game"
  | "onboarding_image_game"
  | "completed"

interface UserProfile {
  user: {
    onboarding_status: OnboardingStatus
  }
}

interface BrandDetails {
  brandName: string
  industry: string
  description: string
}

interface PhaseResult {
  phase: string
  data: unknown
}

// In-memory state
let currentOnboardingStatus: OnboardingStatus = "onboarding_brand_details"
let brandDetails: BrandDetails | null = null
let phaseResults: PhaseResult[] = []

export const mockApi = {
  getProfile: (): Promise<UserProfile> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          user: {
            onboarding_status: currentOnboardingStatus,
          },
        })
      }, 300)
    })
  },

  submitBrandDetails: (details: BrandDetails): Promise<{ success: boolean; nextStatus: OnboardingStatus }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        brandDetails = details
        currentOnboardingStatus = "onboarding_keyword_game"
        resolve({
          success: true,
          nextStatus: currentOnboardingStatus,
        })
      }, 500)
    })
  },

  submitPhaseResult: (result: PhaseResult): Promise<{ success: boolean; nextStatus: OnboardingStatus }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        phaseResults.push(result)

        // Determine next status based on current phase
        if (result.phase === "keyword_game") {
          currentOnboardingStatus = "onboarding_slider_game"
        } else if (result.phase === "slider_game") {
          currentOnboardingStatus = "onboarding_image_game"
        } else if (result.phase === "image_game") {
          currentOnboardingStatus = "completed"
        }

        resolve({
          success: true,
          nextStatus: currentOnboardingStatus,
        })
      }, 500)
    })
  },

  // Helper to reset for testing
  reset: () => {
    currentOnboardingStatus = "onboarding_brand_details"
    brandDetails = null
    phaseResults = []
  },
}

'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { delayHideLoader } from '@/utils/loader-delay';

export interface Brand {
  brand_id: string;
  brand_name: string;
  industry?: string;
  description?: string;
  logo_url?: string;
  guideline_url?: string;
  org_id: string;
  org_name: string;
  org_type: string;
  onboarding_status: string;
  created_at?: string;
  updated_at?: string;
}

export interface OnboardingContextType {
  brand: Brand | null;
  hasBrand: boolean;
  onboardingStatus: string;
  nextStep: string;
  isOnboardingComplete: boolean;
  isLoading: boolean;
  error: string | null;
  checkOnboardingStatus: () => Promise<void>;
  updateBrandStatus: (status: string) => void;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [brand, setBrand] = useState<Brand | null>(null);
  const [hasBrand, setHasBrand] = useState(false);
  const [onboardingStatus, setOnboardingStatus] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkOnboardingStatus = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const { getOnboardingStatus } = await import('@/_lib/onboarding-api');
      const response = await getOnboardingStatus();
      
      if (response.success) {
        setHasBrand(response.has_brand);
        setOnboardingStatus(response.onboarding_status);
        setNextStep(response.next_step);
        setIsOnboardingComplete(response.data.is_onboarding_complete);
        console.log(response)
        console.log('[OnboardingProvider] Set state:', {
          hasBrand: response.has_brand,
          onboardingStatus: response.onboarding_status,
          nextStep: response.next_step,
          isOnboardingComplete: response.data.is_onboarding_complete
        });
        
        if (response.has_brand && response.data) {
          setBrand(response.data);
          console.log('[OnboardingProvider] Brand data set:', response.data);
        }
      }
    } catch (err) {
      console.error('Error checking onboarding status:', err);
      setError(err instanceof Error ? err.message : 'Failed to check onboarding status');
    } finally {
      delayHideLoader(setIsLoading);
    }
  };

  const updateBrandStatus = (status: string) => {
    setOnboardingStatus(status);
    if (brand) {
      setBrand({ ...brand, onboarding_status: status });
    }
  };

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        brand,
        hasBrand,
        onboardingStatus,
        nextStep,
        isOnboardingComplete,
        isLoading,
        error,
        checkOnboardingStatus,
        updateBrandStatus,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}

'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { resetOnboarding } from '@/_lib/onboarding-api';
import { useOnboarding } from '@/_providers/onboarding-provider';
import { useProfile } from '@/_providers/profile-provider';
import { Building2, User, Mail, ArrowRight } from 'lucide-react';
import Loader from '@/components/loader';

export default function HomePage() {
  const router = useRouter();
  const { profile, isLoading: profileLoading, error: profileError } = useProfile();
  const [error, setError] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  const [showResetConfirmation, setShowResetConfirmation] = useState(false);

  // Refs to prevent repeated calls and redirect loops
  const hasCheckedOnboarding = useRef(false);
  const hasRedirected = useRef(false);

  const {
    brand,
    hasBrand,
    onboardingStatus,
    nextStep,
    isOnboardingComplete,
    isLoading: onboardingLoading,
    error: onboardingError,
    checkOnboardingStatus
  } = useOnboarding();

  // Unified loading state
  const isLoading = profileLoading || onboardingLoading;

  console.log('[HomePage] State:', {
    isLoading,
    profileLoading,
    onboardingLoading,
    hasProfile: !!profile,
    hasBrand,
    onboardingStatus,
    nextStep,
    isOnboardingComplete
  });

  // Single onboarding check when profile becomes available
  useEffect(() => {
    if (profile && !hasCheckedOnboarding.current) {
      console.log('[HomePage] Profile available, checking onboarding status');
      hasCheckedOnboarding.current = true;
      checkOnboardingStatus();
    }

    if (profileError) {
      console.error('[HomePage] Profile fetch error:', profileError);
      setError(profileError.message);
    }
  }, [profile, profileError, checkOnboardingStatus]);

  // Single redirect when onboarding is complete
  /* 
  // TEMPORARILY DISABLED FOR DEV/TESTING
  useEffect(() => {
    if (
      !isLoading &&
      !onboardingError &&
      isOnboardingComplete &&
      hasBrand &&
      !hasRedirected.current
    ) {
      console.log('[HomePage] Onboarding complete, redirecting to dashboard...');
      hasRedirected.current = true;
      router.replace('/dashboard/brand');
    }
  }, [isLoading, onboardingError, isOnboardingComplete, hasBrand, router]);
  */

  const handleStartFresh = () => {
    setShowResetConfirmation(true);
  };

  const confirmStartFresh = async () => {
    if (isResetting) return;

    try {
      setIsResetting(true);
      setError(null);
      setShowResetConfirmation(false);

      // Reset onboarding - delete existing brand
      await resetOnboarding();

      console.log('[HomePage] Fresh start completed, refetching onboarding status');

      // Refetch onboarding status to update UI
      await checkOnboardingStatus();
    } catch (error) {
      console.error('[HomePage] Error during fresh start:', error);
      setError(error instanceof Error ? error.message : 'Failed to reset onboarding. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  const cancelStartFresh = () => {
    setShowResetConfirmation(false);
  };

  const handleContinueOnboarding = () => {
    if (!brand || !nextStep) {
      console.log('[HomePage] Cannot continue onboarding: missing brand or nextStep');
      return;
    }

    console.log('[HomePage] Continuing onboarding from next step:', nextStep);

    // Route based on next step (what needs to be done next)
    switch (nextStep) {
      case 'onboarding_brand_details-industry':
        router.push(`/onboarding?brandId=${brand.brand_id}&step=industry`);
        break;
      case 'onboarding_brand_details-logo':
        router.push(`/onboarding?brandId=${brand.brand_id}&step=logo`);
        break;
      case 'onboarding_brand_details-guideline':
        router.push(`/onboarding?brandId=${brand.brand_id}&step=guideline`);
        break;
      case 'onboarding_brand_details-description':
        router.push(`/onboarding?brandId=${brand.brand_id}&step=description`);
        break;
      case 'onboarding_brand_details-completed':
        router.push(`/onboarding/game?brandId=${brand.brand_id}`);
        break;
      case 'onboarding_keyword_game':
        router.push(`/onboarding/game?brandId=${brand.brand_id}`);
        break;
      case 'onboarding_slider_game':
        router.push(`/onboarding/game?brandId=${brand.brand_id}`);
        break;
      case 'onboarding_image_game':
        router.push(`/onboarding/game?brandId=${brand.brand_id}`);
        break;
      case 'onboarding_completed':
        router.push('/dashboard/brand');
        break;
      default:
        router.push('/onboarding');
        break;
    }
  };

  // Show onboarding UI if user has incomplete onboarding (OR if we are testing)
  // Removed !isOnboardingComplete to allow showing this screen even after completion
  if (hasBrand && brand && !onboardingLoading) {
    return (
      <div className="min-h-full bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 overflow-y-auto no-scrollbar">
        <div className="w-full max-w-lg space-y-8">
          <div className="text-center space-y-2 ">
            <h1 className="text-3xl font-normal text-white">
              Continue Your Onboarding
            </h1>
            <p className="text-white/60 text-base">
              You&apos;re almost done setting up your brand &quot;{brand.brand_name}&quot;
            </p>
          </div>

          <div className="space-y-4">
            <Card className="bg-zinc-900/50 border-white/10 hover:border-white/20 transition-colors">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white text-lg font-medium">
                      Continue Onboarding
                    </CardTitle>
                    <CardDescription className="text-white/50 text-sm">
                      Continue setting up your brand
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="relative w-full group">
                  <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="absolute inset-[2px] bg-white rounded-full group-hover:bg-black transition-all duration-300"></div>
                  <Button
                    onClick={handleContinueOnboarding}
                    className="relative w-full h-11 bg-transparent text-black font-medium cursor-pointer transition-all duration-300 border-0 hover:bg-transparent group-hover:text-white z-10"
                  >
                    <span className="flex items-center justify-center gap-2">
                      Continue Setup
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-white/10 hover:border-white/20 transition-colors group">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition-colors">
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white text-lg font-medium">
                      Start Fresh
                    </CardTitle>
                    <CardDescription className="text-white/30 text-sm">
                      Delete existing brand and start over
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <Button
                  onClick={handleStartFresh}
                  disabled={isResetting}
                  variant="outline"
                  className="w-full h-11 bg-transparent text-white hover:bg-zinc-800/50 border-zinc-600/50 hover:border-zinc-600 font-medium cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 rounded-full"
                >
                  {isResetting ? 'Resetting...' : 'Start Fresh'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Reset Confirmation Modal */}
        {showResetConfirmation && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-all duration-300 ease-in-out flex items-center justify-center px-4 z-50">
            <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-6 max-w-md w-full transition-all duration-300 ease-in-out transform scale-100 opacity-100">
              <h3 className="text-white text-lg font-medium mb-3">
                Delete Existing Brand?
              </h3>
              <p className="text-white/70 text-sm mb-6">
                This will permanently delete your existing brand &quot;{brand?.brand_name || 'your brand'}&quot; and all associated data.
              </p>
              <div className="flex gap-3">
                <Button
                  onClick={cancelStartFresh}
                  variant="ghost"
                  className="flex-1 text-white hover:bg-zinc-800 border border-zinc-600 rounded-full px-4 h-10 cursor-pointer"
                  disabled={isResetting}
                >
                  Cancel
                </Button>
                <Button
                  onClick={confirmStartFresh}
                  disabled={isResetting}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-full px-4 h-10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isResetting ? (
                    <div className="flex items-center justify-center">
                      <Loader text="Deleting" className="scale-75" />
                    </div>
                  ) : (
                    'Delete & Start Fresh'
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Show new brand setup if no brand exists
  if (!hasBrand && !onboardingLoading) {
    return (
      <div className="min-h-full bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-lg space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-normal text-white">
              Welcome! Let&apos;s get started
            </h1>
            <p className="text-white/60 text-base">
              Choose how you want to use the platform.
            </p>
          </div>

          <div className="space-y-4">
            <Card className="bg-zinc-900/50 border-white/10 hover:border-white/20 transition-colors">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white text-lg font-medium">
                      Create an Organization
                    </CardTitle>
                    <CardDescription className="text-white/50 text-sm">
                      Set up a workspace for your team.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="relative w-full group">
                  <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="absolute inset-[2px] bg-white rounded-full group-hover:bg-black transition-all duration-300"></div>
                  <Button
                    onClick={() => router.push('/onboarding?type=team')}
                    className="relative w-full h-11 bg-transparent text-black font-medium cursor-pointer transition-all duration-300 border-0 hover:bg-transparent group-hover:text-white z-10 rounded-full"
                  >
                    Create an Organization
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900/50 border-white/10 hover:border-white/20 transition-colors">
              <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                    <User className="h-5 w-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white text-lg font-medium">
                      Continue as Individual
                    </CardTitle>
                    <CardDescription className="text-white/50 text-sm">
                      Use the platform for your personal projects.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="relative w-full group">
                  <div className="absolute inset-0 bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="absolute inset-[2px] bg-white rounded-full group-hover:bg-black transition-all duration-300"></div>
                  <Button
                    onClick={() => router.push('/onboarding?type=individual')}
                    className="relative w-full h-11 bg-transparent text-black font-medium cursor-pointer transition-all duration-300 border-0 hover:bg-transparent group-hover:text-white z-10 rounded-full"
                  >
                    Continue as Individual
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Organization Member Note */}
          <div className="text-center text-white/40 text-sm">
            <div className="flex items-center justify-center gap-2">
              <Mail className="h-4 w-4 shrink-0" />
              <span>Already part of an organization?</span>
            </div>
            <p className="mt-1">
              You can join automatically using the email invite sent to you.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Loading state - show loader during initial data fetch
  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader text="Loading..." />
      </div>
    );
  }

  // Error state
  if (error || onboardingError) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Card className="bg-zinc-900/50 border-white/10">
          <CardHeader>
            <CardTitle className="text-red-500">Error</CardTitle>
            <CardDescription className="text-white/60">
              {error || onboardingError}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.reload()} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback - should never reach here
  return null;
}

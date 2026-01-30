'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../../_providers/auth-provider';
import { OnboardingProvider } from '../../_providers/onboarding-provider';
import { ProfileProvider } from '../../_providers/profile-provider';
import { useEffect, useState } from 'react';
import { Navbar } from './_components/navbar';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    // Only redirect if not loading, no user, and not already redirecting
    if (!isLoading && !user && !isRedirecting) {
      // Use setTimeout to avoid synchronous setState in effect
      const timer = setTimeout(() => {
        setIsRedirecting(true);
        // Store the intended destination for redirect after login
        sessionStorage.setItem('redirectAfterLogin', pathname);
        router.replace('/login');
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [user, isLoading, router, pathname, isRedirecting]);

  // Reset redirect state when user is authenticated
  useEffect(() => {
    if (user && isRedirecting) {
      // Use setTimeout to avoid synchronous setState in effect
      const timer = setTimeout(() => {
        setIsRedirecting(false);
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [user, isRedirecting]);

  // Don't render children if user is not authenticated
  if (!user) {
    return null;
  }

  return (
    <ProfileProvider>
      <OnboardingProvider>
        <div className="h-screen text-white flex flex-col" suppressHydrationWarning>
          {!pathname.startsWith('/dashboard') && <Navbar />}
          <main className="flex-1 overflow-hidden">
            <div className="h-full overflow-y-auto no-scrollbar">
              {children}
            </div>
          </main>
        </div>
      </OnboardingProvider>
    </ProfileProvider>
  );
}
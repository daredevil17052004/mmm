'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from 'aws-amplify/auth';

export default function LandingPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const user = await getCurrentUser();
        if (user) router.replace('/home');
      } catch {
        // not signed in; stay on landing
      }
    })();
  }, [router]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
      <div className="text-center">
        <h1 className="font-normal text-4xl mb-2">Creo</h1>
        <div className="text-md text-zinc-400 mb-8">Log in with your Creo account to continue</div>
        <div className="flex gap-3 justify-center">
          <a href="/login">
            <button className="px-7 py-2 rounded-full bg-white text-neutral-900 font-medium text-base cursor-pointer">Login</button>
          </a>
          <a href="/signup">
            <button className="px-7 py-2 rounded-full bg-neutral-800 text-white font-medium text-base cursor-pointer">Sign up</button>
          </a>
        </div>
      </div>
    </div>
  );
}
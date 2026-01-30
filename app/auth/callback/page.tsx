"use client";

import 'aws-amplify/auth/enable-oauth-listener';
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "aws-amplify/auth";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const completeLogin = async () => {
      try {
        // This will now WORK
        await getCurrentUser();
        router.replace("/home");
      } catch (err) {
        console.error("OAuth callback failed", err);
        router.replace("/login");
      }
    };

    completeLogin();
  }, [router]);

  return <p className="text-white">Signing you in…</p>;
}

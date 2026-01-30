"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn, signInWithRedirect } from "aws-amplify/auth"
import { fetchAuthSession } from "@/_lib/amplify"
import { useAuth } from "../../../_providers/auth-provider"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { user, isLoading, refreshAuth } = useAuth()

  // Check if user is already authenticated and redirect
  useEffect(() => {
    if (!isLoading && user) {
      const redirectPath = sessionStorage.getItem('redirectAfterLogin') || '/home'
      sessionStorage.removeItem('redirectAfterLogin')
      router.replace(redirectPath)
    }
  }, [user, isLoading, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      console.log("[Login] Attempting sign in", { email })

      const result = await signIn({ username: email, password })
      console.log("[Login] signIn result:", result)

      if (result.isSignedIn) {
        const session = await fetchAuthSession()
        const accessToken = session.tokens?.accessToken?.toString()
        const idToken = session.tokens?.idToken?.toString()

        // Sync user to FastAPI/DB using id_token
        if (idToken && process.env.NEXT_PUBLIC_API_URL) {
          try {
            const resp = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/sync-user`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${idToken}`,
              },
            })
            const data = await resp.json()
            console.log('[Login] sync-user response:', data)
          } catch (e) {
            console.error('[Login] sync-user error:', e)
          }
        }

        // Get the intended redirect destination from sessionStorage
        const redirectPath = sessionStorage.getItem('redirectAfterLogin') || '/home'
        sessionStorage.removeItem('redirectAfterLogin')

        await refreshAuth()

        // Add a small delay to ensure auth state is properly propagated
        setTimeout(() => {
          router.push(redirectPath)
        }, 100)
      } else if (result.nextStep) {
        console.log("[Login] Additional step required:", result.nextStep)
      }
    } catch (err) {
      console.error("[Login] Error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    await signInWithRedirect({ provider: "Google" })
  }

  // Don't render login form if user is authenticated
  if (user) {
    return null
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-normal text-white">Welcome Back</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-white text-sm">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-black border-white/30 text-white placeholder:text-white/50 h-12 rounded-full"
              placeholder=""
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-white text-sm">
              Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-black border-white/30 text-white placeholder:text-white/50 h-12 rounded-full"
              placeholder=""
            />
          </div>

          <Button type="submit" className="w-full h-12 bg-zinc-700 hover:bg-zinc-600 text-white cursor-pointer rounded-full" disabled={loading}>
            {loading ? "Signing in..." : "Continue"}
          </Button>
        </form>

        <div className="text-center">
          <p className="text-white/80 text-sm">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-white hover:underline">
              Sign up
            </Link>
          </p>
        </div>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-4 bg-black text-white">OR</span>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            type="button"
            onClick={handleGoogleSignIn}
            variant="outline"
            className="w-full h-12 bg-black border-white/30 text-white hover:bg-zinc-900 hover:text-white cursor-pointer rounded-full"
          >
            <svg className="mr-3 h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </Button>
        </div>
      </div>
    </div>
  )
}

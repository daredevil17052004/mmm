"use client"

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  LogOut,
  User,
  DollarSign,
  ExternalLink,
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signOut } from "aws-amplify/auth"
import { useProfile } from "@/_providers/profile-provider"

export function Navbar() {
  const router = useRouter()
  const { profile, isLoading, error } = useProfile()
  const LOGOUT_REDIRECT = process.env.NEXT_PUBLIC_APP_URL ?? "https://app.creo-prod.onesol.in"
  
  const handleSignOut = async () => {
    try {
      await signOut({
        global: true,
        oauth: {
          redirectUrl: LOGOUT_REDIRECT
        }
      })

      router.push("/")
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <nav className="border-b border-white/10 bg-black h-16 flex items-center px-4 sm:px-6 lg:px-8 shrink-0">
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/home" className="flex items-center space-x-2 group cursor-pointer">
          <span className="text-2xl font-bold text-white">
            Creo
          </span>
        </Link>

        <div className="flex items-center ">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-10 w-10 rounded-full hover:ring-2 hover:ring-purple-500/50 transition-all duration-200 cursor-pointer"
              >
                <Avatar className="h-10 w-10 border-2 border-border/40">
                  <AvatarImage src="/avatar-placeholder.png" alt={profile?.name || "User"} />
                  <AvatarFallback className="bg-linear-to-br from-gray-500 to-gray-900 text-white">
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-64 bg-zinc-900/50 backdrop-blur-md border-white/10 rounded-2xl p-2" align="end">
              {/* User Info Section */}
              <DropdownMenuLabel className="font-normal">
                {isLoading ? (
                  <div className="flex flex-col space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                ) : error ? (
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-semibold leading-none text-red-400">Error</p>
                    <p className="text-xs leading-none text-gray-400">{error.message}</p>
                  </div>
                ) : (
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-semibold leading-none text-white">{profile?.name || "User"}</p>
                    <p className="text-xs leading-none text-gray-400">{profile?.email || ""}</p>
                  </div>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />

              {/* Navigation Links */}
              <DropdownMenuItem asChild>
                <Link
                  href="/profile"
                  className="cursor-pointer flex items-center hover:bg-white/10 transition-colors text-gray-200"
                >
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </Link>
              </DropdownMenuItem>

              <DropdownMenuItem asChild>
                <Link
                  href="/pricing"
                  className="cursor-pointer flex items-center justify-between hover:bg-white/10 transition-colors text-gray-200"
                >
                  <div className="flex items-center">
                    <DollarSign className="mr-2 h-4 w-4" />
                    <span>Pricing</span>
                  </div>
                  <ExternalLink className="h-3 w-3 text-gray-400" />
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-white/10" />

              {/* Credit Balance Section */}
              <div className="px-2 py-2">
                <p className="text-xs font-semibold text-gray-400 mb-2">Credit Balance</p>
                {isLoading ? (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Monthly credits</span>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ) : error ? (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Monthly credits</span>
                    <span className="font-medium text-red-400">N/A</span>
                  </div>
                ) : (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Monthly credits</span>
                    <span className="font-medium text-white">{(profile?.credits || 0).toFixed(2)}</span>
                  </div>
                )}
                <div className="mt-3 p-3 bg-blue-500/20 rounded-md border border-blue-500/30">
                  <p className="text-xs text-blue-400">
                    Upgrade your plan to buy more credits.{" "}
                    <Link href="/pricing" className="underline font-semibold hover:text-blue-300">
                      Upgrade plan
                    </Link>
                  </p>
                </div>
              </div>

              <DropdownMenuSeparator className="bg-white/10" />

              {/* Preferences Section */}
              {/* <div className="px-2 py-2">
                <p className="text-xs font-semibold text-gray-400 mb-2">Preferences</p>
                <div className="space-y-1">
                  <DropdownMenuItem asChild>
                    <Link href="/settings/theme" className="cursor-pointer text-sm text-gray-200 hover:bg-white/10">
                      Theme
                    </Link>
                  </DropdownMenuItem>
                </div>
              </div> */}

              {/* <DropdownMenuSeparator className="bg-white/10" /> */}

              {/* Sign Out */}
              <DropdownMenuItem
                onClick={handleSignOut}
                className="cursor-pointer text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  )
}

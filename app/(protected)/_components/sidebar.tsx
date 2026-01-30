"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutGrid, Home, Hash, Settings, Plus, ChevronDown, User, ChevronsLeft, ChevronsRight, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useOnboarding } from "@/_providers/onboarding-provider"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useState } from "react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
    isCollapsed: boolean
    toggleCollapse: () => void
    isMobileOpen: boolean
    closeMobileMenu: () => void
}

export function Sidebar({ isCollapsed, toggleCollapse, isMobileOpen, closeMobileMenu }: SidebarProps) {
    const pathname = usePathname()
    const { brand } = useOnboarding()
    const [isDropdownOpen, setIsDropdownOpen] = useState(false)

    const links = [
        {
            label: "Home",
            icon: Home,
            href: "/dashboard",
        },
        {
            label: "Brand dashboard",
            icon: LayoutGrid,
            href: "/dashboard/brand",
        },
        {
            label: "Social accounts",
            icon: Hash,
            href: "/dashboard/social",
        },
        {
            label: "Settings",
            icon: Settings,
            href: "/dashboard/settings",
        },
    ]

    // Base classes for the sidebar container
    const sidebarClasses = cn(
        "flex flex-col h-full bg-[#121212] border-r border-[#2A2A2A] text-white transition-all duration-300 ease-in-out z-50",
        // Mobile: fixed overlay
        "fixed lg:relative inset-y-0 left-0",
        // Mobile visibility
        isMobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0",
        // Desktop collapse state (only applies when not on mobile)
        !isMobileOpen && (isCollapsed ? "lg:w-[70px]" : "lg:w-64")
    )

    return (
        <>
            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={closeMobileMenu}
                />
            )}

            <div className={sidebarClasses}>
                {/* Mobile Close Button */}
                <div className="lg:hidden absolute right-2 top-2">
                    <Button variant="ghost" size="icon" onClick={closeMobileMenu} className="text-zinc-400 hover:text-white">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                {/* Brand Header */}
                <div className={cn("pt-6", isCollapsed ? "px-2" : "px-4")}>
                    {!isCollapsed && (
                        <div className="mb-1 text-xl font-bold px-2">Creo</div>
                    )}
                    {!isCollapsed && (
                        <div className="text-xs text-muted-foreground mb-6 px-2">Your design partner.</div>
                    )}

                    {/* Collapsed Logo */}
                    {isCollapsed && (
                        <div className="mb-6 flex justify-center">
                            <div className="h-8 w-8 bg-white rounded-full flex items-center justify-center text-black font-bold">C</div>
                        </div>
                    )}

                    <DropdownMenu onOpenChange={setIsDropdownOpen}>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full items-center bg-[#1E1E1E] border-[#2A2A2A] hover:bg-[#252525] hover:text-white text-white h-12 focus-visible:ring-0 focus-visible:ring-offset-0 transition-all",
                                    isCollapsed ? "justify-center px-0" : "justify-between px-3"
                                )}
                            >
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <Avatar className="h-6 w-6 shrink-0">
                                        {/* <AvatarImage src={brand?.logo_url || ""} className="object-cover" /> */} {/* TODO: Uncomment if we want to show brand logo      */}
                                        <AvatarFallback className="bg-zinc-800"><User className="h-3 w-3" /></AvatarFallback>
                                    </Avatar>
                                    {!isCollapsed && (
                                        <div className="truncate text-sm font-medium">
                                            {brand?.brand_name || "Select Brand"}
                                        </div>
                                    )}
                                </div>
                                {!isCollapsed && (
                                    <ChevronDown className={cn("h-4 w-4 opacity-50 shrink-0 transition-transform", isDropdownOpen && "rotate-180")} />
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56 bg-[#1E1E1E] border-[#2A2A2A] text-white">
                            <DropdownMenuItem className="focus:bg-[#252525] focus:text-white cursor-pointer">
                                {brand?.brand_name || "No Brand"}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                {/* Navigation Links */}
                <div className="flex-1 px-2 py-4 space-y-1 mt-2">
                    {links.map((link) => {
                        const isActive =
                            link.href === "/dashboard/brand"
                                ? pathname.startsWith("/dashboard/brand")
                                : pathname === link.href
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => isMobileOpen && closeMobileMenu()}
                                className={cn(
                                    "flex items-center gap-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative group p-4",
                                    isActive
                                        ? "bg-[#252525] text-white"
                                        : "text-zinc-400 hover:text-white hover:bg-[#1E1E1E]",
                                    isCollapsed ? "justify-center px-2" : "px-3"
                                )}
                                title={isCollapsed ? link.label : undefined}
                            >
                                <link.icon className="h-5 w-5 shrink-0" />
                                {!isCollapsed && <span>{link.label}</span>}
                            </Link>
                        )
                    })}
                </div>

                {/* Collapse Toggle (Desktop Only) */}
                <div className="hidden lg:flex px-2 py-2 border-t border-[#2A2A2A]">
                    <Button
                        variant="ghost"
                        className="w-full justify-center text-zinc-400 hover:text-white hover:bg-[#1E1E1E]"
                        onClick={toggleCollapse}
                    >
                        {isCollapsed ? <ChevronsRight className="h-5 w-5" /> : <ChevronsLeft className="h-5 w-5" />}
                    </Button>
                </div>

                {/* New Design Button */}
                <div className={cn("p-4", isCollapsed ? "flex justify-center" : "")}>
                    <Link href="/canvas" onClick={() => isMobileOpen && closeMobileMenu()}>
                        <Button
                            className={cn(
                                "bg-white text-black hover:bg-zinc-200 h-11 rounded-full font-medium transition-all",
                                isCollapsed ? "w-11 px-0" : "w-full gap-2"
                            )}
                        >
                            <Plus className="h-5 w-5 shrink-0" />
                            {!isCollapsed && "New Design"}
                        </Button>
                    </Link>
                </div>
            </div>
        </>
    )
}

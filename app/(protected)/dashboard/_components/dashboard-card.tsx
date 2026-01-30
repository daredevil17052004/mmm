"use client"

import { LucideIcon } from "lucide-react"

interface DashboardCardProps {
    title: string
    icon: LucideIcon
    onClick?: () => void
}

export function DashboardCard({ title, icon: Icon, onClick }: DashboardCardProps) {
    return (
        <div
            className="group relative flex items-center p-6 bg-[#18181B] border border-[#27272A] rounded-2xl hover:bg-[#202022] hover:border-[#303033] transition-all duration-200 cursor-pointer"
            onClick={onClick}
        >
            <div className="mr-5 text-white">
                <Icon className="h-8 w-8 stroke-[1.5]" />
            </div>
            <span className="text-base font-medium text-white/90">{title}</span>

            {/* Subtle shine/glow effect on hover if desired, keep it minimal for now */}
        </div>
    )
}

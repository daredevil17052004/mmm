"use client"

interface ProgressSectionProps {
    progress?: number
}

export function ProgressSection({ progress = 78 }: ProgressSectionProps) {
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-end">
                <span className="text-sm font-medium text-zinc-400">Overall progress</span>
                <span className="text-sm font-medium text-zinc-400">{progress}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#1E1E1E] rounded-full overflow-hidden">
                <div
                    className="h-full bg-zinc-300 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress}%` }}
                />
            </div>
        </div>
    )
}

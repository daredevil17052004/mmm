"use client"

import { MessageCircle } from "lucide-react"
import { askAI } from "@/_lib/ask-ai"

type AskAIButtonProps = {
  prompt: string
  label?: string
}

export function AskAIButton({ prompt, label = "Ask AI" }: AskAIButtonProps) {
  return (
    <button
      type="button"
      onClick={() => askAI(prompt)}
      className="
        flex items-center gap-1.5
        px-2.5 py-1
        text-[11px]
        rounded-full
        bg-transparent
        border border-zinc-700
        text-zinc-400
        hover:border-zinc-500
        hover:text-white
        transition
        cursor-pointer
      "
    >
      <MessageCircle className="w-3 h-3" />
      {label}
    </button>
  )
}

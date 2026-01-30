"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Check, Search, Loader2 } from "lucide-react"

interface GameInputProps {
  value: string
  onChange: (v: string) => void
  placeholder: string

  onSubmit: () => void
  submitDisabled?: boolean
  loading?: boolean
  disabled?: boolean

  leftIcon?: React.ReactNode
}

export function GameInput({
  value,
  onChange,
  placeholder,
  onSubmit,
  submitDisabled,
  loading,
  disabled,
  leftIcon,
}: GameInputProps) {
  return (
    <div className="overflow-hidden">
      {/* Input row */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!submitDisabled) onSubmit()
        }}
        className="relative border-t border-zinc-800/50"
      >
        {leftIcon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">
            {leftIcon}
          </div>
        )}

        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className={`
            w-full h-12
            bg-transparent
            border-0
            rounded-none
            ${leftIcon ? "pl-11" : "pl-4"} pr-16
            text-sm text-white
            placeholder:text-zinc-500
            focus:outline-none focus:ring-0
          `}
        />

        <Button
          type="submit"
          disabled={submitDisabled || loading}
          className="
            absolute right-2 top-1/2 -translate-y-1/2
            h-9 w-9 p-0 rounded-full
            bg-white text-black hover:bg-white/90
            disabled:opacity-50 cursor-pointer
          "
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
        </Button>
      </form>
    </div>
  )
}

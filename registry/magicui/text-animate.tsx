import React from "react"

type TextAnimateProps = {
  children: string
  animation?: "blurInUp"
  by?: "character" | "word" | "line"
  once?: boolean
  className?: string
  duration?: number
  delay?: number
  stagger?: number
}

function splitBy(text: string, by: "character" | "word" | "line") {
  if (by === "word") return text.split(/(\s+)/)
  if (by === "line") return text.split(/\n/)
  return Array.from(text)
}

export function TextAnimate({
  children,
  animation = "blurInUp",
  by = "character",
  once = true, // kept for API compatibility
  className,
  duration = 0.6,
  delay = 0,
  stagger = 0.02,
}: TextAnimateProps) {
  if (children == null) return null

  const content = children
  const parts = splitBy(content, by)

  return (
    <span className={className} aria-label={content} data-once={once ? "true" : "false"}>
      {parts.map((part, i) => (
        <span
          key={i}
          className={`mui-${animation}`}
          style={{
            display: "inline-block",
            animationDuration: `${duration}s`,
            animationDelay: `${delay + i * stagger}s`,
            animationFillMode: "both",
          }}
        >
          {part}
        </span>
      ))}
      <style jsx>{`
        @keyframes mui-blur-in-up {
          from { opacity: 0; transform: translateY(6px); filter: blur(6px); }
          to { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        .mui-blurInUp { animation-name: mui-blur-in-up; }
      `}</style>
    </span>
  )
}

export default TextAnimate

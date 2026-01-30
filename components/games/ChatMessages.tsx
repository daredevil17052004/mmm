"use client"

import React, { useEffect, useState } from "react"
import { motion } from "framer-motion"
import ReactMarkdown from "react-markdown"

export type ChatBlock =
  | { kind: "text"; value: string }
  | { kind: "keywords"; values: string[] }
  | { kind: "images"; values: string[] }

export type ChatMessage = {
  id: string
  type: "system" | "user" | "assistant" | "ai_keywords"
  blocks: ChatBlock[]
  timestamp: Date
}

/* ------------------------------ Typing Effect with Markdown ------------------------------ */
function TypingMessage({ content }: { content: string }) {
  const [displayedText, setDisplayedText] = useState("")

  useEffect(() => {
    let index = 0
    const interval = setInterval(() => {
      setDisplayedText(content.slice(0, index + 1))
      index++
      if (index >= content.length) clearInterval(interval)
    }, 10)

    return () => clearInterval(interval)
  }, [content])

  return (
    <div className="prose prose-invert prose-sm max-w-none">
      <ReactMarkdown
        components={{
          p: ({ children }) => <p className="whitespace-pre-line mb-2 last:mb-0 text-base leading-relaxed">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        }}
      >
        {displayedText}
      </ReactMarkdown>
    </div>
  )
}

/* ------------------------------ Main Component ------------------------------ */
export function ChatMessages({ messages }: { messages: ChatMessage[] }) {
  return (
    <div className="max-w-6xl mx-auto space-y-6 flex flex-col justify-end no-scrollbar overflow-hidden">
      {messages.map((message, i) => {
        const isUser = message.type === "user"
        const isAIKeywords = message.type === "ai_keywords"

        return (
          <div
            key={`${message.id}-${i}`}
            className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"
              }`}
          >
            {message.blocks.map((block, idx) => {
              /* ====================== AI KEYWORDS (SPECIAL) ====================== */
              if (block.kind === "keywords" && isAIKeywords) {
                return (
                  <motion.div
                    key={idx}
                    className="flex flex-wrap gap-2 max-w-[70%] p-3 rounded-2xl"
                    initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  >
                    <span className="w-full text-xs text-left text-zinc-400 mb-1 select-none">
                      AI selected
                    </span>

                    {block.values.map((word, i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0, filter: "blur(4px)" }}
                        animate={{ opacity: 1, filter: "blur(0px)" }}
                        transition={{
                          delay: i * 0.08,
                          duration: 0.3,
                        }}
                        className="px-4 py-2 rounded-full bg-zinc-800/60 text-white text-sm select-none"
                      >
                        {word}
                      </motion.span>
                    ))}
                  </motion.div>
                )
              }

              /* ====================== USER / NORMAL KEYWORDS ====================== */
              if (block.kind === "keywords") {
                return (
                  <div
                    key={idx}
                    className={`flex flex-wrap gap-2 max-w-[70%] ${isUser ? "justify-end" : "justify-start"
                      }`}
                  >
                    {block.values.map((word, i) => (
                      <span
                        key={i}
                        className="px-4 py-2 rounded-full bg-zinc-800 text-white text-sm"
                      >
                        {word}
                      </span>
                    ))}
                  </div>
                )
              }

              /* ====================== IMAGE BLOCKS ====================== */
              if (block.kind === "images") {
                return (
                  <div
                    key={idx}
                    className={`flex flex-wrap gap-2 max-w-[80%] ${isUser ? "justify-end" : "justify-start"
                      }`}
                  >
                    {block.values.map((url, i) => (
                      <div
                        key={i}
                        className="w-16 h-16 rounded-lg overflow-hidden border border-zinc-700"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={`Selected ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )
              }

              /* ============================ TEXT BLOCK ============================ */
              return (
                <div
                  key={idx}
                  className={`max-w-[70%] rounded-3xl px-4 py-2 text-left ${isUser
                    ? "bg-zinc-800 text-white"
                    : "bg-transparent text-white"
                    }`}
                >
                  {block.value === "Thinking…" ? (
                    <motion.div
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ repeat: Infinity, duration: 1.4 }}
                      className="text-white/70"
                    >
                      Thinking<span className="animate-pulse">...</span>
                    </motion.div>
                  ) : message.type === "assistant" ? (
                    <TypingMessage content={block.value} />
                  ) : (
                    <div className="prose prose-invert prose-sm max-w-none">
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => <p className="whitespace-pre-line mb-2 last:mb-0">{children}</p>,
                          strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                        }}
                      >
                        {block.value}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

"use client"

import type React from "react"

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
    return (
        <div
            className="min-h-screen w-full text-white overflow-auto"
            style={{
                background: `
          radial-gradient(ellipse 60% 40% at 20% 55%, rgba(204, 59, 59, 0.35) 0%, transparent 60%),
          radial-gradient(ellipse 60% 40% at 50% 55%, rgba(170, 55, 140, 0.4) 0%, transparent 65%),
          radial-gradient(ellipse 60% 40% at 80% 55%, rgba(101, 173, 224, 0.35) 0%, transparent 60%),
          linear-gradient(to right, black 0%, transparent 25%),
          linear-gradient(to left, black 0%, transparent 25%),
          linear-gradient(to bottom, black 0%, black 30%, transparent 50%, black 85%, black 100%)
        `,
                margin: 0,
                padding: 0,
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
            }}
        >
            {children}
        </div>
    )
}

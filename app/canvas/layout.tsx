'use client'

import { CanvasProvider } from '../../context/CanvasContext'
import { TooltipProvider } from '@/components/ui/tooltip'

export default function CanvasLayout({ children, }: { children: React.ReactNode }) {
  return (
    <CanvasProvider>
      <TooltipProvider>
        {children}
      </TooltipProvider>
    </CanvasProvider>
  )
}

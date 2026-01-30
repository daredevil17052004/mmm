"use client"

import React, { useState } from 'react'
import { ChromePicker } from 'react-color'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface ColorPickerProps {
    color: string
    onChange: (color: string) => void
    children?: React.ReactNode
    className?: string
}

export function ColorPicker({ color, onChange, children, className }: ColorPickerProps) {
    const [isOpen, setIsOpen] = useState(false)

    // Use internal state for smooth dragging, commit on change
    const [internalColor, setInternalColor] = useState(color)

    const handleChange = (newColor: any) => {
        setInternalColor(newColor.hex)
        onChange(newColor.hex)
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <div className={className} role="button" tabIndex={0}>
                    {children || (
                        <div
                            className="w-8 h-8 rounded-full border border-white/20 cursor-pointer"
                            style={{ backgroundColor: color }}
                        />
                    )}
                </div>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 border-none bg-transparent shadow-none" side="bottom" align="center">
                <div className="bg-[#1e1e1e] p-2 rounded-xl border border-zinc-800 shadow-xl">
                    <ChromePicker
                        color={internalColor}
                        onChange={handleChange}
                        disableAlpha
                        styles={{
                            default: {
                                picker: {
                                    background: '#1e1e1e',
                                    borderRadius: '0px',
                                    boxShadow: 'none',
                                    width: '200px', // Standardize width for cleaner look
                                    fontFamily: 'inherit'
                                },
                                controls: {
                                    display: 'flex', // Standard chrome picker value
                                }
                            }
                        }}
                    />
                </div>
            </PopoverContent>
        </Popover>
    )
}

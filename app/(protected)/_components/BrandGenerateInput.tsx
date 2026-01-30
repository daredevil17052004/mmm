"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ImagePlus, X, Loader2, ArrowUp } from "lucide-react";
import Image from "next/image";
import { ShineBorder } from "@/components/ui/shine-border";

interface UploadedImage {
    id: string;
    file: File;
    preview: string;
}

interface BrandGenerateInputProps {
    onSubmit: (prompt: string, images: File[]) => void;
    loading?: boolean;
    disabled?: boolean;
}

export function BrandGenerateInput({
    onSubmit,
    loading,
    disabled,
}: BrandGenerateInputProps) {
    const [prompt, setPrompt] = useState("");
    const [images, setImages] = useState<UploadedImage[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
            const scrollHeight = textareaRef.current.scrollHeight;
            const lineHeight = 24; // approximate line height
            const maxHeight = lineHeight * 3; // 3 lines max
            textareaRef.current.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
        }
    }, [prompt]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        const newImages = files.map((file) => ({
            id: Math.random().toString(36).substring(7),
            file,
            preview: URL.createObjectURL(file),
        }));
        setImages((prev) => [...prev, ...newImages].slice(0, 5)); // Max 5 images
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const removeImage = (id: string) => {
        setImages((prev) => {
            const img = prev.find((i) => i.id === id);
            if (img) URL.revokeObjectURL(img.preview);
            return prev.filter((i) => i.id !== id);
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (prompt.trim() || images.length > 0) {
            onSubmit(
                prompt,
                images.map((i) => i.file)
            );
            setPrompt("");
            images.forEach((img) => URL.revokeObjectURL(img.preview));
            setImages([]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (!isSubmitDisabled) {
                handleSubmit(e);
            }
        }
    };

    const isSubmitDisabled =
        (!prompt.trim() && images.length === 0) || loading || disabled;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-full max-w-2xl mx-auto px-4 sm:px-0"
        >
            <form onSubmit={handleSubmit}>
                <div className="relative rounded-3xl bg-[#121212] overflow-hidden transition-all duration-300 focus-within:border-[#2A2A2A]">
                    {/* Animated gradient border */}
                    <ShineBorder
                        shineColor={["#CC3B3B", "#AA378C", "#65ADE0"]}
                    />
                    {/* Textarea input */}
                    <div className="relative">
                        <textarea
                            ref={textareaRef}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Create a poster for Diwali with green, gold and white theme..."
                            disabled={disabled}
                            rows={1}
                            className="w-full resize-none bg-transparent px-4 py-4 text-white placeholder:text-[#A1A1AA] focus:outline-none disabled:opacity-50 text-sm sm:text-base leading-6"
                            style={{ minHeight: "24px", maxHeight: "72px" }}
                        />
                    </div>

                    {/* Bottom action bar */}
                    <div className="flex items-center justify-between px-3 pb-3 pt-1 gap-2">
                        <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
                            {/* Upload button */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageUpload}
                                className="hidden"
                                disabled={disabled}
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={disabled || images.length >= 5}
                                className="h-9 w-9 rounded-full text-[#A1A1AA] hover:text-white hover:bg-[#1A1A1A] shrink-0 cursor-pointer"
                            >
                                <ImagePlus className="h-5 w-5" />
                            </Button>

                            {/* Image previews */}
                            <AnimatePresence mode="popLayout">
                                {images.map((img) => (
                                    <motion.div
                                        key={img.id}
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0, opacity: 0 }}
                                        layout
                                        className="relative group shrink-0"
                                    >
                                        <Image
                                            src={img.preview}
                                            alt="Upload preview"
                                            className="h-9 w-9 object-cover rounded-lg border border-[#1F1F1F]"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(img.id)}
                                            className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full bg-red-600 text-white hover:bg-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        {/* Submit button */}
                        <Button
                            type="submit"
                            disabled={isSubmitDisabled}
                            size="icon"
                            className="h-9 w-9 rounded-full bg-white text-black hover:bg-white/80 disabled:opacity-40 shrink-0 transition-all cursor-pointer"
                        >
                            {loading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <ArrowUp className="h-4 w-4" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Helper text */}
                <p className="text-center text-xs text-[#A1A1AA] mt-3">
                    Upload your logo or brand assets • Describe your design
                </p>
            </form>
        </motion.div>
    );
}

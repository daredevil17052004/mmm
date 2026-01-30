"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";

export function FloatingChatButton() {
  return (
    <Link
      href="/chatbot"
      className="fixed bottom-6 right-6 z-50 group"
    >
      <div className="relative">
        {/* Glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
        
        {/* Button */}
        <div className="relative h-14 w-14 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform cursor-pointer">
          <MessageCircle className="h-6 w-6 text-white" />
        </div>
        
        {/* Tooltip */}
        <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <div className="bg-zinc-800 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap shadow-lg">
            Chat with Creo AI
            <div className="absolute top-full right-4 border-8 border-transparent border-t-zinc-800" />
          </div>
        </div>
      </div>
    </Link>
  );
}

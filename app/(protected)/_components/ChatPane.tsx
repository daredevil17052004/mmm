"use client"

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Bot,
  ArrowUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useOnboarding } from '@/_providers/onboarding-provider';
import { streamChatMessage, ChatMessage as APIChatMessage } from '@/_lib/chat-api';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

interface ChatPaneProps {
  isOpen: boolean;
  toggleOpen: () => void;
  isMobileOpen: boolean;
  closeMobileChat: () => void;
}

const initialMessages: Message[] = [
  {
    id: '1',
    role: 'assistant',
    content: "Hi! I'm Creo AI, your brand strategist. How can I help you today?",
    timestamp: new Date(),
  },
];

export function ChatPane({ isOpen, toggleOpen, isMobileOpen, closeMobileChat }: ChatPaneProps) {
  const { brand } = useOnboarding();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  // Tracks whether user has scrolled away from bottom (so we don't force-scroll)
  const isUserAtBottomRef = useRef<boolean>(true);
  // Whether the next messages should trigger automatic scrolling (set at the time new message is added)
  const shouldAutoScrollRef = useRef<boolean>(true);

  const scrollToBottomOnce = (behavior: ScrollBehavior = 'smooth') => {
    // schedule into next frame to ensure DOM updated
    requestAnimationFrame(() => {
      messagesEndRef.current?.scrollIntoView({ behavior });
    });
  };

  // Called on container scroll to detect if user is near bottom
  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const distanceFromBottom = scrollHeight - (scrollTop + clientHeight);
    // threshold: 150px - user is considered "at bottom" if within threshold
    isUserAtBottomRef.current = distanceFromBottom < 150;
    // If user manually scrolls to bottom, allow auto-scroll again
    if (isUserAtBottomRef.current) shouldAutoScrollRef.current = true;
  };

  // Smart effect: only auto-scroll when we previously decided to auto-scroll AND user is at bottom.
  // Use 'auto' while streaming to avoid overlapping smooth animations, and 'smooth' when streaming finishes.
  useEffect(() => {
    const anyStreaming = messages.some(m => m.isStreaming);
    if (!shouldAutoScrollRef.current) return;
    if (!isUserAtBottomRef.current) return;

    if (anyStreaming) {
      // While streaming: jump to latest without smooth animation (avoids animation churn)
      scrollToBottomOnce('auto');
    } else {
      // Once completed: perform a single smooth scroll
      scrollToBottomOnce('smooth');
    }
  }, [messages, isTyping]);

  // Convert messages to API format (excluding initial greeting)
  const getConversationHistory = useCallback((): APIChatMessage[] => {
    return messages
      .filter(m => m.id !== '1' && !m.isStreaming)
      .map(m => ({ role: m.role, content: m.content }));
  }, [messages]);

  // Core send function that calls the API
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;
    if (!brand?.brand_id) {
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: "I need a brand context to help you. Please make sure you've completed the brand onboarding first!",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    // Decide whether to auto-scroll for this new conversation turn based on current scroll position
    shouldAutoScrollRef.current = isUserAtBottomRef.current;

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    const aiMessageId = (Date.now() + 1).toString();

    try {
      const generator = streamChatMessage(
        content.trim(),
        brand.brand_id,
        getConversationHistory()
      );

      let fullContent = '';
      let isFirstChunk = true;

      for await (const chunk of generator) {
        if (chunk.type === 'tool') continue;

        if (isFirstChunk) {
          // On the very first chunk, we will hide the simple typing indicator and insert a streaming message.
          setIsTyping(false);
          isFirstChunk = false;

          const initialContent = (chunk.type === 'content' && chunk.value) ? chunk.value : '';
          fullContent = initialContent;

          // Keep auto-scroll decision set at message creation time (don't override)
          const aiMessage: Message = {
            id: aiMessageId,
            role: 'assistant',
            content: initialContent,
            timestamp: new Date(),
            isStreaming: true
          };
          setMessages(prev => [...prev, aiMessage]);
          continue;
        }

        if (chunk.type === 'content' && chunk.value) {
          fullContent += chunk.value;

          // Update the message in place (stream)
          setMessages(prev => prev.map(msg =>
            msg.id === aiMessageId
              ? { ...msg, content: fullContent }
              : msg
          ));
        } else if (chunk.type === 'error') {
          console.error("Stream error:", chunk.value);
          fullContent += `\n\n*[Error: ${chunk.value}]*`;
          setMessages(prev => prev.map(msg =>
            msg.id === aiMessageId
              ? { ...msg, content: fullContent }
              : msg
          ));
        }
      }

      // Streaming finished: mark done and allow a smooth scroll (if user was at bottom)
      setMessages(prev => prev.map(msg =>
        msg.id === aiMessageId
          ? { ...msg, isStreaming: false }
          : msg
      ));
    } catch (error) {
      console.error('Chat error:', error);
      setIsTyping(false);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error processing your request. Please try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  }, [brand?.brand_id, getConversationHistory]);

  // Listen for external "ask AI" events from anywhere in the dashboard
  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<{ message: string }>;
      const content = custom.detail?.message?.trim();
      if (!content) return;

      if (!isOpen) {
        toggleOpen();
      }

      sendMessage(content);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('creo:ask-ai', handler as EventListener);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('creo:ask-ai', handler as EventListener);
      }
    };
  }, [isOpen, toggleOpen, sendMessage]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const message = input;
    setInput('');
    await sendMessage(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={closeMobileChat}
          />
        )}
      </AnimatePresence>
  
      {/* Toggle Button (Desktop - when closed) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="hidden lg:flex fixed right-0 top-1/2 -translate-y-1/2 z-30"
          >
            <Button
              onClick={toggleOpen}
              className="
                h-20 w-10
                rounded-l-xl rounded-r-none
                bg-[#1A1A1A]
                border border-[#2A2A2A]
                shadow-xl
                hover:bg-[#202020]
                transition
                cursor-pointer
              "
            >
              <ChevronLeft className="w-4 h-4 text-white/80" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
  
      {/* Chat Panel */}
      <motion.aside
        initial={false}
        animate={{
          width: isOpen ? 360 : 0,
          x: isMobileOpen ? 0 : (typeof window !== 'undefined' && window.innerWidth < 1024 ? 400 : 0)
        }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className={cn(
          "fixed lg:relative right-0 h-full flex flex-col z-50 overflow-hidden",
          "bg-[#0F0F0F] border-l border-[#1F1F1F] text-white",
          !isOpen && "lg:border-0"
        )}
      >
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#1F1F1F] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#1C1C1C] border border-[#2A2A2A] flex items-center justify-center">
              <Bot className="w-5 h-5 text-white/80" />
            </div>
            <div>
              <h3 className="font-semibold text-sm tracking-wide">Creo AI</h3>
              <p className="text-[11px] text-white/40">Brand Strategist</p>
            </div>
          </div>
  
          {/* Desktop Collapse */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleOpen}
            className="hidden lg:flex hover:bg-white/5 cursor-pointer rounded-full"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
  
          {/* Mobile Close */}
          <Button
            variant="ghost"
            size="icon"
            onClick={closeMobileChat}
            className="lg:hidden hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
  
        {/* Messages */}
        <div
          ref={messagesContainerRef as any}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar"
        >
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={cn(
                  "flex gap-2",
                  message.role === 'user' ? "justify-end" : "items-start justify-start"
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] px-3.5 py-2.5 rounded-xl text-sm leading-relaxed",
                    message.role === 'user'
                      ? "bg-[#1E1E1E] text-white rounded-br-md"
                      : "text-white/90 rounded-bl-md"
                  )}
                >
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
  
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-2 items-start"
            >
              <div className="rounded-xl rounded-bl-md px-3.5 py-2.5">
                <motion.div
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                  className="text-white/60 text-sm"
                >
                  Thinking…
                </motion.div>
              </div>
            </motion.div>
          )}
  
          <div ref={messagesEndRef} />
        </div>
  
        {/* Input */}
        <div className="p-4 shrink-0">
          {/* Gradient ONLY as border */}
          <div className="relative rounded-full p-[1.5px] bg-linear-to-r from-[#CC3B3B] via-[#AA378C] to-[#65ADE0]">
            <div className="relative rounded-full bg-[#0F0F0F]">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Message Creo AI…"
                rows={1}
                className="
                  w-full
                  bg-transparent
                  rounded-full
                  px-4
                  pr-11
                  text-sm
                  resize-none
                  focus:outline-none
                  placeholder:text-white/30
                  leading-[1.4]
                  py-[13px]
                "
                style={{
                  minHeight: "42px",
                  maxHeight: "120px",
                }}
              />
  
              <Button
                onClick={handleSend}
                disabled={!input.trim()}
                size="icon"
                className="
                  absolute
                  right-2.5
                  top-1/2
                  -translate-y-1/2
                  h-8
                  w-8
                  rounded-full
                  bg-white
                  text-black
                  hover:bg-white/90
                  disabled:opacity-40
                  border-0
                "
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.aside>
    </>
  );
}

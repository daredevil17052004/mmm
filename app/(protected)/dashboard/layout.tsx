"use client"

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sidebar } from '../_components/sidebar';
import { ChatPane } from '../_components/ChatPane'

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  // Sidebar State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Chat Pane State
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);

  return (
    <div className="h-screen bg-background text-foreground flex flex-col lg:flex-row overflow-hidden">
      {/* Mobile Header */}
      <header className="lg:hidden h-14 border-b border-border bg-card flex items-center justify-between px-4 shrink-0 z-30">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsMobileSidebarOpen(true)}
          className="hover:bg-secondary"
        >
          <Menu className="h-5 w-5" />
        </Button>
        
        <div className="font-bold text-lg gradient-text">Creo</div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsMobileChatOpen(true)}
          className="hover:bg-secondary"
        >
          <MessageSquare className="h-5 w-5" />
        </Button>
      </header>

      {/* Main Layout Container */}
      <div className="flex-1 flex min-h-0 w-full">
        {/* Sidebar */}
        <Sidebar
          isCollapsed={isSidebarCollapsed}
          toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isMobileOpen={isMobileSidebarOpen}
          closeMobileMenu={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content */}
        <motion.main
          layout
          className="flex-1 min-w-0 h-full overflow-y-auto no-scrollbar bg-background"
        >
          <div className="h-full w-full p-4 lg:p-6">
            {children}
          </div>
        </motion.main>

        {/* Chat Pane */}
        <ChatPane
          isOpen={isChatOpen}
          toggleOpen={() => setIsChatOpen(!isChatOpen)}
          isMobileOpen={isMobileChatOpen}
          closeMobileChat={() => setIsMobileChatOpen(false)}
        />
      </div>
    </div>
  );
}

import { LayoutTemplate, SlidersHorizontal, Settings, Layers, Shapes, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export type SidebarTab = 'templates' | 'elements' | 'assets' | 'properties' | 'layers' | 'settings' | null;

interface ActivityBarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
}

export function ActivityBar({ activeTab, onTabChange }: ActivityBarProps) {
  const handleTabClick = (tab: SidebarTab) => {
    if (activeTab === tab) {
      onTabChange(null);
    } else {
      onTabChange(tab);
    }
  };

  const SidebarButton = ({ tab, icon: Icon, label }: { tab: SidebarTab; icon: any; label: string }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={`w-9 h-9 rounded-lg mb-2 transition-all duration-200 ${
            activeTab === tab 
              ? "bg-white text-black shadow-md shadow-white/10" 
              : "text-neutral-500 hover:text-white hover:bg-neutral-900"
          }`}
          onClick={() => handleTabClick(tab)}
        >
          <Icon className="h-5 w-5" strokeWidth={1.5} />
          <span className="sr-only">{label}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right" className="bg-neutral-900 text-white border-neutral-800 text-xs" sideOffset={5}>
        {label}
      </TooltipContent>
    </Tooltip>
  );

  return (
    <div className="w-[52px] bg-black border-r border-neutral-800 flex flex-col items-center py-4 z-20 h-full">
      <div className="flex-1 flex flex-col items-center w-full gap-1">
        <SidebarButton tab="templates" icon={LayoutTemplate} label="Templates" />
        <SidebarButton tab="elements" icon={Shapes} label="Elements" />
        <SidebarButton tab="assets" icon={ImageIcon} label="Assets" />
        <SidebarButton tab="properties" icon={SlidersHorizontal} label="Properties" />
      </div>

      <div className="flex flex-col items-center w-full gap-2 mt-auto pb-2">
        <Separator className="w-6 bg-neutral-800 mb-2" />
        <SidebarButton tab="settings" icon={Settings} label="Settings" />
      </div>
    </div>
  );
}
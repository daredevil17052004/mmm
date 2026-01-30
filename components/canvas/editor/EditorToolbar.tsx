import { useRef } from 'react';
import { 
  ZoomIn, ZoomOut, Hand, MousePointer2, 
  Undo2, Redo2, Download, FileCode, Image as ImageIcon,
  Layout, Upload, ChevronDown, ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { EditorTool } from '@/types/editor';

interface EditorToolbarProps {
  zoom: number;
  activeTool: EditorTool;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  onToolChange: (tool: EditorTool) => void;
  onUploadHtml: (content: string) => void;
  onExportPng: () => void;
  onExportHtml: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export function EditorToolbar({ 
  zoom, 
  activeTool, 
  onZoomIn, 
  onZoomOut, 
  onZoomFit, 
  onToolChange,
  onUploadHtml,
  onExportPng,
  onExportHtml,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: EditorToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ToolButton = ({ tool, icon: Icon, label, shortcut }: { tool: EditorTool; icon: React.ElementType; label: string; shortcut: string }) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className={`h-7 w-7 rounded-md transition-colors ${activeTool === tool ? 'bg-neutral-800 text-white shadow-sm' : 'text-neutral-500 hover:text-white hover:bg-neutral-800'}`}
          onClick={() => onToolChange(tool)}
        >
          <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Button>
      </TooltipTrigger>
      <TooltipContent className="bg-neutral-900 text-white border-neutral-800 text-xs">{label} ({shortcut})</TooltipContent>
    </Tooltip>
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/html') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        onUploadHtml(content);
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="relative flex items-center justify-between h-full px-3 w-full bg-black border-b border-neutral-800 select-none">
      
      {/* Left: Branding & File Info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 font-bold text-sm text-white">
          {/* <div className="w-7 h-7 bg-white rounded-lg flex items-center justify-center text-black shadow-sm">
            <Layout className="h-4 w-4" />
          </div> */}
          <span className="hidden md:inline-block tracking-tight text-2xl">Creo</span>
        </div>
        
        <Separator orientation="vertical" className="h-4 mx-1 bg-neutral-800" />
        
        <div className="flex flex-col justify-center">
            <input 
                className="bg-transparent text-xs font-medium text-neutral-300 focus:outline-none focus:text-white transition-colors w-32 placeholder:text-neutral-600"
                defaultValue="Untitled Project"
                placeholder="Name your file..."
            />
        </div>
      </div>

      {/* Center: Main Tools (Floating Island) - Centered Absolutely */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 bg-black p-0.5 rounded-lg border border-neutral-800 shadow-sm">
        <ToolButton tool="select" icon={MousePointer2} label="Select" shortcut="V" />
        <ToolButton tool="pan" icon={Hand} label="Pan" shortcut="H" />
      </div>

      {/* Right: Actions, History & Zoom */}
      <div className="flex items-center gap-3">
        {/* History Group */}
        <div className="flex items-center gap-0.5">
           <Tooltip>
             <TooltipTrigger asChild>
               <Button 
                 variant="ghost" 
                 size="icon" 
                 className="h-7 w-7 text-neutral-500 hover:text-white hover:bg-neutral-800 rounded-md disabled:opacity-30" 
                 disabled={!canUndo}
                 onClick={onUndo}
               >
                 <Undo2 className="h-3.5 w-3.5" />
               </Button>
             </TooltipTrigger>
             <TooltipContent className="bg-neutral-900 text-white border-neutral-800 text-xs">Undo</TooltipContent>
           </Tooltip>

           <Tooltip>
             <TooltipTrigger asChild>
               <Button 
                 variant="ghost" 
                 size="icon" 
                 className="h-7 w-7 text-neutral-500 hover:text-white hover:bg-neutral-800 rounded-md disabled:opacity-30" 
                 disabled={!canRedo}
                 onClick={onRedo}
               >
                 <Redo2 className="h-3.5 w-3.5" />
               </Button>
             </TooltipTrigger>
             <TooltipContent className="bg-neutral-900 text-white border-neutral-800 text-xs">Redo</TooltipContent>
           </Tooltip>
        </div>

        <Separator orientation="vertical" className="h-4 bg-neutral-800" />

        {/* Zoom Group */}
        <div className="flex items-center gap-1 bg-black rounded-lg p-0.5 border border-neutral-800">
          <Button variant="ghost" size="icon" className="h-6 w-6 text-neutral-500 hover:text-white hover:bg-neutral-800 rounded" onClick={onZoomOut}>
            <ZoomOut className="h-3 w-3" />
          </Button>
          <span className="text-[10px] font-medium w-8 text-center text-neutral-300 tabular-nums select-none cursor-pointer hover:text-white" onClick={onZoomFit}>
            {Math.round(zoom * 100)}%
          </span>
          <Button variant="ghost" size="icon" className="h-6 w-6 text-neutral-500 hover:text-white hover:bg-neutral-800 rounded" onClick={onZoomIn}>
            <ZoomIn className="h-3 w-3" />
          </Button>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="default" size="sm" className="h-7 gap-2 ml-2 shadow-sm bg-white hover:bg-neutral-200 text-black border-0 text-xs px-3 font-semibold">
              <Download className="h-3 w-3" />
              <span className="hidden lg:inline">Export</span>
              <ChevronDown className="h-3 w-3 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-neutral-900 border-neutral-800 text-neutral-200">
            <DropdownMenuItem onClick={onExportPng} className="gap-2 focus:bg-neutral-800 focus:text-white cursor-pointer text-xs">
              <ImageIcon className="h-3.5 w-3.5" />
              Export as PNG
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportHtml} className="gap-2 focus:bg-neutral-800 focus:text-white cursor-pointer text-xs">
              <FileCode className="h-3.5 w-3.5" />
              Export as HTML
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-7 w-7 text-neutral-500 hover:text-white hover:bg-neutral-800"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent className="bg-neutral-900 text-white border-neutral-800 text-xs">Upload HTML</TooltipContent>
        </Tooltip>
        <input
          ref={fileInputRef}
          type="file"
          accept=".html,.htm"
          className="hidden"
          onChange={handleFileUpload}
        />
      </div>
    </div>
  );
}
import { useRef } from 'react';
import { FileText, Plus, FolderOpen, Layout, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { DESIGN_TEMPLATES, DesignTemplate } from '@/types/editor';

interface TemplateSidebarProps {
  onSelectTemplate: (template: DesignTemplate) => void;
  onImportHtml: (content: string) => void;
  onNewDesign: () => void;
  selectedTemplateId?: string;
}

export function TemplateSidebar({ onSelectTemplate, onImportHtml, onNewDesign, selectedTemplateId }: TemplateSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && (file.type === 'text/html' || file.name.endsWith('.html') || file.name.endsWith('.htm'))) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        onImportHtml(content);
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full bg-black flex flex-col h-full border-r border-neutral-800 text-white">
      <div className="p-4 border-b border-neutral-800">
        <div className="flex items-center gap-2 mb-3">
          <Layout className="h-4 w-4 text-white" />
          <span className="font-semibold text-sm">Templates</span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white text-xs"
            onClick={onNewDesign}
          >
            <Plus className="h-3.5 w-3.5" />
            New
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white text-xs"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Import
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".html,.htm"
          className="hidden"
          onChange={handleFileUpload}
        />
      </div>

      <ScrollArea className="flex-1 bg-black">

        <Separator className="mx-4 bg-neutral-800" />

      </ScrollArea>
    </div>
  );
}
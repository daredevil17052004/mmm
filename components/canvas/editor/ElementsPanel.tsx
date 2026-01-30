import { Type, Square, Circle, Minus, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface ElementsPanelProps {
  onAddText: () => void;
  onAddShape: (type: 'rectangle' | 'circle' | 'line') => void;
}

export function ElementsPanel({ onAddText, onAddShape }: ElementsPanelProps) {
  return (
    <div className="w-full bg-black flex flex-col h-full border-r border-neutral-800 text-white">
      <div className="p-4 border-b border-neutral-800">
        <h3 className="font-semibold text-sm">Add Elements</h3>
      </div>

      <Tabs defaultValue="all" className="w-full flex-1 flex flex-col">
        <div className="px-4 py-2 border-b border-neutral-800">
           <TabsList className="w-full grid grid-cols-2 bg-neutral-900 p-1">
             <TabsTrigger value="all" className="text-xs data-[state=active]:bg-black data-[state=active]:text-white text-neutral-500">All</TabsTrigger>
             <TabsTrigger value="shapes" className="text-xs data-[state=active]:bg-black data-[state=active]:text-white text-neutral-500">Shapes</TabsTrigger>
           </TabsList>
        </div>

        <ScrollArea className="flex-1 bg-black">
          <div className="p-4 space-y-6">
            
            <TabsContent value="all" className="mt-0 space-y-6">
               {/* Typography Section */}
               <div>
                  <div className="text-[10px] font-bold text-neutral-500 mb-3 uppercase tracking-wider">
                    Typography
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start gap-3 h-12 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white"
                    onClick={onAddText}
                  >
                    <div className="bg-neutral-800 p-2 rounded text-neutral-300">
                      <Type className="h-4 w-4" />
                    </div>
                    <div className="flex flex-col items-start">
                      <span className="text-sm font-medium text-neutral-200">Add Heading</span>
                    </div>
                  </Button>
               </div>

               <Separator className="bg-neutral-800" />

               {/* Shapes Section */}
               <div>
                  <div className="text-[10px] font-bold text-neutral-500 mb-3 uppercase tracking-wider">
                    Basic Shapes
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="h-20 flex flex-col gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white" onClick={() => onAddShape('rectangle')}>
                      <Square className="h-6 w-6 text-neutral-400" />
                      <span className="text-xs text-neutral-300">Rectangle</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white" onClick={() => onAddShape('circle')}>
                      <Circle className="h-6 w-6 text-neutral-400" />
                      <span className="text-xs text-neutral-300">Circle</span>
                    </Button>
                    <Button variant="outline" className="h-20 flex flex-col gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white" onClick={() => onAddShape('line')}>
                      <Minus className="h-6 w-6 text-neutral-400" />
                      <span className="text-xs text-neutral-300">Line</span>
                    </Button>
                  </div>
               </div>
            </TabsContent>

            <TabsContent value="shapes" className="mt-0">
               <div>
                  <div className="text-[10px] font-bold text-neutral-500 mb-3 uppercase tracking-wider">
                    Shapes Library
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="outline" className="h-24 flex flex-col gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white" onClick={() => onAddShape('rectangle')}>
                      <div className="w-8 h-6 bg-current opacity-20 rounded-sm" />
                      <span className="text-xs text-neutral-300">Rectangle</span>
                    </Button>
                    <Button variant="outline" className="h-24 flex flex-col gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white" onClick={() => onAddShape('circle')}>
                      <div className="w-8 h-8 bg-current opacity-20 rounded-full" />
                      <span className="text-xs text-neutral-300">Circle</span>
                    </Button>
                    <Button variant="outline" className="h-24 flex flex-col gap-2 border-neutral-800 bg-neutral-900 hover:bg-neutral-800 hover:text-white" onClick={() => onAddShape('line')}>
                      <div className="w-8 h-0.5 bg-current opacity-20" />
                      <span className="text-xs text-neutral-300">Line</span>
                    </Button>
                  </div>
               </div>
            </TabsContent>

          </div>
        </ScrollArea>
      </Tabs>
    </div>
  );
}
// import { useState, useEffect } from 'react';
// import { 
//   Type, Palette, Box, Layers, AlignLeft, AlignCenter, AlignRight, AlignJustify, 
//   Bold, Italic, Underline,
//   BringToFront, SendToBack, ArrowUp, ArrowDown,
//   Percent, MoreHorizontal
// } from 'lucide-react';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Slider } from '@/components/ui/slider';
// import { Button } from '@/components/ui/button';
// import { ScrollArea } from '@/components/ui/scroll-area';
// import { Separator } from '@/components/ui/separator';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
// import { SelectedElement, FONT_OPTIONS } from '@/types/editor';

// interface PropertiesPanelProps {
//   selectedElement: SelectedElement | null;
//   onStyleChange: (property: string, value: string) => void;
//   onZIndexChange?: (action: 'front' | 'back' | 'forward' | 'backward') => void;
// }

// function parseColorToHex(color: string): string {
//   if (color.startsWith('#')) return color;
//   if (color.startsWith('rgb')) {
//     const match = color.match(/\d+/g);
//     if (match && match.length >= 3) {
//       const r = parseInt(match[0]).toString(16).padStart(2, '0');
//       const g = parseInt(match[1]).toString(16).padStart(2, '0');
//       const b = parseInt(match[2]).toString(16).padStart(2, '0');
//       return `#${r}${g}${b}`;
//     }
//   }
//   return '#000000';
// }

// function parseSize(value: string): number {
//   return parseFloat(value) || 0;
// }

// export function PropertiesPanel({ selectedElement, onStyleChange, onZIndexChange }: PropertiesPanelProps) {
//   const [styles, setStyles] = useState({
//     fontSize: 16,
//     fontWeight: '400',
//     fontFamily: 'Inter',
//     fontStyle: 'normal',
//     textDecoration: 'none',
//     color: '#000000',
//     backgroundColor: '#ffffff',
//     textAlign: 'left',
//     lineHeight: 1.5,
//     letterSpacing: 0,
//     padding: 0,
//     borderRadius: 0,
//     opacity: 1, 
//   });

//   useEffect(() => {
//     if (selectedElement?.computedStyles) {
//       const cs = selectedElement.computedStyles;
//       setStyles({
//         fontSize: parseSize(cs.fontSize),
//         fontWeight: cs.fontWeight || '400',
//         fontFamily: cs.fontFamily ? cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim() : 'Inter',
//         fontStyle: cs.fontStyle || 'normal',
//         textDecoration: cs.textDecoration || 'none',
//         color: parseColorToHex(cs.color),
//         backgroundColor: cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? '#ffffff' : parseColorToHex(cs.backgroundColor),
//         textAlign: cs.textAlign || 'left',
//         lineHeight: cs.lineHeight === 'normal' ? 1.5 : (parseFloat(cs.lineHeight) / parseSize(cs.fontSize)) || 1.5,
//         letterSpacing: parseSize(cs.letterSpacing),
//         padding: parseSize(cs.padding),
//         borderRadius: parseSize(cs.borderRadius),
//         opacity: parseFloat(cs.opacity) || 1, 
//       });
//     }
//   }, [selectedElement]);

//   const handleStyleChange = (property: keyof typeof styles, value: any, cssValue: string, cssProperty?: string) => {
//     setStyles(prev => ({ ...prev, [property]: value }));
//     const cssProp = cssProperty || property.replace(/([A-Z])/g, '-$1').toLowerCase();
//     onStyleChange(cssProp, cssValue);
//   };

//   const toggleBold = () => {
//     const currentWeight = styles.fontWeight === 'bold' ? 700 : parseInt(String(styles.fontWeight));
//     const isBold = !isNaN(currentWeight) && currentWeight >= 700;
//     const newWeight = isBold ? '400' : '700';
//     handleStyleChange('fontWeight', newWeight, newWeight, 'font-weight');
//   };

//   const toggleItalic = () => {
//     const isItalic = styles.fontStyle === 'italic';
//     const newStyle = isItalic ? 'normal' : 'italic';
//     handleStyleChange('fontStyle', newStyle, newStyle, 'font-style');
//   };

//   const toggleUnderline = () => {
//     const isUnderline = styles.textDecoration.includes('underline');
//     const newDeco = isUnderline ? 'none' : 'underline';
//     handleStyleChange('textDecoration', newDeco, newDeco, 'text-decoration');
//   };

//   if (!selectedElement) {
//     return (
//       <div className="w-full bg-black flex flex-col h-full border-l border-neutral-800">
//         <div className="p-4 border-b border-neutral-800">
//           <h3 className="font-semibold text-sm text-white">Properties</h3>
//         </div>
//         <div className="flex-1 flex items-center justify-center p-4">
//           <div className="text-center text-neutral-600">
//             <Box className="h-10 w-10 mx-auto mb-3 opacity-20" />
//             <p className="text-xs">No element selected</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const displayLineHeight = typeof styles.lineHeight === 'number' 
//     ? styles.lineHeight.toFixed(2) 
//     : parseFloat(String(styles.lineHeight)).toFixed(2) || '1.50';

//   return (
//     <div className="w-full bg-black flex flex-col h-full border-l border-neutral-800 text-white">
//       <div className="p-4 border-b border-neutral-800">
//         <div className="flex items-center justify-between">
//           <h3 className="font-semibold text-sm">Properties</h3>
//           <div className="flex items-center gap-2">
//             <span className="text-[10px] text-neutral-500 bg-neutral-900 px-1.5 py-0.5 rounded font-mono border border-neutral-800">
//                 &lt;{selectedElement.tagName.toLowerCase()}&gt;
//             </span>
//             <Button variant="ghost" size="icon" className="h-6 w-6 text-neutral-500 hover:text-white">
//                 <MoreHorizontal className="h-3 w-3" />
//             </Button>
//           </div>
//         </div>
//       </div>

//       <ScrollArea className="flex-1">
//         <Tabs defaultValue="style" className="w-full">
//           <TabsList className="w-full justify-start rounded-none border-b border-neutral-800 bg-transparent h-10 px-4">
//             <TabsTrigger value="style" className="gap-1.5 text-[10px] uppercase tracking-wider data-[state=active]:bg-neutral-900 data-[state=active]:text-white text-neutral-500 h-7">
//               <Palette className="h-3 w-3" />
//               Style
//             </TabsTrigger>
//             <TabsTrigger value="text" className="gap-1.5 text-[10px] uppercase tracking-wider data-[state=active]:bg-neutral-900 data-[state=active]:text-white text-neutral-500 h-7">
//               <Type className="h-3 w-3" />
//               Text
//             </TabsTrigger>
//             <TabsTrigger value="layout" className="gap-1.5 text-[10px] uppercase tracking-wider data-[state=active]:bg-neutral-900 data-[state=active]:text-white text-neutral-500 h-7">
//               <Layers className="h-3 w-3" />
//               Layout
//             </TabsTrigger>
//           </TabsList>

//           <TabsContent value="style" className="p-4 space-y-5 mt-0">
//             {/* Opacity */}
//             <div className="space-y-3">
//               <div className="flex justify-between items-center">
//                 <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Opacity</Label>
//                 <span className="text-[10px] text-neutral-400 font-mono">{Math.round(styles.opacity * 100)}%</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <Percent className="h-3.5 w-3.5 text-neutral-600" />
//                 <Slider
//                   value={[styles.opacity * 100]}
//                   onValueChange={([v]) => handleStyleChange('opacity', v / 100, String(v / 100), 'opacity')}
//                   max={100}
//                   step={1}
//                   className="w-full"
//                 />
//               </div>
//             </div>

//             <Separator className="bg-neutral-800" />

//             {/* Colors */}
//             <div className="space-y-3">
//               <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Colors</Label>
              
//               <div className="grid grid-cols-2 gap-3">
//                 <div className="space-y-1.5">
//                   <Label className="text-xs text-neutral-400">Background</Label>
//                   <div className="flex gap-2">
//                     <div 
//                       className="w-8 h-8 rounded border border-neutral-700 cursor-pointer shadow-sm relative overflow-hidden"
//                       style={{ backgroundColor: styles.backgroundColor }}
//                       onClick={() => document.getElementById('fill-color-input')?.click()}
//                     />
//                     <div className="relative flex-1">
//                       <Input
//                         id="fill-color-input"
//                         type="color"
//                         value={styles.backgroundColor}
//                         onChange={(e) => handleStyleChange('backgroundColor', e.target.value, e.target.value, 'background-color')}
//                         className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
//                       />
//                       <Input 
//                         value={styles.backgroundColor}
//                         readOnly
//                         className="w-full h-8 px-2 text-[10px] font-mono bg-neutral-900 border-neutral-800 text-neutral-300"
//                       />
//                     </div>
//                   </div>
//                 </div>
                
//                 <div className="space-y-1.5">
//                   <Label className="text-xs text-neutral-400">Fill</Label>
//                   <div className="flex gap-2">
//                     <div 
//                       className="w-8 h-8 rounded border border-neutral-700 cursor-pointer shadow-sm relative overflow-hidden"
//                       style={{ backgroundColor: styles.color }}
//                       onClick={() => document.getElementById('text-color-input')?.click()}
//                     />
//                     <div className="relative flex-1">
//                       <Input
//                         id="text-color-input"
//                         type="color"
//                         value={styles.color}
//                         onChange={(e) => handleStyleChange('color', e.target.value, e.target.value)}
//                         className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
//                       />
//                        <Input 
//                         value={styles.color}
//                         readOnly
//                         className="w-full h-8 px-2 text-[10px] font-mono bg-neutral-900 border-neutral-800 text-neutral-300"
//                       />
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <Separator className="bg-neutral-800" />

//             {/* Border Radius */}
//             <div className="space-y-3">
//               <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Corner Radius</Label>
//               <div className="space-y-2">
//                 <div className="flex justify-between items-center">
//                   <span className="text-[10px] text-neutral-400 font-mono">{styles.borderRadius}px</span>
//                 </div>
//                 <Slider
//                   value={[styles.borderRadius]}
//                   onValueChange={([v]) => handleStyleChange('borderRadius', v, `${v}px`, 'border-radius')}
//                   max={50}
//                   step={1}
//                   className="w-full"
//                 />
//               </div>
//             </div>

//             <Separator className="bg-neutral-800" />

//             {/* Padding */}
//             <div className="space-y-3">
//               <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Padding</Label>
//               <div className="space-y-2">
//                 <div className="flex justify-between items-center">
//                   <span className="text-[10px] text-neutral-400 font-mono">{styles.padding}px</span>
//                 </div>
//                 <Slider
//                   value={[styles.padding]}
//                   onValueChange={([v]) => handleStyleChange('padding', v, `${v}px`)}
//                   max={100}
//                   step={1}
//                   className="w-full"
//                 />
//               </div>
//             </div>
//           </TabsContent>

//           <TabsContent value="text" className="p-4 space-y-5 mt-0">
//             {selectedElement.isTextElement ? (
//               <>
//                 <div className="space-y-2">
//                   <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Font Family</Label>
//                   <Select
//                     value={styles.fontFamily}
//                     onValueChange={(v) => {
//                       const font = FONT_OPTIONS.find(f => f.name === v);
//                       if (font) handleStyleChange('fontFamily', font.family, font.family, 'font-family');
//                     }}
//                   >
//                     <SelectTrigger className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300">
//                       <SelectValue />
//                     </SelectTrigger>
//                     <SelectContent className="bg-neutral-900 border-neutral-800 text-neutral-300">
//                       {FONT_OPTIONS.map(font => (
//                         <SelectItem key={font.name} value={font.name}>
//                           <span style={{ fontFamily: font.family }}>{font.name}</span>
//                         </SelectItem>
//                       ))}
//                     </SelectContent>
//                   </Select>
//                 </div>

//                 <div className="grid grid-cols-2 gap-3">
//                   <div className="space-y-1.5">
//                     <Label className="text-xs text-neutral-400">Size</Label>
//                     <div className="flex items-center gap-1 relative">
//                       <Input
//                         type="number"
//                         value={styles.fontSize}
//                         onChange={(e) => handleStyleChange('fontSize', parseFloat(e.target.value), `${e.target.value}px`, 'font-size')}
//                         className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300 pr-6"
//                         min={8}
//                         max={200}
//                       />
//                       <span className="absolute right-2 text-[10px] text-neutral-500 pointer-events-none">px</span>
//                     </div>
//                   </div>
//                   <div className="space-y-1.5">
//                     <Label className="text-xs text-neutral-400">Weight</Label>
//                     <Select
//                       value={String(styles.fontWeight)}
//                       onValueChange={(v) => handleStyleChange('fontWeight', v, v, 'font-weight')}
//                     >
//                       <SelectTrigger className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300">
//                         <SelectValue />
//                       </SelectTrigger>
//                       <SelectContent className="bg-neutral-900 border-neutral-800 text-neutral-300">
//                         <SelectItem value="400">Regular</SelectItem>
//                         <SelectItem value="500">Medium</SelectItem>
//                         <SelectItem value="600">Semibold</SelectItem>
//                         <SelectItem value="700">Bold</SelectItem>
//                         <SelectItem value="800">Extra Bold</SelectItem>
//                       </SelectContent>
//                     </Select>
//                   </div>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Formatting</Label>
//                   <div className="flex gap-0.5 bg-neutral-900 border border-neutral-800 rounded-md p-0.5">
//                     <Button 
//                       variant={(parseInt(String(styles.fontWeight)) >= 700 || styles.fontWeight === 'bold') ? 'secondary' : 'ghost'} 
//                       size="icon" 
//                       className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
//                       onClick={toggleBold}
//                     >
//                       <Bold className="h-3.5 w-3.5" />
//                     </Button>
//                     <Button 
//                       variant={styles.fontStyle === 'italic' ? 'secondary' : 'ghost'} 
//                       size="icon" 
//                       className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
//                       onClick={toggleItalic}
//                     >
//                       <Italic className="h-3.5 w-3.5" />
//                     </Button>
//                     <Button 
//                       variant={styles.textDecoration.includes('underline') ? 'secondary' : 'ghost'} 
//                       size="icon" 
//                       className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
//                       onClick={toggleUnderline}
//                     >
//                       <Underline className="h-3.5 w-3.5" />
//                     </Button>
//                     <Separator orientation="vertical" className="h-4 mx-1 bg-neutral-800 self-center" />
//                     <Button 
//                       variant={styles.textAlign === 'left' ? 'secondary' : 'ghost'} 
//                       size="icon" 
//                       className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
//                       onClick={() => handleStyleChange('textAlign', 'left', 'left', 'text-align')}
//                     >
//                       <AlignLeft className="h-3.5 w-3.5" />
//                     </Button>
//                     <Button 
//                       variant={styles.textAlign === 'center' ? 'secondary' : 'ghost'} 
//                       size="icon" 
//                       className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
//                       onClick={() => handleStyleChange('textAlign', 'center', 'center', 'text-align')}
//                     >
//                       <AlignCenter className="h-3.5 w-3.5" />
//                     </Button>
//                     <Button 
//                       variant={styles.textAlign === 'right' ? 'secondary' : 'ghost'} 
//                       size="icon" 
//                       className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
//                       onClick={() => handleStyleChange('textAlign', 'right', 'right', 'text-align')}
//                     >
//                       <AlignRight className="h-3.5 w-3.5" />
//                     </Button>
//                   </div>
//                 </div>

//                 <Separator className="bg-neutral-800" />

//                 <div className="space-y-2">
//                   <div className="flex justify-between items-center">
//                     <Label className="text-xs text-neutral-400">Line Height</Label>
//                     <span className="text-[10px] text-neutral-400 font-mono">{displayLineHeight}</span>
//                   </div>
//                   <Slider
//                     value={[typeof styles.lineHeight === 'number' ? styles.lineHeight * 100 : 150]}
//                     onValueChange={([v]) => {
//                       const newVal = parseFloat((v / 100).toFixed(2));
//                       handleStyleChange('lineHeight', newVal, String(newVal), 'line-height');
//                     }}
//                     min={80}
//                     max={300}
//                     step={5}
//                     className="w-full"
//                   />
//                 </div>
//               </>
//             ) : (
//                <div className="flex flex-col items-center justify-center py-8 text-neutral-600 text-xs text-center">
//                  <Type className="h-8 w-8 mb-2 opacity-20" />
//                  <p>Text properties not available<br/>for this element.</p>
//                </div>
//             )}
//           </TabsContent>

//           <TabsContent value="layout" className="p-4 space-y-5 mt-0">
//             {/* Layer Order Controls */}
//             {onZIndexChange && (
//               <div className="space-y-3">
//                 <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Layer Order</Label>
//                 <div className="flex gap-1 justify-center bg-neutral-900 p-1 rounded-lg border border-neutral-800">
//                    <Tooltip>
//                      <TooltipTrigger asChild>
//                        <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('front')}>
//                          <BringToFront className="h-3.5 w-3.5" />
//                        </Button>
//                      </TooltipTrigger>
//                      <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Bring to Front</TooltipContent>
//                    </Tooltip>
                   
//                    <Tooltip>
//                      <TooltipTrigger asChild>
//                        <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('forward')}>
//                          <ArrowUp className="h-3.5 w-3.5" />
//                        </Button>
//                      </TooltipTrigger>
//                      <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Bring Forward</TooltipContent>
//                    </Tooltip>

//                    <Tooltip>
//                      <TooltipTrigger asChild>
//                        <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('backward')}>
//                          <ArrowDown className="h-3.5 w-3.5" />
//                        </Button>
//                      </TooltipTrigger>
//                      <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Send Backward</TooltipContent>
//                    </Tooltip>

//                    <Tooltip>
//                      <TooltipTrigger asChild>
//                        <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('back')}>
//                          <SendToBack className="h-3.5 w-3.5" />
//                        </Button>
//                      </TooltipTrigger>
//                      <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Send to Back</TooltipContent>
//                    </Tooltip>
//                 </div>
//               </div>
//             )}

//             <Separator className="bg-neutral-800" />

//             <div className="space-y-3">
//               <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Transform</Label>
//               <div className="grid grid-cols-2 gap-2">
//                 <div className="flex items-center gap-2">
//                   <span className="text-[10px] text-neutral-500 w-3">X</span>
//                   <Input type="number" value={Math.round(selectedElement.bounds.x)} className="h-7 bg-neutral-900 border-neutral-800 text-xs text-neutral-300" readOnly />
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <span className="text-[10px] text-neutral-500 w-3">Y</span>
//                   <Input type="number" value={Math.round(selectedElement.bounds.y)} className="h-7 bg-neutral-900 border-neutral-800 text-xs text-neutral-300" readOnly />
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <span className="text-[10px] text-neutral-500 w-3">W</span>
//                   <Input type="number" value={Math.round(selectedElement.bounds.width)} className="h-7 bg-neutral-900 border-neutral-800 text-xs text-neutral-300" readOnly />
//                 </div>
//                 <div className="flex items-center gap-2">
//                   <span className="text-[10px] text-neutral-500 w-3">H</span>
//                   <Input type="number" value={Math.round(selectedElement.bounds.height)} className="h-7 bg-neutral-900 border-neutral-800 text-xs text-neutral-300" readOnly />
//                 </div>
//               </div>
//             </div>
//           </TabsContent>
//         </Tabs>
//       </ScrollArea>
//     </div>
//   );
// }


import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Type, Palette, Box, Layers, AlignLeft, AlignCenter, AlignRight, AlignJustify, 
  Bold, Italic, Underline,
  BringToFront, SendToBack, ArrowUp, ArrowDown,
  Percent, MoreHorizontal, Plus, Minus
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { SelectedElement, FONT_OPTIONS } from '@/types/editor';

interface PropertiesPanelProps {
  selectedElement: SelectedElement | null;
  onStyleChange: (property: string, value: string) => void;
  onZIndexChange?: (action: 'front' | 'back' | 'forward' | 'backward') => void;
}

function parseColorToHex(color: string): string {
  if (color.startsWith('#')) return color;
  if (color.startsWith('rgb')) {
    const match = color.match(/\d+/g);
    if (match && match.length >= 3) {
      const r = parseInt(match[0]).toString(16).padStart(2, '0');
      const g = parseInt(match[1]).toString(16).padStart(2, '0');
      const b = parseInt(match[2]).toString(16).padStart(2, '0');
      return `#${r}${g}${b}`;
    }
  }
  return '#000000';
}

function parseSize(value: string): number {
  return parseFloat(value) || 0;
}

export function PropertiesPanel({ selectedElement, onStyleChange, onZIndexChange }: PropertiesPanelProps) {
  const [styles, setStyles] = useState({
    fontSize: 16,
    fontWeight: '400',
    fontFamily: 'Inter',
    fontStyle: 'normal',
    textDecoration: 'none',
    color: '#000000',
    backgroundColor: '#ffffff',
    textAlign: 'left',
    lineHeight: 1.5,
    letterSpacing: 0,
    padding: 0,
    borderRadius: 0,
    opacity: 1, 
  });

  // NEW: Track live dimensions separately for instant UI feedback
  const [liveDimensions, setLiveDimensions] = useState({ width: 0, height: 0 });
  const updateTimerRef = useRef<NodeJS.Timeout | null>(null);

  // NEW: Update live dimensions immediately when bounds change
  useEffect(() => {
    if (selectedElement?.bounds) {
      setLiveDimensions({
        width: Math.round(selectedElement.bounds.width),
        height: Math.round(selectedElement.bounds.height),
      });
    }
  }, [selectedElement?.bounds]);

  useEffect(() => {
    if (selectedElement?.computedStyles) {
      const cs = selectedElement.computedStyles;
      setStyles({
        fontSize: parseSize(cs.fontSize),
        fontWeight: cs.fontWeight || '400',
        fontFamily: cs.fontFamily ? cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim() : 'Inter',
        fontStyle: cs.fontStyle || 'normal',
        textDecoration: cs.textDecoration || 'none',
        color: parseColorToHex(cs.color),
        backgroundColor: cs.backgroundColor === 'rgba(0, 0, 0, 0)' ? '#ffffff' : parseColorToHex(cs.backgroundColor),
        textAlign: cs.textAlign || 'left',
        lineHeight: cs.lineHeight === 'normal' ? 1.5 : (parseFloat(cs.lineHeight) / parseSize(cs.fontSize)) || 1.5,
        letterSpacing: parseSize(cs.letterSpacing),
        padding: parseSize(cs.padding),
        borderRadius: parseSize(cs.borderRadius),
        opacity: parseFloat(cs.opacity) || 1, 
      });
    }
  }, [selectedElement?.computedStyles]);

  const handleStyleChange = (property: keyof typeof styles, value: any, cssValue: string, cssProperty?: string) => {
    setStyles(prev => ({ ...prev, [property]: value }));
    const cssProp = cssProperty || property.replace(/([A-Z])/g, '-$1').toLowerCase();
    onStyleChange(cssProp, cssValue);
  };

  // NEW: Optimized size change with immediate local update + debounced apply
  const handleSizeChange = useCallback((dimension: 'width' | 'height', change: number) => {
    if (!selectedElement?.element) return;
    
    // Immediate UI update
    setLiveDimensions(prev => ({
      ...prev,
      [dimension]: Math.max(1, prev[dimension] + change)
    }));

    // Clear existing timer
    if (updateTimerRef.current) {
      clearTimeout(updateTimerRef.current);
    }

    // Debounced DOM update (but still fast at 50ms)
    updateTimerRef.current = setTimeout(() => {
      const doc = selectedElement.element.ownerDocument;
      const win = doc.defaultView || window;
      const computed = win.getComputedStyle(selectedElement.element);
      
      const currentVal = parseFloat(computed[dimension]) || 0;
      const newVal = Math.max(1, Math.round(currentVal + change));
      
      onStyleChange(dimension, `${newVal}px`);
    }, 50);
  }, [selectedElement, onStyleChange]);

  const handleSizeInputChange = useCallback((dimension: 'width' | 'height', value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num) && num > 0) {
      // Immediate UI update
      setLiveDimensions(prev => ({
        ...prev,
        [dimension]: num
      }));
      
      // Immediate DOM update for input changes
      onStyleChange(dimension, `${num}px`);
    }
  }, [onStyleChange]);

  // NEW: Rapid fire handler for holding down +/- buttons
  const handleRapidSizeChange = useCallback((dimension: 'width' | 'height', change: number) => {
    if (!selectedElement?.element) return;
    
    // Get fresh computed value each time
    const doc = selectedElement.element.ownerDocument;
    const win = doc.defaultView || window;
    const computed = win.getComputedStyle(selectedElement.element);
    const currentVal = parseFloat(computed[dimension]) || 0;
    
    const newVal = Math.max(1, Math.round(currentVal + change));
    
    // Update both UI and DOM immediately for rapid clicking
    setLiveDimensions(prev => ({
      ...prev,
      [dimension]: newVal
    }));
    
    onStyleChange(dimension, `${newVal}px`);
  }, [selectedElement, onStyleChange]);

  const toggleBold = () => {
    const currentWeight = styles.fontWeight === 'bold' ? 700 : parseInt(String(styles.fontWeight));
    const isBold = !isNaN(currentWeight) && currentWeight >= 700;
    const newWeight = isBold ? '400' : '700';
    handleStyleChange('fontWeight', newWeight, newWeight, 'font-weight');
  };

  const toggleItalic = () => {
    const isItalic = styles.fontStyle === 'italic';
    const newStyle = isItalic ? 'normal' : 'italic';
    handleStyleChange('fontStyle', newStyle, newStyle, 'font-style');
  };

  const toggleUnderline = () => {
    const isUnderline = styles.textDecoration.includes('underline');
    const newDeco = isUnderline ? 'none' : 'underline';
    handleStyleChange('textDecoration', newDeco, newDeco, 'text-decoration');
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (updateTimerRef.current) {
        clearTimeout(updateTimerRef.current);
      }
    };
  }, []);

  if (!selectedElement) {
    return (
      <div className="w-full bg-black flex flex-col h-full border-l border-neutral-800">
        <div className="p-4 border-b border-neutral-800">
          <h3 className="font-semibold text-sm text-white">Properties</h3>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="text-center text-neutral-600">
            <Box className="h-10 w-10 mx-auto mb-3 opacity-20" />
            <p className="text-xs">No element selected</p>
          </div>
        </div>
      </div>
    );
  }

  const displayLineHeight = typeof styles.lineHeight === 'number' 
    ? styles.lineHeight.toFixed(2) 
    : parseFloat(String(styles.lineHeight)).toFixed(2) || '1.50';

  return (
    <div className="w-full bg-black flex flex-col h-full border-l border-neutral-800 text-white">
      <div className="p-4 border-b border-neutral-800">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Properties</h3>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-neutral-500 bg-neutral-900 px-1.5 py-0.5 rounded font-mono border border-neutral-800">
                &lt;{selectedElement.tagName.toLowerCase()}&gt;
            </span>
            <Button variant="ghost" size="icon" className="h-6 w-6 text-neutral-500 hover:text-white">
                <MoreHorizontal className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <Tabs defaultValue="style" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-neutral-800 bg-transparent h-10 px-4">
            <TabsTrigger value="style" className="gap-1.5 text-[10px] uppercase tracking-wider data-[state=active]:bg-neutral-900 data-[state=active]:text-white text-neutral-500 h-7">
              <Palette className="h-3 w-3" />
              Style
            </TabsTrigger>
            <TabsTrigger value="text" className="gap-1.5 text-[10px] uppercase tracking-wider data-[state=active]:bg-neutral-900 data-[state=active]:text-white text-neutral-500 h-7">
              <Type className="h-3 w-3" />
              Text
            </TabsTrigger>
            <TabsTrigger value="layout" className="gap-1.5 text-[10px] uppercase tracking-wider data-[state=active]:bg-neutral-900 data-[state=active]:text-white text-neutral-500 h-7">
              <Layers className="h-3 w-3" />
              Layout
            </TabsTrigger>
          </TabsList>

          <TabsContent value="style" className="p-4 space-y-5 mt-0">
            {/* Opacity */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Opacity</Label>
                <span className="text-[10px] text-neutral-400 font-mono">{Math.round(styles.opacity * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Percent className="h-3.5 w-3.5 text-neutral-600" />
                <Slider
                  value={[styles.opacity * 100]}
                  onValueChange={([v]) => handleStyleChange('opacity', v / 100, String(v / 100), 'opacity')}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>

            <Separator className="bg-neutral-800" />

            {/* Colors */}
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Colors</Label>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">Fill</Label>
                  <div className="flex gap-2">
                    <div 
                      className="w-8 h-8 rounded border border-neutral-700 cursor-pointer shadow-sm relative overflow-hidden"
                      style={{ backgroundColor: styles.backgroundColor }}
                      onClick={() => document.getElementById('fill-color-input')?.click()}
                    />
                    <div className="relative flex-1">
                      <Input
                        id="fill-color-input"
                        type="color"
                        value={styles.backgroundColor}
                        onChange={(e) => handleStyleChange('backgroundColor', e.target.value, e.target.value, 'background-color')}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                      <Input 
                        value={styles.backgroundColor}
                        readOnly
                        className="w-full h-8 px-2 text-[10px] font-mono bg-neutral-900 border-neutral-800 text-neutral-300"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <Label className="text-xs text-neutral-400">Border</Label>
                  <div className="flex gap-2">
                    <div 
                      className="w-8 h-8 rounded border border-neutral-700 cursor-pointer shadow-sm relative overflow-hidden"
                      style={{ backgroundColor: styles.color }}
                      onClick={() => document.getElementById('text-color-input')?.click()}
                    />
                    <div className="relative flex-1">
                      <Input
                        id="text-color-input"
                        type="color"
                        value={styles.color}
                        onChange={(e) => handleStyleChange('color', e.target.value, e.target.value)}
                        className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                      />
                       <Input 
                        value={styles.color}
                        readOnly
                        className="w-full h-8 px-2 text-[10px] font-mono bg-neutral-900 border-neutral-800 text-neutral-300"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Separator className="bg-neutral-800" />

            {/* Border Radius */}
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Corner Radius</Label>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-neutral-400 font-mono">{styles.borderRadius}px</span>
                </div>
                <Slider
                  value={[styles.borderRadius]}
                  onValueChange={([v]) => handleStyleChange('borderRadius', v, `${v}px`, 'border-radius')}
                  max={50}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>

            <Separator className="bg-neutral-800" />

            {/* Padding */}
            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Padding</Label>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-neutral-400 font-mono">{styles.padding}px</span>
                </div>
                <Slider
                  value={[styles.padding]}
                  onValueChange={([v]) => handleStyleChange('padding', v, `${v}px`)}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="text" className="p-4 space-y-5 mt-0">
            {selectedElement.isTextElement ? (
              <>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Font Family</Label>
                  <Select
                    value={styles.fontFamily}
                    onValueChange={(v) => {
                      const font = FONT_OPTIONS.find(f => f.name === v);
                      if (font) handleStyleChange('fontFamily', font.family, font.family, 'font-family');
                    }}
                  >
                    <SelectTrigger className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-neutral-900 border-neutral-800 text-neutral-300">
                      {FONT_OPTIONS.map(font => (
                        <SelectItem key={font.name} value={font.name}>
                          <span style={{ fontFamily: font.family }}>{font.name}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-neutral-400">Size</Label>
                    <div className="flex items-center gap-1 relative">
                      <Input
                        type="number"
                        value={styles.fontSize}
                        onChange={(e) => handleStyleChange('fontSize', parseFloat(e.target.value), `${e.target.value}px`, 'font-size')}
                        className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300 pr-6"
                        min={8}
                        max={200}
                      />
                      <span className="absolute right-2 text-[10px] text-neutral-500 pointer-events-none">px</span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-neutral-400">Weight</Label>
                    <Select
                      value={String(styles.fontWeight)}
                      onValueChange={(v) => handleStyleChange('fontWeight', v, v, 'font-weight')}
                    >
                      <SelectTrigger className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-neutral-900 border-neutral-800 text-neutral-300">
                        <SelectItem value="400">Regular</SelectItem>
                        <SelectItem value="500">Medium</SelectItem>
                        <SelectItem value="600">Semibold</SelectItem>
                        <SelectItem value="700">Bold</SelectItem>
                        <SelectItem value="800">Extra Bold</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Formatting</Label>
                  <div className="flex gap-0.5 bg-neutral-900 border border-neutral-800 rounded-md p-0.5">
                    <Button 
                      variant={(parseInt(String(styles.fontWeight)) >= 700 || styles.fontWeight === 'bold') ? 'secondary' : 'ghost'} 
                      size="icon" 
                      className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
                      onClick={toggleBold}
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant={styles.fontStyle === 'italic' ? 'secondary' : 'ghost'} 
                      size="icon" 
                      className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
                      onClick={toggleItalic}
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant={styles.textDecoration.includes('underline') ? 'secondary' : 'ghost'} 
                      size="icon" 
                      className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
                      onClick={toggleUnderline}
                    >
                      <Underline className="h-3.5 w-3.5" />
                    </Button>
                    <Separator orientation="vertical" className="h-4 mx-1 bg-neutral-800 self-center" />
                    <Button 
                      variant={styles.textAlign === 'left' ? 'secondary' : 'ghost'} 
                      size="icon" 
                      className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
                      onClick={() => handleStyleChange('textAlign', 'left', 'left', 'text-align')}
                    >
                      <AlignLeft className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant={styles.textAlign === 'center' ? 'secondary' : 'ghost'} 
                      size="icon" 
                      className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
                      onClick={() => handleStyleChange('textAlign', 'center', 'center', 'text-align')}
                    >
                      <AlignCenter className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant={styles.textAlign === 'right' ? 'secondary' : 'ghost'} 
                      size="icon" 
                      className="h-7 w-7 flex-1 text-neutral-400 hover:text-white"
                      onClick={() => handleStyleChange('textAlign', 'right', 'right', 'text-align')}
                    >
                      <AlignRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <Separator className="bg-neutral-800" />

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs text-neutral-400">Line Height</Label>
                    <span className="text-[10px] text-neutral-400 font-mono">{displayLineHeight}</span>
                  </div>
                  <Slider
                    value={[typeof styles.lineHeight === 'number' ? styles.lineHeight * 100 : 150]}
                    onValueChange={([v]) => {
                      const newVal = parseFloat((v / 100).toFixed(2));
                      handleStyleChange('lineHeight', newVal, String(newVal), 'line-height');
                    }}
                    min={80}
                    max={300}
                    step={5}
                    className="w-full"
                  />
                </div>
              </>
            ) : (
               <div className="flex flex-col items-center justify-center py-8 text-neutral-600 text-xs text-center">
                 <Type className="h-8 w-8 mb-2 opacity-20" />
                 <p>Text properties not available<br/>for this element.</p>
               </div>
            )}
          </TabsContent>

          <TabsContent value="layout" className="p-4 space-y-5 mt-0">
            {/* Layer Order Controls */}
            {onZIndexChange && (
              <div className="space-y-3">
                <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Layer Order</Label>
                <div className="flex gap-1 justify-center bg-neutral-900 p-1 rounded-lg border border-neutral-800">
                   <Tooltip>
                     <TooltipTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('front')}>
                         <BringToFront className="h-3.5 w-3.5" />
                       </Button>
                     </TooltipTrigger>
                     <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Bring to Front</TooltipContent>
                   </Tooltip>
                   
                   <Tooltip>
                     <TooltipTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('forward')}>
                         <ArrowUp className="h-3.5 w-3.5" />
                       </Button>
                     </TooltipTrigger>
                     <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Bring Forward</TooltipContent>
                   </Tooltip>

                   <Tooltip>
                     <TooltipTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('backward')}>
                         <ArrowDown className="h-3.5 w-3.5" />
                       </Button>
                     </TooltipTrigger>
                     <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Send Backward</TooltipContent>
                   </Tooltip>

                   <Tooltip>
                     <TooltipTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-8 flex-1 text-neutral-400 hover:text-white" onClick={() => onZIndexChange('back')}>
                         <SendToBack className="h-3.5 w-3.5" />
                       </Button>
                     </TooltipTrigger>
                     <TooltipContent className="bg-neutral-900 text-white border-neutral-800">Send to Back</TooltipContent>
                   </Tooltip>
                </div>
              </div>
            )}

            <Separator className="bg-neutral-800" />

            <div className="space-y-3">
              <Label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Transform</Label>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-neutral-500 px-1">
                    <span>X</span>
                  </div>
                  <Input type="number" value={Math.round(selectedElement.bounds.x)} className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300" readOnly />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-neutral-500 px-1">
                    <span>Y</span>
                  </div>
                  <Input type="number" value={Math.round(selectedElement.bounds.y)} className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300" readOnly />
                </div>
                
                {/* OPTIMIZED WIDTH CONTROL - uses liveDimensions for instant feedback */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-neutral-500 px-1">
                    <span>Width</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 p-0"
                      onClick={() => handleRapidSizeChange('width', -10)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <Input 
                      type="number" 
                      value={liveDimensions.width} 
                      onChange={(e) => handleSizeInputChange('width', e.target.value)}
                      className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300 text-center px-1"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 p-0"
                      onClick={() => handleRapidSizeChange('width', 10)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                {/* OPTIMIZED HEIGHT CONTROL - uses liveDimensions for instant feedback */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-neutral-500 px-1">
                    <span>Height</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 p-0"
                      onClick={() => handleRapidSizeChange('height', -10)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <Input 
                      type="number" 
                      value={liveDimensions.height} 
                      onChange={(e) => handleSizeInputChange('height', e.target.value)}
                      className="h-8 bg-neutral-900 border-neutral-800 text-xs text-neutral-300 text-center px-1"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 p-0"
                      onClick={() => handleRapidSizeChange('height', 10)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </ScrollArea>
    </div>
  );
}
// import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
// import { SelectedElement, EditorTool, DragState as BaseDragState } from '@/types/editor';
// import { SelectionOverlay } from './SelectionOverlay';
// import { ElementContextMenu } from './ElementContextMenu';

// interface LocalDragState {
//   isDragging: boolean;
//   startX: number;
//   startY: number;
//   elementStartX: number;
//   elementStartY: number;
//   currentElement: HTMLElement | null;
// }

// interface CanvasProps {
//   htmlContent: string;
//   zoom: number;
//   activeTool: EditorTool;
//   selectedElement: SelectedElement | null;
//   isEditing: boolean;
//   onSelectElement: (element: HTMLElement | null, iframeDoc?: Document) => void;
//   onUpdateBounds: (bounds: { x: number; y: number; width: number; height: number }) => void;
//   onStartEditing: () => void;
//   onStopEditing: () => void;
//   onSetDragging: (isDragging: boolean) => void;
//   onContentChange: (content: string) => void;
// }

// export interface CanvasRef {
//   getIframe: () => HTMLIFrameElement | null;
//   getHtmlContent: () => string;
//   addElement: (type: 'text' | 'rectangle' | 'circle' | 'line' | 'image', payload?: string) => void;
//   changeZIndex: (action: 'front' | 'back' | 'forward' | 'backward') => void;
// }

// export const Canvas = forwardRef<CanvasRef, CanvasProps>(function Canvas({
//   htmlContent, 
//   zoom,
//   activeTool,
//   selectedElement,
//   isEditing,
//   onSelectElement,
//   onUpdateBounds,
//   onStartEditing,
//   onStopEditing,
//   onSetDragging,
//   onContentChange,
// }, ref) {
//   const iframeRef = useRef<HTMLIFrameElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const [iframeDoc, setIframeDoc] = useState<Document | null>(null);
//   const [iframeSize] = useState({ width: 1080, height: 1080 });
  
//   const [dragState, setDragState] = useState<LocalDragState>({
//     isDragging: false,
//     startX: 0,
//     startY: 0,
//     elementStartX: 0,
//     elementStartY: 0,
//     currentElement: null,
//   });

//   const getHtmlContent = useCallback(() => {
//     return iframeDoc?.documentElement?.outerHTML || '';
//   }, [iframeDoc]);

//   const updateElementBounds = useCallback((element: HTMLElement) => {
//     if (!iframeDoc) return;
//     const elementRect = element.getBoundingClientRect();
//     const bodyRect = iframeDoc.body.getBoundingClientRect();
//     const x = elementRect.left - bodyRect.left;
//     const y = elementRect.top - bodyRect.top;
//     const width = elementRect.width;
//     const height = elementRect.height;
//     onUpdateBounds({ x, y, width, height });
//   }, [onUpdateBounds, iframeDoc]);

//   const executeChangeZIndex = useCallback((action: 'front' | 'back' | 'forward' | 'backward') => {
//     if (!selectedElement?.element || !iframeDoc) return;
//     const el = selectedElement.element;
    
//     const computedStyle = iframeDoc.defaultView?.getComputedStyle(el);
//     const zIndexStr = computedStyle?.zIndex;
//     let currentZ = 0;
//     if (zIndexStr && zIndexStr !== 'auto') currentZ = parseInt(zIndexStr, 10) || 0;
//     if (computedStyle?.position === 'static') el.style.position = 'relative';

//     const getSiblingZIndices = () => {
//       if (!el.parentNode) return [0];
//       return Array.from(el.parentNode.children).map(child => {
//         const style = iframeDoc.defaultView?.getComputedStyle(child as Element);
//         const z = style?.zIndex;
//         return (z && z !== 'auto' && !isNaN(parseInt(z))) ? parseInt(z) : 0;
//       });
//     };

//     let newZ = currentZ;
//     switch (action) {
//       case 'front': newZ = Math.max(...getSiblingZIndices()) + 1; break;
//       case 'back': newZ = Math.min(...getSiblingZIndices()) - 1; break;
//       case 'forward': newZ = currentZ + 1; break;
//       case 'backward': newZ = currentZ - 1; break;
//     }
//     el.style.zIndex = String(newZ);
//     onSelectElement(el, iframeDoc);
//     updateElementBounds(el);
//     onContentChange(getHtmlContent());
//   }, [selectedElement, iframeDoc, onSelectElement, onContentChange, getHtmlContent, updateElementBounds]);

//   useImperativeHandle(ref, () => ({
//     getIframe: () => iframeRef.current,
//     getHtmlContent,
//     addElement: (type, payload) => {
//       if (!iframeDoc) return;
//       const { width, height } = iframeSize;
//       const x = width / 2 - 50; 
//       const y = height / 2 - 50;
      
//       let newElement: HTMLElement;
//       const baseStyles = `
//         position: absolute;
//         left: ${x}px;
//         top: ${y}px;
//         cursor: move;
//         user-select: none;
//         z-index: 99;
//         pointer-events: auto; 
//       `;

//       if (type === 'text') {
//         const textEl = iframeDoc.createElement('div');
//         textEl.textContent = 'Double-click to edit';
//         textEl.style.cssText = baseStyles + `
//           font-size: 24px;
//           font-family: 'Inter', sans-serif;
//           color: #000000;
//           padding: 8px 16px;
//           z-index: 100;
//           white-space: nowrap;
//         `;
//         textEl.setAttribute('data-editable', 'true');
//         textEl.setAttribute('data-type', 'text');
//         newElement = textEl;
//       } else if (type === 'image' && payload) {
//         const imgEl = iframeDoc.createElement('img');
//         imgEl.src = payload;
//         imgEl.style.cssText = baseStyles + `width: 200px; height: auto;`;
//         imgEl.setAttribute('data-type', 'image');
//         newElement = imgEl;
//       } else {
//         const shapeEl = iframeDoc.createElement('div');
//         if (type === 'rectangle') {
//           shapeEl.style.cssText = baseStyles + `width: 150px; height: 100px; background-color: #8b5cf6;`;
//         } else if (type === 'circle') {
//           shapeEl.style.cssText = baseStyles + `width: 120px; height: 120px; background-color: #14b8a6; border-radius: 50%;`;
//         } else if (type === 'line') {
//           shapeEl.style.cssText = baseStyles + `width: 200px; height: 4px; background-color: #000000; transform-origin: left center;`;
//         }
//         shapeEl.setAttribute('data-shape', type);
//         newElement = shapeEl;
//       }
      
//       const container = iframeDoc.querySelector('.poster-container') || iframeDoc.body;
//       container.appendChild(newElement);
//       onSelectElement(newElement, iframeDoc);
//       updateElementBounds(newElement);
//       onContentChange(getHtmlContent());
//     },
//     changeZIndex: executeChangeZIndex
//   }));

//   useEffect(() => {
//     if (!iframeRef.current || !htmlContent) return;
//     const iframe = iframeRef.current;
//     const doc = iframe.contentDocument || iframe.contentWindow?.document;
//     if (!doc) return;
//     doc.open();
//     doc.write(htmlContent);
//     doc.close();
//     setTimeout(() => {
//       if (doc.documentElement) doc.documentElement.style.cssText = 'width: 1080px; height: 1080px; margin: 0; padding: 0; overflow: hidden;';
//       if (doc.body) doc.body.style.cssText = 'width: 1080px; height: 1080px; margin: 0; padding: 0; overflow: hidden; position: relative;';
//     }, 100);
//     setIframeDoc(doc);
//   }, [htmlContent]);

//   useEffect(() => {
//     if (!iframeDoc) return;

//     const handleMouseDown = (e: MouseEvent) => {
//       const target = e.target as HTMLElement;
//       if (activeTool === 'select' && target !== iframeDoc.body && target !== iframeDoc.documentElement) {
        
//         const computedStyle = iframeDoc.defaultView?.getComputedStyle(target);
//         const position = computedStyle?.position;
//         const isStatic = position === 'static' || position === 'relative';
        
//         if (isStatic && !target.hasAttribute('data-made-absolute')) {
//           const rectBefore = target.getBoundingClientRect();
//           let offsetParent = target.offsetParent as HTMLElement;
//           if (!offsetParent || offsetParent.tagName === 'HTML') offsetParent = iframeDoc.body;
//           const parentRect = offsetParent.getBoundingClientRect();
//           const parentStyle = iframeDoc.defaultView?.getComputedStyle(offsetParent);
//           const parentBorderLeft = parseFloat(parentStyle?.borderLeftWidth || '0');
//           const parentBorderTop = parseFloat(parentStyle?.borderTopWidth || '0');

//           const exactLeft = rectBefore.left - parentRect.left - parentBorderLeft;
//           const exactTop = rectBefore.top - parentRect.top - parentBorderTop;

//           const originalWidth = rectBefore.width;
//           const originalHeight = rectBefore.height;
          
//           const placeholder = iframeDoc.createElement('div');
//           placeholder.style.cssText = `
//             width: ${originalWidth}px;
//             height: ${originalHeight}px;
//             margin: ${computedStyle?.marginTop} ${computedStyle?.marginRight} ${computedStyle?.marginBottom} ${computedStyle?.marginLeft};
//             display: ${computedStyle?.display === 'inline' ? 'inline-block' : computedStyle?.display};
//             visibility: hidden;
//             pointer-events: none;
//           `;
//           placeholder.setAttribute('data-placeholder', 'true');
//           target.parentNode?.insertBefore(placeholder, target);
          
//           target.style.position = 'absolute';
//           target.style.margin = '0';
//           target.style.transform = 'none';
//           target.style.width = `${originalWidth}px`;
//           target.style.height = `${originalHeight}px`;
//           target.style.left = `${exactLeft}px`;
//           target.style.top = `${exactTop}px`;
//           target.setAttribute('data-made-absolute', 'true');
//         }
        
//         // --- DRAGGING LOGIC ---
//         // 1. Try to read style directly
//         let currentLeft = parseFloat(target.style.left);
//         let currentTop = parseFloat(target.style.top);

//         // 2. If style is missing or invalid (NaN), calculate from rect immediately
//         if (isNaN(currentLeft) || isNaN(currentTop)) {
//           const rect = target.getBoundingClientRect();
//           const parent = target.offsetParent || iframeDoc.body;
//           const parentRect = parent.getBoundingClientRect();
//           const parentStyle = iframeDoc.defaultView?.getComputedStyle(parent);
          
//           currentLeft = rect.left - parentRect.left - parseFloat(parentStyle?.borderLeftWidth || '0');
//           currentTop = rect.top - parentRect.top - parseFloat(parentStyle?.borderTopWidth || '0');
          
//           // Force apply it so the style matches the visual position
//           target.style.left = `${currentLeft}px`;
//           target.style.top = `${currentTop}px`;
//         }
        
//         setDragState({
//           isDragging: true,
//           startX: e.clientX,
//           startY: e.clientY,
//           elementStartX: currentLeft,
//           elementStartY: currentTop,
//           currentElement: target,
//         });
        
//         onSetDragging(true);
//         onSelectElement(target, iframeDoc); 
//         updateElementBounds(target);
//         e.preventDefault();
//       }
//     };

//     const handleMouseMove = (e: MouseEvent) => {
//       if (!dragState.isDragging || !dragState.currentElement) return;
      
//       const deltaX = e.clientX - dragState.startX;
//       const deltaY = e.clientY - dragState.startY;
      
//       const newLeft = dragState.elementStartX + deltaX;
//       const newTop = dragState.elementStartY + deltaY;

//       dragState.currentElement.style.left = `${newLeft}px`;
//       dragState.currentElement.style.top = `${newTop}px`;
      
//       updateElementBounds(dragState.currentElement);
//     };

//     const handleMouseUp = () => {
//       if (dragState.isDragging) {
//         setDragState(prev => ({ ...prev, isDragging: false, currentElement: null }));
//         onSetDragging(false);
//         onContentChange(getHtmlContent());
//       }
//     };

//     const handleClick = (e: MouseEvent) => {
//       if (activeTool !== 'select') return;
//       e.preventDefault();
//       e.stopPropagation();
//       const target = e.target as HTMLElement;
//       if (target === iframeDoc.body || target === iframeDoc.documentElement) {
//         onSelectElement(null);
//       } else if (!dragState.isDragging) {
//         onSelectElement(target, iframeDoc);
//         updateElementBounds(target);
//       }
//     };

//     const handleDoubleClick = (e: MouseEvent) => {
//       e.preventDefault();
//       const target = e.target as HTMLElement;
//       const isText = target.getAttribute('data-type') === 'text' || 
//                      (!target.getAttribute('data-shape') && !target.getAttribute('data-type') && target.textContent);
      
//       if (isText && target.tagName !== 'IMG') {
//         target.contentEditable = 'true';
//         target.focus();
//         onStartEditing();
//       }
//     };

//     const handleBlur = (e: FocusEvent) => {
//       const target = e.target as HTMLElement;
//       if (target.contentEditable === 'true') {
//         target.contentEditable = 'false';
//         onStopEditing();
//         onContentChange(getHtmlContent());
//       }
//     };

//     const handleKeyDown = (e: KeyboardEvent) => {
//       if (e.key === 'Escape' && isEditing) {
//         const target = e.target as HTMLElement;
//         target.contentEditable = 'false';
//         onStopEditing();
//       }
//       if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElement && !isEditing) {
//         selectedElement.element.remove();
//         onSelectElement(null);
//         onContentChange(getHtmlContent());
//       }
//     };

//     iframeDoc.addEventListener('mousedown', handleMouseDown);
//     iframeDoc.addEventListener('mousemove', handleMouseMove);
//     iframeDoc.addEventListener('mouseup', handleMouseUp);
//     iframeDoc.addEventListener('click', handleClick);
//     iframeDoc.addEventListener('dblclick', handleDoubleClick);
//     iframeDoc.addEventListener('blur', handleBlur, true);
//     iframeDoc.addEventListener('keydown', handleKeyDown);

//     const style = iframeDoc.createElement('style');
//     style.id = 'editor-styles';
//     style.textContent = `
//       html, body { width: 1080px !important; height: 1080px !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
//       * { box-sizing: border-box !important; cursor: ${activeTool === 'select' ? 'default' : activeTool === 'pan' ? 'grab' : 'default'} !important; }
//       *[data-shape]:hover, *[data-type="text"]:hover, img:hover { outline: 2px dashed #8b5cf6 !important; }
//       .selected { outline: 2px solid #8b5cf6 !important; }
//     `;
//     const oldStyle = iframeDoc.getElementById('editor-styles');
//     if (oldStyle) oldStyle.remove();
//     iframeDoc.head.appendChild(style);

//     return () => {
//       iframeDoc.removeEventListener('mousedown', handleMouseDown);
//       iframeDoc.removeEventListener('mousemove', handleMouseMove);
//       iframeDoc.removeEventListener('mouseup', handleMouseUp);
//       iframeDoc.removeEventListener('click', handleClick);
//       iframeDoc.removeEventListener('dblclick', handleDoubleClick);
//       iframeDoc.removeEventListener('blur', handleBlur, true);
//       iframeDoc.removeEventListener('keydown', handleKeyDown);
//     };
//   }, [iframeDoc, selectedElement, isEditing, activeTool, dragState, zoom, onSelectElement, onStartEditing, onStopEditing, onSetDragging, onContentChange, getHtmlContent, updateElementBounds]);

//   const handleCanvasClick = useCallback((e: React.MouseEvent) => {
//     if (e.target === containerRef.current) {
//       onSelectElement(null);
//     }
//   }, [onSelectElement]);

//   return (
//     <ElementContextMenu
//       onBringToFront={() => executeChangeZIndex('front')}
//       onSendToBack={() => executeChangeZIndex('back')}
//       onBringForward={() => executeChangeZIndex('forward')}
//       onSendBackward={() => executeChangeZIndex('backward')}
//       onSetTransparency={(o) => { if (selectedElement) { selectedElement.element.style.opacity = String(o); onContentChange(getHtmlContent()); }}}
//       onDelete={() => { selectedElement?.element.remove(); onSelectElement(null); onContentChange(getHtmlContent()); }}
//       onDuplicate={() => {
//         if (!selectedElement?.element || !iframeDoc) return;
//         const clone = selectedElement.element.cloneNode(true) as HTMLElement;
//         clone.style.left = `${parseFloat(clone.style.left || '0') + 20}px`;
//         clone.style.top = `${parseFloat(clone.style.top || '0') + 20}px`;
//         iframeDoc.querySelector('.poster-container')?.appendChild(clone);
//         onSelectElement(clone, iframeDoc);
//         updateElementBounds(clone);
//         onContentChange(getHtmlContent());
//       }}
//       disabled={!selectedElement}
//     >
//       <div ref={containerRef} className="flex-1 overflow-auto flex items-center justify-center p-8" style={{ backgroundColor: 'hsl(var(--background))', backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--muted-foreground) / 0.2) 1px, transparent 0)`, backgroundSize: '20px 20px', }} onClick={handleCanvasClick}>
//         <div className="relative bg-transparent shadow-2xl rounded-lg overflow-hidden" style={{ width: `${iframeSize.width * zoom}px`, height: `${iframeSize.height * zoom}px`, transition: dragState.isDragging ? 'none' : 'width 0.2s ease-out, height 0.2s ease-out', }}>
//           <div style={{ width: `${iframeSize.width}px`, height: `${iframeSize.height}px`, transform: `scale(${zoom})`, transformOrigin: 'top left', transition: dragState.isDragging ? 'none' : 'transform 0.2s ease-out', position: 'relative', }}>
//             {htmlContent ? (
//               <>
//                 <iframe ref={iframeRef} className="border-0 block" width={iframeSize.width} height={iframeSize.height} style={{ width: iframeSize.width, height: iframeSize.height, pointerEvents: 'auto', display: 'block' }} title="Design Canvas" />
//                 {selectedElement && !isEditing && (
//                   <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999, }}>
//                     <SelectionOverlay bounds={selectedElement.bounds} zoom={1} />
//                   </div>
//                 )}
//               </>
//             ) : (
//               <div className="w-full h-full bg-card flex flex-col items-center justify-center text-muted-foreground rounded-lg border border-border shadow-sm">
//                 <div className="text-6xl mb-4 grayscale opacity-50">📄</div>
//                 <div className="text-lg font-medium mb-2 text-foreground">No design loaded</div>
//                 <div className="text-sm">Select a template or generate a poster (1080×1080)</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </ElementContextMenu>
//   );
// });


// import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
// import { SelectedElement, EditorTool, DragState as BaseDragState } from '@/types/editor';
// import { SelectionOverlay } from './SelectionOverlay';
// import { ElementContextMenu } from './ElementContextMenu';

// interface LocalDragState {
//   isDragging: boolean;
//   startX: number;
//   startY: number;
//   elementStartX: number;
//   elementStartY: number;
//   currentElement: HTMLElement | null;
//   // --- Resizing ---
//   isResizing?: boolean;
//   resizeDirection?: string | null;
//   elementStartWidth?: number;
//   elementStartHeight?: number;
// }

// interface CanvasProps {
//   htmlContent: string;
//   zoom: number;
//   activeTool: EditorTool;
//   selectedElement: SelectedElement | null;
//   isEditing: boolean;
//   onSelectElement: (element: HTMLElement | null, iframeDoc?: Document) => void;
//   onUpdateBounds: (bounds: { x: number; y: number; width: number; height: number }) => void;
//   onStartEditing: () => void;
//   onStopEditing: () => void;
//   onSetDragging: (isDragging: boolean) => void;
//   onContentChange: (content: string) => void;
// }

// export interface CanvasRef {
//   getIframe: () => HTMLIFrameElement | null;
//   getHtmlContent: () => string;
//   addElement: (type: 'text' | 'rectangle' | 'circle' | 'line' | 'image', payload?: string) => void;
//   changeZIndex: (action: 'front' | 'back' | 'forward' | 'backward') => void;
// }

// export const Canvas = forwardRef<CanvasRef, CanvasProps>(function Canvas({
//   htmlContent, 
//   zoom,
//   activeTool,
//   selectedElement,
//   isEditing,
//   onSelectElement,
//   onUpdateBounds,
//   onStartEditing,
//   onStopEditing,
//   onSetDragging,
//   onContentChange,
// }, ref) {
//   const iframeRef = useRef<HTMLIFrameElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const [iframeDoc, setIframeDoc] = useState<Document | null>(null);
//   const [iframeSize] = useState({ width: 1080, height: 1080 });
  
//   // NEW: Track observers for cleanup
//   const resizeObserverRef = useRef<ResizeObserver | null>(null);
//   const mutationObserverRef = useRef<MutationObserver | null>(null);
//   const rafRef = useRef<number | null>(null);
  
//   const [dragState, setDragState] = useState<LocalDragState>({
//     isDragging: false,
//     startX: 0,
//     startY: 0,
//     elementStartX: 0,
//     elementStartY: 0,
//     currentElement: null,
//     isResizing: false,
//     resizeDirection: null,
//     elementStartWidth: 0,
//     elementStartHeight: 0,
//   });

//   const getHtmlContent = useCallback(() => {
//     return iframeDoc?.documentElement?.outerHTML || '';
//   }, [iframeDoc]);

//   // NEW: Optimized bounds update with RAF
//   const updateElementBounds = useCallback((element: HTMLElement) => {
//     if (!iframeDoc) return;
    
//     // Cancel any pending update
//     if (rafRef.current) {
//       cancelAnimationFrame(rafRef.current);
//     }
    
//     rafRef.current = requestAnimationFrame(() => {
//       const elementRect = element.getBoundingClientRect();
//       const bodyRect = iframeDoc.body.getBoundingClientRect();
//       const x = elementRect.left - bodyRect.left;
//       const y = elementRect.top - bodyRect.top;
//       const width = elementRect.width;
//       const height = elementRect.height;
//       onUpdateBounds({ x, y, width, height });
//     });
//   }, [onUpdateBounds, iframeDoc]);

//   // Only inject resize handles for the selected element
//   const setupElementObservers = useCallback((element: HTMLElement | null) => {
//     if (!iframeDoc) return;
//     // Remove all existing handles from all elements
//     const allHandles = iframeDoc.querySelectorAll('[data-resize-handle]');
//     allHandles.forEach(h => h.parentNode && h.parentNode.removeChild(h));
//     // Remove data-resize-initialized from all elements
//     const allInits = iframeDoc.querySelectorAll('[data-resize-initialized]');
//     allInits.forEach(el => el.removeAttribute('data-resize-initialized'));
//     // Inject handles only for the selected element
//     if (!element) return;
//     element.setAttribute('data-resize-initialized', 'true');
//     const directions = [
//       'nw', 'n', 'ne',
//       'e', 'se', 's', 'sw', 'w'
//     ];
//     directions.forEach(dir => {
//       const handle = (iframeDoc || document).createElement('div');
//       handle.setAttribute('data-resize-handle', dir);
//       handle.style.position = 'absolute';
//       handle.style.width = '16px';
//       handle.style.height = '16px';
//       handle.style.background = '#fff';
//       handle.style.border = '3px solid #e9458f';
//       handle.style.borderRadius = '50%';
//       handle.style.zIndex = '2147483647';
//       handle.style.boxSizing = 'border-box';
//       handle.style.cursor = `${dir}-resize`;
//       handle.style.opacity = '1';
//       handle.style.boxShadow = '0 0 0 2px #000, 0 2px 8px 0 rgba(0,0,0,0.15)';
//       handle.style.pointerEvents = 'auto';
//       handle.style.display = 'block';
//       switch (dir) {
//         case 'nw': handle.style.left = '-10px'; handle.style.top = '-10px'; break;
//         case 'n': handle.style.left = '50%'; handle.style.top = '-10px'; handle.style.transform = 'translateX(-50%)'; break;
//         case 'ne': handle.style.right = '-10px'; handle.style.top = '-10px'; break;
//         case 'e': handle.style.right = '-10px'; handle.style.top = '50%'; handle.style.transform = 'translateY(-50%)'; break;
//         case 'se': handle.style.right = '-10px'; handle.style.bottom = '-10px'; break;
//         case 's': handle.style.left = '50%'; handle.style.bottom = '-10px'; handle.style.transform = 'translateX(-50%)'; break;
//         case 'sw': handle.style.left = '-10px'; handle.style.bottom = '-10px'; break;
//         case 'w': handle.style.left = '-10px'; handle.style.top = '50%'; handle.style.transform = 'translateY(-50%)'; break;
//       }
//       element.appendChild(handle);
//     });
//     // Observe this node for size changes
//     const resizeObs = new ResizeObserver(() => {
//       updateElementBounds(element);
//     });
//     resizeObs.observe(element);
//     // Observe style changes
//     const mutationObs = new MutationObserver(() => {
//       updateElementBounds(element);
//     });
//     mutationObs.observe(element, { attributes: true, attributeFilter: ['style'] });
//   }, [updateElementBounds, iframeDoc]);

//   const executeChangeZIndex = useCallback((action: 'front' | 'back' | 'forward' | 'backward') => {
//     if (!selectedElement?.element || !iframeDoc) return;
//     const el = selectedElement.element;
    
//     const computedStyle = iframeDoc.defaultView?.getComputedStyle(el);
//     const zIndexStr = computedStyle?.zIndex;
//     let currentZ = 0;
//     if (zIndexStr && zIndexStr !== 'auto') currentZ = parseInt(zIndexStr, 10) || 0;
//     if (computedStyle?.position === 'static') el.style.position = 'relative';

//     const getSiblingZIndices = () => {
//       if (!el.parentNode) return [0];
//       return Array.from(el.parentNode.children).map(child => {
//         const style = iframeDoc.defaultView?.getComputedStyle(child as Element);
//         const z = style?.zIndex;
//         return (z && z !== 'auto' && !isNaN(parseInt(z))) ? parseInt(z) : 0;
//       });
//     };

//     let newZ = currentZ;
//     switch (action) {
//       case 'front': newZ = Math.max(...getSiblingZIndices()) + 1; break;
//       case 'back': newZ = Math.min(...getSiblingZIndices()) - 1; break;
//       case 'forward': newZ = currentZ + 1; break;
//       case 'backward': newZ = currentZ - 1; break;
//     }
//     el.style.zIndex = String(newZ);
//     onSelectElement(el, iframeDoc);
//     updateElementBounds(el);
//     onContentChange(getHtmlContent());
//   }, [selectedElement, iframeDoc, onSelectElement, onContentChange, getHtmlContent, updateElementBounds]);

//   useImperativeHandle(ref, () => ({
//     getIframe: () => iframeRef.current,
//     getHtmlContent,
//     addElement: (type, payload) => {
//       if (!iframeDoc) return;
//       const { width, height } = iframeSize;
//       const x = width / 2 - 50; 
//       const y = height / 2 - 50;
      
//       let newElement: HTMLElement;
//       const baseStyles = `
//         position: absolute;
//         left: ${x}px;
//         top: ${y}px;
//         cursor: move;
//         user-select: none;
//         z-index: 99;
//         pointer-events: auto;
//         box-sizing: border-box;
//         min-width: 0;
//         min-height: 0;
//       `;

//       if (type === 'text') {
//         const textEl = iframeDoc.createElement('div');
//         textEl.textContent = 'Double-click to edit';
//         textEl.style.cssText = baseStyles + `
//           font-size: 24px;
//           font-family: 'Inter', sans-serif;
//           color: #000000;
//           padding: 8px 16px;
//           z-index: 100;
//           white-space: normal;
//           word-wrap: break-word;
//           overflow: hidden;
//           min-width: 0;
//           min-height: 0;
//         `;
//         textEl.setAttribute('data-editable', 'true');
//         textEl.setAttribute('data-type', 'text');
//         newElement = textEl;
//       } else if (type === 'image' && payload) {
//         const imgEl = iframeDoc.createElement('img');
//         imgEl.src = payload;
//         imgEl.style.cssText = baseStyles + `width: 200px; height: 200px; object-fit: contain; display: block; margin: 0; padding: 0; box-sizing: border-box;`;
//         imgEl.width = 200;
//         imgEl.height = 200;
//         imgEl.setAttribute('data-type', 'image');
//         newElement = imgEl;
//       } else {
//         const shapeEl = iframeDoc.createElement('div');
//         if (type === 'rectangle') {
//           shapeEl.style.cssText = baseStyles + `width: 150px; height: 100px; background-color: #8b5cf6;`;
//         } else if (type === 'circle') {
//           shapeEl.style.cssText = baseStyles + `width: 120px; height: 120px; background-color: #14b8a6; border-radius: 50%;`;
//         } else if (type === 'line') {
//           shapeEl.style.cssText = baseStyles + `width: 200px; height: 4px; background-color: #000000; transform-origin: left center;`;
//         }
//         shapeEl.setAttribute('data-shape', type);
//         newElement = shapeEl;
//       }
      
//       const container = iframeDoc.querySelector('.poster-container') || iframeDoc.body;
//       container.appendChild(newElement);
//       onSelectElement(newElement, iframeDoc);
//       setupElementObservers(newElement);
//       updateElementBounds(newElement);
//       onContentChange(getHtmlContent());
//     },
//     changeZIndex: executeChangeZIndex
//   }));

//   useEffect(() => {
//     if (!iframeRef.current || !htmlContent) return;
//     const iframe = iframeRef.current;
//     const doc = iframe.contentDocument || iframe.contentWindow?.document;
//     if (!doc) return;
//     doc.open();
//     doc.write(htmlContent);
//     doc.close();
//     setTimeout(() => {
//       if (doc.documentElement) doc.documentElement.style.cssText = 'width: 1080px; height: 1080px; margin: 0; padding: 0; overflow: hidden;';
//       if (doc.body) doc.body.style.cssText = 'width: 1080px; height: 1080px; margin: 0; padding: 0; overflow: hidden; position: relative;';
//     }, 100);
//     setIframeDoc(doc);
//   }, [htmlContent]);

//   // Inject handles only for the selected element
//   useEffect(() => {
//     if (!iframeDoc) return;
//     setupElementObservers(selectedElement?.element || null);
//     return () => {};
//   }, [iframeDoc, selectedElement?.element, setupElementObservers]);

//   useEffect(() => {
//     if (!iframeDoc) return;

//     // --- Resizing logic: constants ---
//     const MIN_WIDTH = 32;
//     const MIN_HEIGHT = 24;
//     const MAX_WIDTH = 1080;
//     const MAX_HEIGHT = 1080;

//     // --- MouseDown ---
//     const handleMouseDown = (e: MouseEvent) => {
//       let target = e.target as HTMLElement;
//       // --- Resizing: check for resize handle, but also check if click is very close to a handle ---
//       if (activeTool === 'select') {
//         // If not directly on a handle, check if near a handle (within 4px)
//         if (!target.hasAttribute('data-resize-handle')) {
//           // Use elementFromPoint to check if a handle is under the mouse
//           const ptHandle = iframeDoc.elementFromPoint(e.clientX, e.clientY) as HTMLElement;
//           if (ptHandle && ptHandle.hasAttribute('data-resize-handle')) {
//             target = ptHandle;
//           }
//         }
//         if (target.hasAttribute('data-resize-handle')) {
//           const dir = target.getAttribute('data-resize-handle')!;
//           const parent = target.parentElement as HTMLElement;
//           // --- Fix: Use style if set, else fallback to rect ---
//           let startLeft = !isNaN(parseFloat(parent.style.left)) ? parseFloat(parent.style.left) : undefined;
//           let startTop = !isNaN(parseFloat(parent.style.top)) ? parseFloat(parent.style.top) : undefined;
//           let startWidth = !isNaN(parseFloat(parent.style.width)) ? parseFloat(parent.style.width) : undefined;
//           let startHeight = !isNaN(parseFloat(parent.style.height)) ? parseFloat(parent.style.height) : undefined;
//           const rect = parent.getBoundingClientRect();
//           if (typeof startLeft !== 'number') startLeft = rect.left - (parent.offsetParent ? (parent.offsetParent as HTMLElement).getBoundingClientRect().left : 0);
//           if (typeof startTop !== 'number') startTop = rect.top - (parent.offsetParent ? (parent.offsetParent as HTMLElement).getBoundingClientRect().top : 0);
//           if (typeof startWidth !== 'number') startWidth = rect.width;
//           if (typeof startHeight !== 'number') startHeight = rect.height;
//           setDragState({
//             isDragging: false,
//             isResizing: true,
//             resizeDirection: dir,
//             startX: e.clientX,
//             startY: e.clientY,
//             elementStartX: startLeft,
//             elementStartY: startTop,
//             elementStartWidth: startWidth,
//             elementStartHeight: startHeight,
//             currentElement: parent,
//           });
//           onSetDragging(true);
//           e.stopPropagation();
//           e.preventDefault();
//           return;
//         }
//       }

//       // --- Dragging logic (unchanged) ---
//       // Make data-placeholder editable
//       if (target.hasAttribute('data-placeholder')) {
//         target.contentEditable = 'true';
//         target.style.visibility = 'visible';
//         target.style.pointerEvents = 'auto';
//         target.style.background = 'rgba(255,255,255,0.7)';
//         target.style.border = '1px dashed #8b5cf6';
//         target.style.minHeight = '24px';
//         target.style.minWidth = '32px';
//         target.focus();
//         e.preventDefault();
//         e.stopPropagation();
//         return;
//       }
//       if (activeTool === 'select' && target !== iframeDoc.body && target !== iframeDoc.documentElement) {
//         const computedStyle = iframeDoc.defaultView?.getComputedStyle(target);
//         const position = computedStyle?.position;
//         const isStatic = position === 'static' || position === 'relative';
//         if (isStatic && !target.hasAttribute('data-made-absolute')) {
//           const rectBefore = target.getBoundingClientRect();
//           let offsetParent = target.offsetParent as HTMLElement;
//           if (!offsetParent || offsetParent.tagName === 'HTML') offsetParent = iframeDoc.body;
//           const parentRect = offsetParent.getBoundingClientRect();
//           const parentStyle = iframeDoc.defaultView?.getComputedStyle(offsetParent);
//           const parentBorderLeft = parseFloat(parentStyle?.borderLeftWidth || '0');
//           const parentBorderTop = parseFloat(parentStyle?.borderTopWidth || '0');
//           const exactLeft = rectBefore.left - parentRect.left - parentBorderLeft;
//           const exactTop = rectBefore.top - parentRect.top - parentBorderTop;
//           const originalWidth = rectBefore.width;
//           const originalHeight = rectBefore.height;
//           const placeholder = iframeDoc.createElement('div');
//           placeholder.style.cssText = `
//             width: ${originalWidth}px;
//             height: ${originalHeight}px;
//             margin: ${computedStyle?.marginTop} ${computedStyle?.marginRight} ${computedStyle?.marginBottom} ${computedStyle?.marginLeft};
//             display: ${computedStyle?.display === 'inline' ? 'inline-block' : computedStyle?.display};
//             visibility: hidden;
//             pointer-events: none;
//           `;
//           placeholder.setAttribute('data-placeholder', 'true');
//           target.parentNode?.insertBefore(placeholder, target);
//           target.style.position = 'absolute';
//           target.style.margin = '0';
//           target.style.transform = 'none';
//           target.style.width = `${originalWidth}px`;
//           target.style.height = `${originalHeight}px`;
//           target.style.left = `${exactLeft}px`;
//           target.style.top = `${exactTop}px`;
//           target.style.boxSizing = 'border-box';
//           target.style.minWidth = '0';
//           target.style.minHeight = '0';
//           target.setAttribute('data-made-absolute', 'true');
//         }
//         let currentLeft = parseFloat(target.style.left);
//         let currentTop = parseFloat(target.style.top);
//         if (isNaN(currentLeft) || isNaN(currentTop)) {
//           const rect = target.getBoundingClientRect();
//           const parent = target.offsetParent || iframeDoc.body;
//           const parentRect = parent.getBoundingClientRect();
//           const parentStyle = iframeDoc.defaultView?.getComputedStyle(parent);
//           currentLeft = rect.left - parentRect.left - parseFloat(parentStyle?.borderLeftWidth || '0');
//           currentTop = rect.top - parentRect.top - parseFloat(parentStyle?.borderTopWidth || '0');
//           target.style.left = `${currentLeft}px`;
//           target.style.top = `${currentTop}px`;
//         }
//         setDragState({
//           isDragging: true,
//           isResizing: false,
//           resizeDirection: null,
//           startX: e.clientX,
//           startY: e.clientY,
//           elementStartX: currentLeft,
//           elementStartY: currentTop,
//           elementStartWidth: parseFloat(target.style.width || '0') || target.getBoundingClientRect().width,
//           elementStartHeight: parseFloat(target.style.height || '0') || target.getBoundingClientRect().height,
//           currentElement: target,
//         });
//         onSetDragging(true);
//         onSelectElement(target, iframeDoc);
//         setupElementObservers(target);
//         updateElementBounds(target);
//         e.preventDefault();
//       }
//     };

//     // --- MouseMove ---
//     const handleMouseMove = (e: MouseEvent) => {
//       // --- Resizing ---
//       if (dragState.isResizing && dragState.currentElement && dragState.resizeDirection) {
//         const el = dragState.currentElement;
//         let dx = e.clientX - dragState.startX;
//         let dy = e.clientY - dragState.startY;
//         let newLeft = dragState.elementStartX;
//         let newTop = dragState.elementStartY;
//         let newWidth = dragState.elementStartWidth || 0;
//         let newHeight = dragState.elementStartHeight || 0;

//         // --- Handle each direction ---
//         if (dragState.resizeDirection.includes('e')) {
//           newWidth = Math.min(Math.max(dragState.elementStartWidth! + dx, MIN_WIDTH), MAX_WIDTH);
//         }
//         if (dragState.resizeDirection.includes('s')) {
//           newHeight = Math.min(Math.max(dragState.elementStartHeight! + dy, MIN_HEIGHT), MAX_HEIGHT);
//         }
//         if (dragState.resizeDirection.includes('w')) {
//           newWidth = Math.min(Math.max(dragState.elementStartWidth! - dx, MIN_WIDTH), MAX_WIDTH);
//           newLeft = dragState.elementStartX + (dragState.elementStartWidth! - newWidth);
//         }
//         if (dragState.resizeDirection.includes('n')) {
//           newHeight = Math.min(Math.max(dragState.elementStartHeight! - dy, MIN_HEIGHT), MAX_HEIGHT);
//           newTop = dragState.elementStartY + (dragState.elementStartHeight! - newHeight);
//         }

//         // Retain rotation if present
//         const prevTransform = el.style.transform || '';
//         const rotateMatch = prevTransform.match(/rotate\([^)]*\)/);
//         const rotatePart = rotateMatch ? rotateMatch[0] : '';
//         el.style.width = `${newWidth}px`;
//         el.style.height = `${newHeight}px`;
//         el.style.left = `${newLeft}px`;
//         el.style.top = `${newTop}px`;
//         // Reapply rotation
//         let newTransform = rotatePart;
//         // If there are other transforms (e.g., scale), preserve them as well
//         const otherTransforms = prevTransform.replace(/rotate\([^)]*\)/, '').trim();
//         if (otherTransforms) newTransform = `${otherTransforms} ${rotatePart}`.trim();
//         el.style.transform = newTransform;

//         // If the element is an <img>, also set its width/height attributes for proper scaling
//         if (el.tagName === 'IMG') {
//           (el as HTMLImageElement).width = Math.round(newWidth);
//           (el as HTMLImageElement).height = Math.round(newHeight);
//           el.style.width = `${newWidth}px`;
//           el.style.height = `${newHeight}px`;
//           el.style.margin = '0';
//           el.style.padding = '0';
//           el.style.boxSizing = 'border-box';
//           el.style.display = 'block';
//         }

//         updateElementBounds(el);
//         e.preventDefault();
//         return;
//       }

//       // --- Dragging (unchanged) ---
//       if (dragState.isDragging && dragState.currentElement) {
//         const deltaX = e.clientX - dragState.startX;
//         const deltaY = e.clientY - dragState.startY;
//         const newLeft = dragState.elementStartX + deltaX;
//         const newTop = dragState.elementStartY + deltaY;
//         // Retain rotation if present
//         const prevTransformDrag = dragState.currentElement.style.transform || '';
//         const rotateMatchDrag = prevTransformDrag.match(/rotate\([^)]*\)/);
//         const rotatePartDrag = rotateMatchDrag ? rotateMatchDrag[0] : '';
//         dragState.currentElement.style.left = `${newLeft}px`;
//         dragState.currentElement.style.top = `${newTop}px`;
//         // Reapply rotation
//         let newTransformDrag = rotatePartDrag;
//         const otherTransformsDrag = prevTransformDrag.replace(/rotate\([^)]*\)/, '').trim();
//         if (otherTransformsDrag) newTransformDrag = `${otherTransformsDrag} ${rotatePartDrag}`.trim();
//         dragState.currentElement.style.transform = newTransformDrag;
//         updateElementBounds(dragState.currentElement);
//       }
//     };

//     // --- MouseUp ---
//     const handleMouseUp = () => {
//       if (dragState.isResizing && dragState.currentElement) {
//         setDragState(prev => ({ ...prev, isResizing: false, resizeDirection: null, currentElement: null }));
//         onSetDragging(false);
//         onContentChange(getHtmlContent());
//         return;
//       }
//       if (dragState.isDragging) {
//         setDragState(prev => ({ ...prev, isDragging: false, currentElement: null }));
//         onSetDragging(false);
//         onContentChange(getHtmlContent());
//       }
//     };

//     // --- Click ---
//     const handleClick = (e: MouseEvent) => {
//       if (activeTool !== 'select') return;
//       e.preventDefault();
//       e.stopPropagation();
//       const target = e.target as HTMLElement;
//       // --- Prevent selecting resize handles ---
//       if (target.hasAttribute('data-resize-handle')) return;
//       if (target === iframeDoc.body || target === iframeDoc.documentElement) {
//         onSelectElement(null);
//       } else if (!dragState.isDragging && !dragState.isResizing) {
//         onSelectElement(target, iframeDoc);
//         setupElementObservers(target);
//         updateElementBounds(target);
//       }
//     };

//     // --- DoubleClick ---
//     const handleDoubleClick = (e: MouseEvent) => {
//       e.preventDefault();
//       const target = e.target as HTMLElement;
//       if (target.hasAttribute('data-resize-handle')) return;
//       const isText = target.getAttribute('data-type') === 'text' || 
//                      (!target.getAttribute('data-shape') && !target.getAttribute('data-type') && target.textContent);
//       if (isText && target.tagName !== 'IMG') {
//         target.contentEditable = 'true';
//         target.focus();
//         onStartEditing();
//       }
//     };

//     // --- Blur ---
//     const handleBlur = (e: FocusEvent) => {
//       const target = e.target as HTMLElement;
//       if (target.contentEditable === 'true') {
//         target.contentEditable = 'false';
//         onStopEditing();
//         onContentChange(getHtmlContent());
//       }
//     };

//     // --- KeyDown ---
//     const handleKeyDown = (e: KeyboardEvent) => {
//       if (e.key === 'Escape' && isEditing) {
//         const target = e.target as HTMLElement;
//         target.contentEditable = 'false';
//         onStopEditing();
//       }
//       if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElement && !isEditing) {
//         selectedElement.element.remove();
//         onSelectElement(null);
//         onContentChange(getHtmlContent());
//       }
//     };

//     iframeDoc.addEventListener('mousedown', handleMouseDown);
//     iframeDoc.addEventListener('mousemove', handleMouseMove);
//     iframeDoc.addEventListener('mouseup', handleMouseUp);
//     iframeDoc.addEventListener('click', handleClick);
//     iframeDoc.addEventListener('dblclick', handleDoubleClick);
//     iframeDoc.addEventListener('blur', handleBlur, true);
//     iframeDoc.addEventListener('keydown', handleKeyDown);

//     // --- Style for resize handles ---
//     const style = iframeDoc.createElement('style');
//     style.id = 'editor-styles';
//     style.textContent = `
//       html, body { width: 1080px !important; height: 1080px !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
//       * { box-sizing: border-box !important; cursor: ${activeTool === 'select' ? 'default' : activeTool === 'pan' ? 'grab' : 'default'} !important; }
//       *[data-shape]:hover, *[data-type="text"]:hover, img:hover { outline: 2px dashed #8b5cf6 !important; }
//       .selected { outline: 2px solid #8b5cf6 !important; }
//       [data-resize-handle] { pointer-events: auto !important; transition: background 0.1s; background: rgba(139,92,246,0.9) !important; border: 2px solid #fff !important; box-shadow: 0 0 0 2px #8b5cf6, 0 2px 8px 0 rgba(0,0,0,0.10) !important; display: flex !important; align-items: center !important; justify-content: center !important; }
//       [data-resize-handle]:hover { background: #a78bfa !important; }
//       [data-resize-handle] svg { display: block; }
//     `;
//     const oldStyle = iframeDoc.getElementById('editor-styles');
//     if (oldStyle) oldStyle.remove();
//     iframeDoc.head.appendChild(style);

//     return () => {
//       iframeDoc.removeEventListener('mousedown', handleMouseDown);
//       iframeDoc.removeEventListener('mousemove', handleMouseMove);
//       iframeDoc.removeEventListener('mouseup', handleMouseUp);
//       iframeDoc.removeEventListener('click', handleClick);
//       iframeDoc.removeEventListener('dblclick', handleDoubleClick);
//       iframeDoc.removeEventListener('blur', handleBlur, true);
//       iframeDoc.removeEventListener('keydown', handleKeyDown);
//     };
//   }, [iframeDoc, selectedElement, isEditing, activeTool, dragState, zoom, onSelectElement, onStartEditing, onStopEditing, onSetDragging, onContentChange, getHtmlContent, updateElementBounds, setupElementObservers]);

//   const handleCanvasClick = useCallback((e: React.MouseEvent) => {
//     if (e.target === containerRef.current) {
//       onSelectElement(null);
//     }
//   }, [onSelectElement]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (rafRef.current) {
//         cancelAnimationFrame(rafRef.current);
//       }
//       if (resizeObserverRef.current) {
//         resizeObserverRef.current.disconnect();
//       }
//       if (mutationObserverRef.current) {
//         mutationObserverRef.current.disconnect();
//       }
//     };
//   }, []);

//   return (
//     <ElementContextMenu
//       onBringToFront={() => executeChangeZIndex('front')}
//       onSendToBack={() => executeChangeZIndex('back')}
//       onBringForward={() => executeChangeZIndex('forward')}
//       onSendBackward={() => executeChangeZIndex('backward')}
//       onSetTransparency={(o) => { if (selectedElement) { selectedElement.element.style.opacity = String(o); onContentChange(getHtmlContent()); }}}
//       onDelete={() => { selectedElement?.element.remove(); onSelectElement(null); onContentChange(getHtmlContent()); }}
//       onDuplicate={() => {
//         if (!selectedElement?.element || !iframeDoc) return;
//         const clone = selectedElement.element.cloneNode(true) as HTMLElement;
//         clone.style.left = `${parseFloat(clone.style.left || '0') + 20}px`;
//         clone.style.top = `${parseFloat(clone.style.top || '0') + 20}px`;
//         iframeDoc.querySelector('.poster-container')?.appendChild(clone);
//         onSelectElement(clone, iframeDoc);
//         setupElementObservers(clone);
//         updateElementBounds(clone);
//         onContentChange(getHtmlContent());
//       }}
//       disabled={!selectedElement}
//     >
//       <div ref={containerRef} className="flex-1 overflow-auto flex items-center justify-center p-8" style={{ backgroundColor: 'hsl(var(--background))', backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--muted-foreground) / 0.2) 1px, transparent 0)`, backgroundSize: '20px 20px', }} onClick={handleCanvasClick}>
//         <div className="relative bg-transparent shadow-2xl rounded-lg overflow-hidden" style={{ width: `${iframeSize.width * zoom}px`, height: `${iframeSize.height * zoom}px`, transition: dragState.isDragging ? 'none' : 'width 0.2s ease-out, height 0.2s ease-out', }}>
//           <div style={{ width: `${iframeSize.width}px`, height: `${iframeSize.height}px`, transform: `scale(${zoom})`, transformOrigin: 'top left', transition: dragState.isDragging ? 'none' : 'transform 0.2s ease-out', position: 'relative', }}>
//             {htmlContent ? (
//               <>
//                 <iframe ref={iframeRef} className="border-0 block" width={iframeSize.width} height={iframeSize.height} style={{ width: iframeSize.width, height: iframeSize.height, pointerEvents: 'auto', display: 'block' }} title="Design Canvas" />
//                 {selectedElement && !isEditing && (
//                   <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999, }}>
//                     <SelectionOverlay bounds={selectedElement.bounds} zoom={1} />
//                   </div>
//                 )}
//               </>
//             ) : (
//               <div className="w-full h-full bg-card flex flex-col items-center justify-center text-muted-foreground rounded-lg border border-border shadow-sm">
//                 <div className="text-6xl mb-4 grayscale opacity-50">📄</div>
//                 <div className="text-lg font-medium mb-2 text-foreground">No design loaded</div>
//                 <div className="text-sm">Select a template or generate a poster (1080×1080)</div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </ElementContextMenu>
//   );
// });


import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import { SelectedElement, EditorTool, DragState as BaseDragState } from '@/types/editor';
import { SelectionOverlay } from './SelectionOverlay';
import { ElementContextMenu } from './ElementContextMenu';

interface LocalDragState {
  isDragging: boolean;
  startX: number;
  startY: number;
  elementStartX: number;
  elementStartY: number;
  currentElement: HTMLElement | null;
  // --- Resizing ---
  isResizing?: boolean;
  resizeDirection?: string | null;
  elementStartWidth?: number;
  elementStartHeight?: number;
}

interface CanvasProps {
  htmlContent: string;
  zoom: number;
  activeTool: EditorTool;
  selectedElement: SelectedElement | null;
  isEditing: boolean;
  onSelectElement: (element: HTMLElement | null, iframeDoc?: Document) => void;
  onUpdateBounds: (bounds: { x: number; y: number; width: number; height: number }) => void;
  onStartEditing: () => void;
  onStopEditing: () => void;
  onSetDragging: (isDragging: boolean) => void;
  onContentChange: (content: string) => void;
}

export interface CanvasRef {
  getIframe: () => HTMLIFrameElement | null;
  getHtmlContent: () => string;
  addElement: (type: 'text' | 'rectangle' | 'circle' | 'line' | 'image', payload?: string) => void;
  changeZIndex: (action: 'front' | 'back' | 'forward' | 'backward') => void;
}

export const Canvas = forwardRef<CanvasRef, CanvasProps>(function Canvas({
  htmlContent, 
  zoom,
  activeTool,
  selectedElement,
  isEditing,
  onSelectElement,
  onUpdateBounds,
  onStartEditing,
  onStopEditing,
  onSetDragging,
  onContentChange,
}, ref) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [iframeDoc, setIframeDoc] = useState<Document | null>(null);
  const [iframeSize] = useState({ width: 1080, height: 1080 });
  
  // Track observers for cleanup
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const mutationObserverRef = useRef<MutationObserver | null>(null);
  const rafRef = useRef<number | null>(null);
  
  const [dragState, setDragState] = useState<LocalDragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    elementStartX: 0,
    elementStartY: 0,
    currentElement: null,
    isResizing: false,
    resizeDirection: null,
    elementStartWidth: 0,
    elementStartHeight: 0,
  });

  const getHtmlContent = useCallback(() => {
    return iframeDoc?.documentElement?.outerHTML || '';
  }, [iframeDoc]);

  // --- NEW: Helper to sync the overlay position with the element ---
  const updateOverlayPosition = useCallback((element: HTMLElement) => {
    if (!iframeDoc) return;
    const overlay = iframeDoc.getElementById('resize-overlay');
    if (!overlay) return;

    // Get exact visual position relative to the document
    const elementRect = element.getBoundingClientRect();
    const bodyRect = iframeDoc.body.getBoundingClientRect();
    const x = elementRect.left - bodyRect.left;
    const y = elementRect.top - bodyRect.top;

    overlay.style.width = `${elementRect.width}px`;
    overlay.style.height = `${elementRect.height}px`;
    overlay.style.left = `${x}px`;
    overlay.style.top = `${y}px`;
    
    // Match rotation if exists
    const transform = element.style.transform;
    const rotateMatch = transform.match(/rotate\([^)]*\)/);
    overlay.style.transform = rotateMatch ? rotateMatch[0] : 'none';
    
    overlay.style.display = 'block';
  }, [iframeDoc]);

  // Optimized bounds update with RAF
  const updateElementBounds = useCallback((element: HTMLElement) => {
    if (!iframeDoc) return;
    
    // Cancel any pending update
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    
    rafRef.current = requestAnimationFrame(() => {
      const elementRect = element.getBoundingClientRect();
      const bodyRect = iframeDoc.body.getBoundingClientRect();
      const x = elementRect.left - bodyRect.left;
      const y = elementRect.top - bodyRect.top;
      const width = elementRect.width;
      const height = elementRect.height;
      
      onUpdateBounds({ x, y, width, height });
      updateOverlayPosition(element);
    });
  }, [onUpdateBounds, iframeDoc, updateOverlayPosition]);

  // --- REFACTORED: Creates overlay handles instead of child handles ---
  const setupElementObservers = useCallback((element: HTMLElement | null) => {
    if (!iframeDoc) return;
    
    // 1. Cleanup old overlay
    const oldOverlay = iframeDoc.getElementById('resize-overlay');
    if (oldOverlay) oldOverlay.remove();
    
    // Cleanup old observers
    if (resizeObserverRef.current) resizeObserverRef.current.disconnect();
    if (mutationObserverRef.current) mutationObserverRef.current.disconnect();

    // Remove data-resize-initialized from all elements
    const allInits = iframeDoc.querySelectorAll('[data-resize-initialized]');
    allInits.forEach(el => el.removeAttribute('data-resize-initialized'));
    
    if (!element) return;

    element.setAttribute('data-resize-initialized', 'true');

    // 2. Create the independent Overlay
    const overlay = iframeDoc.createElement('div');
    overlay.id = 'resize-overlay';
    overlay.style.position = 'absolute';
    overlay.style.pointerEvents = 'none'; // Clicks pass through the box itself
    overlay.style.zIndex = '2147483647';
    overlay.style.border = '2px solid #e9458f'; // The "Yellow Border" equivalent (Pink here)
    overlay.style.boxSizing = 'border-box';
    overlay.style.display = 'none'; // Hidden until positioned

    // 3. Add Handles to Overlay
    const directions = [
      'nw', 'n', 'ne',
      'e', 'se', 's', 'sw', 'w'
    ];
    directions.forEach(dir => {
      const handle = iframeDoc.createElement('div');
      handle.setAttribute('data-resize-handle', dir);
      handle.style.position = 'absolute';
      handle.style.width = '12px';
      handle.style.height = '12px';
      handle.style.background = '#fff';
      handle.style.border = '2px solid #e9458f';
      handle.style.borderRadius = '50%';
      handle.style.zIndex = '2147483648';
      handle.style.boxSizing = 'border-box';
      handle.style.cursor = `${dir}-resize`;
      handle.style.pointerEvents = 'auto'; // Re-enable clicks for handles
      handle.style.boxShadow = '0 0 0 1px rgba(0,0,0,0.1)';
      
      // Position handles on the overlay border
      switch (dir) {
        case 'nw': handle.style.left = '-6px'; handle.style.top = '-6px'; break;
        case 'n': handle.style.left = '50%'; handle.style.top = '-6px'; handle.style.transform = 'translateX(-50%)'; break;
        case 'ne': handle.style.right = '-6px'; handle.style.top = '-6px'; break;
        case 'e': handle.style.right = '-6px'; handle.style.top = '50%'; handle.style.transform = 'translateY(-50%)'; break;
        case 'se': handle.style.right = '-6px'; handle.style.bottom = '-6px'; break;
        case 's': handle.style.left = '50%'; handle.style.bottom = '-6px'; handle.style.transform = 'translateX(-50%)'; break;
        case 'sw': handle.style.left = '-6px'; handle.style.bottom = '-6px'; break;
        case 'w': handle.style.left = '-6px'; handle.style.top = '50%'; handle.style.transform = 'translateY(-50%)'; break;
      }
      overlay.appendChild(handle);
    });
    
    iframeDoc.body.appendChild(overlay);
    
    // 4. Initial sync
    updateOverlayPosition(element);

    // Observe changes
    const resizeObs = new ResizeObserver(() => {
      updateElementBounds(element);
    });
    resizeObs.observe(element);
    
    const mutationObs = new MutationObserver(() => {
      updateElementBounds(element);
    });
    mutationObs.observe(element, { attributes: true, attributeFilter: ['style', 'class'] });

    resizeObserverRef.current = resizeObs;
    mutationObserverRef.current = mutationObs;
  }, [updateElementBounds, iframeDoc, updateOverlayPosition]);

  const executeChangeZIndex = useCallback((action: 'front' | 'back' | 'forward' | 'backward') => {
    if (!selectedElement?.element || !iframeDoc) return;
    const el = selectedElement.element;
    
    const computedStyle = iframeDoc.defaultView?.getComputedStyle(el);
    const zIndexStr = computedStyle?.zIndex;
    let currentZ = 0;
    if (zIndexStr && zIndexStr !== 'auto') currentZ = parseInt(zIndexStr, 10) || 0;
    if (computedStyle?.position === 'static') el.style.position = 'relative';

    const getSiblingZIndices = () => {
      if (!el.parentNode) return [0];
      return Array.from(el.parentNode.children).map(child => {
        const style = iframeDoc.defaultView?.getComputedStyle(child as Element);
        const z = style?.zIndex;
        return (z && z !== 'auto' && !isNaN(parseInt(z))) ? parseInt(z) : 0;
      });
    };

    let newZ = currentZ;
    switch (action) {
      case 'front': newZ = Math.max(...getSiblingZIndices()) + 1; break;
      case 'back': newZ = Math.min(...getSiblingZIndices()) - 1; break;
      case 'forward': newZ = currentZ + 1; break;
      case 'backward': newZ = currentZ - 1; break;
    }
    el.style.zIndex = String(newZ);
    onSelectElement(el, iframeDoc);
    updateElementBounds(el);
    onContentChange(getHtmlContent());
  }, [selectedElement, iframeDoc, onSelectElement, onContentChange, getHtmlContent, updateElementBounds]);

  useImperativeHandle(ref, () => ({
    getIframe: () => iframeRef.current,
    getHtmlContent,
    addElement: (type, payload) => {
      if (!iframeDoc) return;
      const { width, height } = iframeSize;
      const x = width / 2 - 50; 
      const y = height / 2 - 50;
      
      let newElement: HTMLElement;
      const baseStyles = `
        position: absolute;
        left: ${x}px;
        top: ${y}px;
        cursor: move;
        user-select: none;
        z-index: 99;
        pointer-events: auto;
        box-sizing: border-box;
        min-width: 0;
        min-height: 0;
      `;

      if (type === 'text') {
        const textEl = iframeDoc.createElement('div');
        textEl.textContent = 'Double-click to edit';
        textEl.style.cssText = baseStyles + `
          font-size: 24px;
          font-family: 'Inter', sans-serif;
          color: #000000;
          padding: 8px 16px;
          z-index: 100;
          white-space: normal;
          word-wrap: break-word;
          overflow: hidden;
          min-width: 0;
          min-height: 0;
        `;
        textEl.setAttribute('data-editable', 'true');
        textEl.setAttribute('data-type', 'text');
        newElement = textEl;
      } else if (type === 'image' && payload) {
        const imgEl = iframeDoc.createElement('img');
        imgEl.src = payload;
        imgEl.style.cssText = baseStyles + `width: 200px; height: 200px; object-fit: contain; display: block; margin: 0; padding: 0; box-sizing: border-box;`;
        imgEl.width = 200;
        imgEl.height = 200;
        imgEl.setAttribute('data-type', 'image');
        newElement = imgEl;
      } else {
        const shapeEl = iframeDoc.createElement('div');
        if (type === 'rectangle') {
          shapeEl.style.cssText = baseStyles + `width: 150px; height: 100px; background-color: #8b5cf6;`;
        } else if (type === 'circle') {
          shapeEl.style.cssText = baseStyles + `width: 120px; height: 120px; background-color: #14b8a6; border-radius: 50%;`;
        } else if (type === 'line') {
          shapeEl.style.cssText = baseStyles + `width: 200px; height: 4px; background-color: #000000; transform-origin: left center;`;
        }
        shapeEl.setAttribute('data-shape', type);
        newElement = shapeEl;
      }
      
      const container = iframeDoc.querySelector('.poster-container') || iframeDoc.body;
      container.appendChild(newElement);
      onSelectElement(newElement, iframeDoc);
      setupElementObservers(newElement);
      updateElementBounds(newElement);
      onContentChange(getHtmlContent());
    },
    changeZIndex: executeChangeZIndex
  }));

  useEffect(() => {
    if (!iframeRef.current || !htmlContent) return;
    const iframe = iframeRef.current;
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;
    doc.open();
    doc.write(htmlContent);
    doc.close();
    setTimeout(() => {
      if (doc.documentElement) doc.documentElement.style.cssText = 'width: 1080px; height: 1080px; margin: 0; padding: 0; overflow: hidden;';
      if (doc.body) doc.body.style.cssText = 'width: 1080px; height: 1080px; margin: 0; padding: 0; overflow: hidden; position: relative;';
    }, 100);
    setIframeDoc(doc);
  }, [htmlContent]);

  // Inject handles only for the selected element
  useEffect(() => {
    if (!iframeDoc) return;
    setupElementObservers(selectedElement?.element || null);
    
    return () => {
      // Cleanup handled by setupElementObservers logic
    };
  }, [iframeDoc, selectedElement?.element, setupElementObservers]);

  useEffect(() => {
    if (!iframeDoc) return;

    // --- Resizing logic: constants ---
    const MIN_WIDTH = 32;
    const MIN_HEIGHT = 24;
    const MAX_WIDTH = 1080;
    const MAX_HEIGHT = 1080;

    // --- MouseDown ---
    const handleMouseDown = (e: MouseEvent) => {
      let target = e.target as HTMLElement;

      // --- Resizing: Check for handle on overlay ---
      if (activeTool === 'select') {
        if (target.hasAttribute('data-resize-handle')) {
          const dir = target.getAttribute('data-resize-handle')!;
          // IMPORTANT: Operate on the selected element, NOT the handle's parent (which is the overlay)
          const el = selectedElement?.element; 
          
          if (el) {
             let startLeft = !isNaN(parseFloat(el.style.left)) ? parseFloat(el.style.left) : 0;
             let startTop = !isNaN(parseFloat(el.style.top)) ? parseFloat(el.style.top) : 0;
             let startWidth = !isNaN(parseFloat(el.style.width)) ? parseFloat(el.style.width) : 0;
             let startHeight = !isNaN(parseFloat(el.style.height)) ? parseFloat(el.style.height) : 0;

             // Fallback if styles are missing (e.g. initial render)
             if (startWidth === 0) startWidth = el.getBoundingClientRect().width;
             if (startHeight === 0) startHeight = el.getBoundingClientRect().height;

             setDragState({
                isDragging: false,
                isResizing: true,
                resizeDirection: dir,
                startX: e.clientX,
                startY: e.clientY,
                elementStartX: startLeft,
                elementStartY: startTop,
                elementStartWidth: startWidth,
                elementStartHeight: startHeight,
                currentElement: el,
             });
             onSetDragging(true);
             e.stopPropagation();
             e.preventDefault();
             return;
          }
        }
      }

      // --- Dragging logic ---
      // Ignore clicks on the overlay container itself
      if (target.id === 'resize-overlay') return;

      // Make data-placeholder editable
      if (target.hasAttribute('data-placeholder')) {
        target.contentEditable = 'true';
        target.style.visibility = 'visible';
        target.style.pointerEvents = 'auto';
        target.style.background = 'rgba(255,255,255,0.7)';
        target.style.border = '1px dashed #8b5cf6';
        target.style.minHeight = '24px';
        target.style.minWidth = '32px';
        target.focus();
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      
      if (activeTool === 'select' && target !== iframeDoc.body && target !== iframeDoc.documentElement) {
        const computedStyle = iframeDoc.defaultView?.getComputedStyle(target);
        const position = computedStyle?.position;
        const isStatic = position === 'static' || position === 'relative';
        
        if (isStatic && !target.hasAttribute('data-made-absolute')) {
          const rectBefore = target.getBoundingClientRect();
          let offsetParent = target.offsetParent as HTMLElement;
          if (!offsetParent || offsetParent.tagName === 'HTML') offsetParent = iframeDoc.body;
          const parentRect = offsetParent.getBoundingClientRect();
          const parentStyle = iframeDoc.defaultView?.getComputedStyle(offsetParent);
          const parentBorderLeft = parseFloat(parentStyle?.borderLeftWidth || '0');
          const parentBorderTop = parseFloat(parentStyle?.borderTopWidth || '0');
          const exactLeft = rectBefore.left - parentRect.left - parentBorderLeft;
          const exactTop = rectBefore.top - parentRect.top - parentBorderTop;
          const originalWidth = rectBefore.width;
          const originalHeight = rectBefore.height;
          
          const placeholder = iframeDoc.createElement('div');
          placeholder.style.cssText = `
            width: ${originalWidth}px;
            height: ${originalHeight}px;
            margin: ${computedStyle?.marginTop} ${computedStyle?.marginRight} ${computedStyle?.marginBottom} ${computedStyle?.marginLeft};
            display: ${computedStyle?.display === 'inline' ? 'inline-block' : computedStyle?.display};
            visibility: hidden;
            pointer-events: none;
          `;
          placeholder.setAttribute('data-placeholder', 'true');
          target.parentNode?.insertBefore(placeholder, target);
          
          target.style.position = 'absolute';
          target.style.margin = '0';
          target.style.transform = 'none';
          target.style.width = `${originalWidth}px`;
          target.style.height = `${originalHeight}px`;
          target.style.left = `${exactLeft}px`;
          target.style.top = `${exactTop}px`;
          target.style.boxSizing = 'border-box';
          target.style.minWidth = '0';
          target.style.minHeight = '0';
          target.setAttribute('data-made-absolute', 'true');
        }
        
        let currentLeft = parseFloat(target.style.left);
        let currentTop = parseFloat(target.style.top);
        if (isNaN(currentLeft) || isNaN(currentTop)) {
          const rect = target.getBoundingClientRect();
          const parent = target.offsetParent || iframeDoc.body;
          const parentRect = parent.getBoundingClientRect();
          const parentStyle = iframeDoc.defaultView?.getComputedStyle(parent);
          currentLeft = rect.left - parentRect.left - parseFloat(parentStyle?.borderLeftWidth || '0');
          currentTop = rect.top - parentRect.top - parseFloat(parentStyle?.borderTopWidth || '0');
          target.style.left = `${currentLeft}px`;
          target.style.top = `${currentTop}px`;
        }
        
        setDragState({
          isDragging: true,
          isResizing: false,
          resizeDirection: null,
          startX: e.clientX,
          startY: e.clientY,
          elementStartX: currentLeft,
          elementStartY: currentTop,
          elementStartWidth: parseFloat(target.style.width || '0') || target.getBoundingClientRect().width,
          elementStartHeight: parseFloat(target.style.height || '0') || target.getBoundingClientRect().height,
          currentElement: target,
        });
        onSetDragging(true);
        onSelectElement(target, iframeDoc);
        setupElementObservers(target);
        updateElementBounds(target);
        e.preventDefault();
      }
    };

    // --- MouseMove ---
    const handleMouseMove = (e: MouseEvent) => {
      // --- Resizing ---
      if (dragState.isResizing && dragState.currentElement && dragState.resizeDirection) {
        const el = dragState.currentElement;
        let dx = e.clientX - dragState.startX;
        let dy = e.clientY - dragState.startY;
        let newLeft = dragState.elementStartX;
        let newTop = dragState.elementStartY;
        let newWidth = dragState.elementStartWidth || 0;
        let newHeight = dragState.elementStartHeight || 0;

        // --- Handle each direction ---
        if (dragState.resizeDirection.includes('e')) {
          newWidth = Math.min(Math.max(dragState.elementStartWidth! + dx, MIN_WIDTH), MAX_WIDTH);
        }
        if (dragState.resizeDirection.includes('s')) {
          newHeight = Math.min(Math.max(dragState.elementStartHeight! + dy, MIN_HEIGHT), MAX_HEIGHT);
        }
        if (dragState.resizeDirection.includes('w')) {
          newWidth = Math.min(Math.max(dragState.elementStartWidth! - dx, MIN_WIDTH), MAX_WIDTH);
          newLeft = dragState.elementStartX + (dragState.elementStartWidth! - newWidth);
        }
        if (dragState.resizeDirection.includes('n')) {
          newHeight = Math.min(Math.max(dragState.elementStartHeight! - dy, MIN_HEIGHT), MAX_HEIGHT);
          newTop = dragState.elementStartY + (dragState.elementStartHeight! - newHeight);
        }

        // Retain rotation if present
        const prevTransform = el.style.transform || '';
        const rotateMatch = prevTransform.match(/rotate\([^)]*\)/);
        const rotatePart = rotateMatch ? rotateMatch[0] : '';
        
        el.style.width = `${newWidth}px`;
        el.style.height = `${newHeight}px`;
        el.style.left = `${newLeft}px`;
        el.style.top = `${newTop}px`;
        
        // Reapply rotation
        let newTransform = rotatePart;
        const otherTransforms = prevTransform.replace(/rotate\([^)]*\)/, '').trim();
        if (otherTransforms) newTransform = `${otherTransforms} ${rotatePart}`.trim();
        el.style.transform = newTransform;

        // If the element is an <img>, also set its width/height attributes for proper scaling
        if (el.tagName === 'IMG') {
          (el as HTMLImageElement).width = Math.round(newWidth);
          (el as HTMLImageElement).height = Math.round(newHeight);
          el.style.width = `${newWidth}px`;
          el.style.height = `${newHeight}px`;
          el.style.margin = '0';
          el.style.padding = '0';
          el.style.boxSizing = 'border-box';
          el.style.display = 'block';
        }

        updateElementBounds(el);
        updateOverlayPosition(el); // FORCE UPDATE OVERLAY
        e.preventDefault();
        return;
      }

      // --- Dragging ---
      if (dragState.isDragging && dragState.currentElement) {
        const deltaX = e.clientX - dragState.startX;
        const deltaY = e.clientY - dragState.startY;
        const newLeft = dragState.elementStartX + deltaX;
        const newTop = dragState.elementStartY + deltaY;
        
        // Retain rotation if present
        const prevTransformDrag = dragState.currentElement.style.transform || '';
        const rotateMatchDrag = prevTransformDrag.match(/rotate\([^)]*\)/);
        const rotatePartDrag = rotateMatchDrag ? rotateMatchDrag[0] : '';
        
        dragState.currentElement.style.left = `${newLeft}px`;
        dragState.currentElement.style.top = `${newTop}px`;
        
        // Reapply rotation
        let newTransformDrag = rotatePartDrag;
        const otherTransformsDrag = prevTransformDrag.replace(/rotate\([^)]*\)/, '').trim();
        if (otherTransformsDrag) newTransformDrag = `${otherTransformsDrag} ${rotatePartDrag}`.trim();
        dragState.currentElement.style.transform = newTransformDrag;
        
        updateElementBounds(dragState.currentElement);
        updateOverlayPosition(dragState.currentElement); // FORCE UPDATE OVERLAY
      }
    };

    // --- MouseUp ---
    const handleMouseUp = () => {
      if (dragState.isResizing && dragState.currentElement) {
        setDragState(prev => ({ ...prev, isResizing: false, resizeDirection: null, currentElement: null }));
        onSetDragging(false);
        onContentChange(getHtmlContent());
        return;
      }
      if (dragState.isDragging) {
        setDragState(prev => ({ ...prev, isDragging: false, currentElement: null }));
        onSetDragging(false);
        onContentChange(getHtmlContent());
      }
    };

    // --- Click ---
    const handleClick = (e: MouseEvent) => {
      if (activeTool !== 'select') return;
      e.preventDefault();
      e.stopPropagation();
      const target = e.target as HTMLElement;
      
      // Prevent selecting overlay/handles explicitly, though pointer-events usually handles this
      if (target.id === 'resize-overlay' || target.hasAttribute('data-resize-handle')) return;

      if (target === iframeDoc.body || target === iframeDoc.documentElement) {
        onSelectElement(null);
      } else if (!dragState.isDragging && !dragState.isResizing) {
        onSelectElement(target, iframeDoc);
        setupElementObservers(target);
        updateElementBounds(target);
      }
    };

    // --- DoubleClick ---
    const handleDoubleClick = (e: MouseEvent) => {
      e.preventDefault();
      const target = e.target as HTMLElement;
      if (target.hasAttribute('data-resize-handle') || target.id === 'resize-overlay') return;
      
      const isText = target.getAttribute('data-type') === 'text' || 
                     (!target.getAttribute('data-shape') && !target.getAttribute('data-type') && target.textContent);
      if (isText && target.tagName !== 'IMG') {
        target.contentEditable = 'true';
        target.focus();
        onStartEditing();
      }
    };

    // --- Blur ---
    const handleBlur = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.contentEditable === 'true') {
        target.contentEditable = 'false';
        onStopEditing();
        onContentChange(getHtmlContent());
      }
    };

    // --- KeyDown ---
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isEditing) {
        const target = e.target as HTMLElement;
        target.contentEditable = 'false';
        onStopEditing();
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElement && !isEditing) {
        // Also remove overlay if deleting
        const overlay = iframeDoc.getElementById('resize-overlay');
        if (overlay) overlay.remove();
        
        selectedElement.element.remove();
        onSelectElement(null);
        onContentChange(getHtmlContent());
      }
    };

    iframeDoc.addEventListener('mousedown', handleMouseDown);
    iframeDoc.addEventListener('mousemove', handleMouseMove);
    iframeDoc.addEventListener('mouseup', handleMouseUp);
    iframeDoc.addEventListener('click', handleClick);
    iframeDoc.addEventListener('dblclick', handleDoubleClick);
    iframeDoc.addEventListener('blur', handleBlur, true);
    iframeDoc.addEventListener('keydown', handleKeyDown);

    // --- Style injection ---
    const style = iframeDoc.createElement('style');
    style.id = 'editor-styles';
    style.textContent = `
      html, body { width: 1080px !important; height: 1080px !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important; }
      * { box-sizing: border-box !important; cursor: ${activeTool === 'select' ? 'default' : activeTool === 'pan' ? 'grab' : 'default'} !important; }
      *[data-shape]:hover, *[data-type="text"]:hover, img:hover { outline: 2px dashed #8b5cf6 !important; }
      .selected { outline: none !important; } /* We use the overlay now */
    `;
    const oldStyle = iframeDoc.getElementById('editor-styles');
    if (oldStyle) oldStyle.remove();
    iframeDoc.head.appendChild(style);

    return () => {
      iframeDoc.removeEventListener('mousedown', handleMouseDown);
      iframeDoc.removeEventListener('mousemove', handleMouseMove);
      iframeDoc.removeEventListener('mouseup', handleMouseUp);
      iframeDoc.removeEventListener('click', handleClick);
      iframeDoc.removeEventListener('dblclick', handleDoubleClick);
      iframeDoc.removeEventListener('blur', handleBlur, true);
      iframeDoc.removeEventListener('keydown', handleKeyDown);
    };
  }, [iframeDoc, selectedElement, isEditing, activeTool, dragState, zoom, onSelectElement, onStartEditing, onStopEditing, onSetDragging, onContentChange, getHtmlContent, updateElementBounds, setupElementObservers, updateOverlayPosition]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === containerRef.current) {
      onSelectElement(null);
    }
  }, [onSelectElement]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
      }
      if (mutationObserverRef.current) {
        mutationObserverRef.current.disconnect();
      }
    };
  }, []);

  return (
    <ElementContextMenu
      onBringToFront={() => executeChangeZIndex('front')}
      onSendToBack={() => executeChangeZIndex('back')}
      onBringForward={() => executeChangeZIndex('forward')}
      onSendBackward={() => executeChangeZIndex('backward')}
      onSetTransparency={(o) => { if (selectedElement) { selectedElement.element.style.opacity = String(o); onContentChange(getHtmlContent()); }}}
      onDelete={() => { selectedElement?.element.remove(); onSelectElement(null); onContentChange(getHtmlContent()); }}
      onDuplicate={() => {
        if (!selectedElement?.element || !iframeDoc) return;
        const clone = selectedElement.element.cloneNode(true) as HTMLElement;
        clone.style.left = `${parseFloat(clone.style.left || '0') + 20}px`;``
        clone.style.top = `${parseFloat(clone.style.top || '0') + 20}px`;
        iframeDoc.querySelector('.poster-container')?.appendChild(clone);
        onSelectElement(clone, iframeDoc);
        setupElementObservers(clone);
        updateElementBounds(clone);
        onContentChange(getHtmlContent());
      }}
      disabled={!selectedElement}
    >
      <div ref={containerRef} className="flex-1 overflow-auto flex items-center justify-center p-8" style={{ backgroundColor: 'hsl(var(--background))', backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--muted-foreground) / 0.2) 1px, transparent 0)`, backgroundSize: '20px 20px', }} onClick={handleCanvasClick}>
        <div className="relative bg-transparent shadow-2xl rounded-lg overflow-hidden" style={{ width: `${iframeSize.width * zoom}px`, height: `${iframeSize.height * zoom}px`, transition: dragState.isDragging ? 'none' : 'width 0.2s ease-out, height 0.2s ease-out', }}>
          <div style={{ width: `${iframeSize.width}px`, height: `${iframeSize.height}px`, transform: `scale(${zoom})`, transformOrigin: 'top left', transition: dragState.isDragging ? 'none' : 'transform 0.2s ease-out', position: 'relative', }}>
            {htmlContent ? (
              <>
                <iframe ref={iframeRef} className="border-0 block" width={iframeSize.width} height={iframeSize.height} style={{ width: iframeSize.width, height: iframeSize.height, pointerEvents: 'auto', display: 'block' }} title="Design Canvas" />
                {selectedElement && !isEditing && (
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999, }}>
                    <SelectionOverlay bounds={selectedElement.bounds} zoom={1} />
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full bg-card flex flex-col items-center justify-center text-muted-foreground rounded-lg border border-border shadow-sm">
                <div className="text-6xl mb-4 grayscale opacity-50">📄</div>
                <div className="text-lg font-medium mb-2 text-foreground">No design loaded</div>
                <div className="text-sm">Select a template or generate a poster (1080×1080)</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </ElementContextMenu>
  );
});
import { useState, useCallback } from 'react';
import { EditorState, SelectedElement, ElementBounds, EditorTool } from '@/types/editor';

const initialState: EditorState = {
  zoom: 0.5,
  selectedElement: null,
  isEditing: false,
  isDragging: false,
  htmlContent: '',
  canvasWidth: 1080,
  canvasHeight: 1080,
  activeTool: 'select',
};

export function useEditorState() {
  const [state, setState] = useState<EditorState>(initialState);
  
  // History State
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const setZoom = useCallback((zoom: number) => {
    setState(prev => ({ ...prev, zoom: Math.max(0.1, Math.min(2, zoom)) }));
  }, []);

  const zoomIn = useCallback(() => {
    setState(prev => ({ ...prev, zoom: Math.min(2, prev.zoom + 0.1) }));
  }, []);

  const zoomOut = useCallback(() => {
    setState(prev => ({ ...prev, zoom: Math.max(0.1, prev.zoom - 0.1) }));
  }, []);

  const setActiveTool = useCallback((tool: EditorTool) => {
    setState(prev => ({ ...prev, activeTool: tool, selectedElement: tool !== 'select' ? null : prev.selectedElement }));
  }, []);

  const selectElement = useCallback((element: HTMLElement | null, iframeDoc?: Document) => {
    if (!element || !iframeDoc) {
      setState(prev => ({ ...prev, selectedElement: null, isEditing: false }));
      return;
    }

    const rect = element.getBoundingClientRect();
    const bounds: ElementBounds = {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    };

    const computedStyles = iframeDoc.defaultView?.getComputedStyle(element) || window.getComputedStyle(element);
    const tagName = element.tagName.toLowerCase();
    const isTextElement = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'a', 'li', 'td', 'th', 'label', 'button'].includes(tagName);
    const isImageElement = tagName === 'img' || (tagName === 'div' && computedStyles.backgroundImage !== 'none');

    const selected: SelectedElement = {
      element,
      bounds,
      computedStyles,
      tagName,
      isTextElement,
      isImageElement,
    };

    setState(prev => ({ ...prev, selectedElement: selected, isEditing: false }));
  }, []);

  const updateSelectedBounds = useCallback((bounds: ElementBounds) => {
    setState(prev => ({
      ...prev,
      selectedElement: prev.selectedElement ? { ...prev.selectedElement, bounds } : null,
    }));
  }, []);

  const clearSelection = useCallback(() => {
    setState(prev => ({ ...prev, selectedElement: null, isEditing: false }));
  }, []);

  const startEditing = useCallback(() => {
    setState(prev => ({ ...prev, isEditing: true }));
  }, []);

  const stopEditing = useCallback(() => {
    setState(prev => ({ ...prev, isEditing: false }));
  }, []);

  const setIsDragging = useCallback((isDragging: boolean) => {
    setState(prev => ({ ...prev, isDragging }));
  }, []);

  // Modified to reset history when loading a new template/file
  const setHtmlContent = useCallback((content: string) => {
    setState(prev => ({ ...prev, htmlContent: content, selectedElement: null }));
    setHistory([content]);
    setHistoryIndex(0);
  }, []);

  const setCanvasSize = useCallback((width: number, height: number) => {
    setState(prev => ({ ...prev, canvasWidth: width, canvasHeight: height }));
  }, []);

  const updateElementStyle = useCallback((property: string, value: string) => {
    if (state.selectedElement?.element) {
      state.selectedElement.element.style.setProperty(property, value);
      // Force re-read computed styles
      const iframeDoc = state.selectedElement.element.ownerDocument;
      const computedStyles = iframeDoc?.defaultView?.getComputedStyle(state.selectedElement.element) || window.getComputedStyle(state.selectedElement.element);
      setState(prev => ({
        ...prev,
        selectedElement: prev.selectedElement ? { ...prev.selectedElement, computedStyles } : null,
      }));
    }
  }, [state.selectedElement]);

  // --- History Management ---

  const addToHistory = useCallback((content: string) => {
    setHistory(prev => {
      const currentHistory = prev.slice(0, historyIndex + 1);
      // Prevent duplicate states
      if (currentHistory.length > 0 && currentHistory[currentHistory.length - 1] === content) {
        return prev;
      }
      const newHistory = [...currentHistory, content];
      // Limit history size to 50
      if (newHistory.length > 50) newHistory.shift();
      return newHistory;
    });
    setHistoryIndex(prev => {
       const currentHistory = history.slice(0, prev + 1);
       if (currentHistory.length > 0 && currentHistory[currentHistory.length - 1] === content) {
          return prev;
       }
       const newLength = prev + 1;
       return newLength >= 50 ? 49 : newLength;
    });
  }, [history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setState(prev => ({ ...prev, htmlContent: history[newIndex], selectedElement: null }));
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setState(prev => ({ ...prev, htmlContent: history[newIndex], selectedElement: null }));
    }
  }, [history, historyIndex]);

  return {
    state,
    setZoom,
    zoomIn,
    zoomOut,
    setActiveTool,
    selectElement,
    updateSelectedBounds,
    clearSelection,
    startEditing,
    stopEditing,
    setIsDragging,
    setHtmlContent,
    setCanvasSize,
    updateElementStyle,
    // History exports
    undo,
    redo,
    addToHistory,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
  };
}


// import { useState, useCallback, useRef, useEffect } from 'react';
// import { EditorState, SelectedElement, ElementBounds, EditorTool } from '@/types/editor';

// const initialState: EditorState = {
//   zoom: 0.5,
//   selectedElement: null,
//   isEditing: false,
//   isDragging: false,
//   htmlContent: '',
//   canvasWidth: 1080,
//   canvasHeight: 1080,
//   activeTool: 'select',
// };

// export function useEditorState() {
//   const [state, setState] = useState<EditorState>(initialState);
  
//   // History State
//   const [history, setHistory] = useState<string[]>([]);
//   const [historyIndex, setHistoryIndex] = useState(-1);
  
//   // NEW: RAF handle for smooth updates
//   const rafRef = useRef<number | null>(null);
//   const resizeObserverRef = useRef<ResizeObserver | null>(null);

//   const setZoom = useCallback((zoom: number) => {
//     setState(prev => ({ ...prev, zoom: Math.max(0.1, Math.min(2, zoom)) }));
//   }, []);

//   const zoomIn = useCallback(() => {
//     setState(prev => ({ ...prev, zoom: Math.min(2, prev.zoom + 0.1) }));
//   }, []);

//   const zoomOut = useCallback(() => {
//     setState(prev => ({ ...prev, zoom: Math.max(0.1, prev.zoom - 0.1) }));
//   }, []);

//   const setActiveTool = useCallback((tool: EditorTool) => {
//     setState(prev => ({ ...prev, activeTool: tool, selectedElement: tool !== 'select' ? null : prev.selectedElement }));
//   }, []);

//   // NEW: Optimized bounds calculation using RAF
//   const updateSelectedBoundsRealtime = useCallback((element: HTMLElement, iframeDoc: Document) => {
//     // Cancel any pending update
//     if (rafRef.current) {
//       cancelAnimationFrame(rafRef.current);
//     }

//     rafRef.current = requestAnimationFrame(() => {
//       const rect = element.getBoundingClientRect();
//       const bodyRect = iframeDoc.body.getBoundingClientRect();
      
//       const bounds: ElementBounds = {
//         x: rect.left - bodyRect.left,
//         y: rect.top - bodyRect.top,
//         width: rect.width,
//         height: rect.height,
//       };

//       const computedStyles = iframeDoc.defaultView?.getComputedStyle(element) || window.getComputedStyle(element);

//       setState(prev => ({
//         ...prev,
//         selectedElement: prev.selectedElement ? { 
//           ...prev.selectedElement, 
//           bounds,
//           computedStyles,
//         } : null,
//       }));
//     });
//   }, []);

//   const selectElement = useCallback((element: HTMLElement | null, iframeDoc?: Document) => {
//     // Cleanup previous ResizeObserver
//     if (resizeObserverRef.current) {
//       resizeObserverRef.current.disconnect();
//       resizeObserverRef.current = null;
//     }

//     if (!element || !iframeDoc) {
//       setState(prev => ({ ...prev, selectedElement: null, isEditing: false }));
//       return;
//     }

//     const rect = element.getBoundingClientRect();
//     const bodyRect = iframeDoc.body.getBoundingClientRect();
    
//     const bounds: ElementBounds = {
//       x: rect.left - bodyRect.left,
//       y: rect.top - bodyRect.top,
//       width: rect.width,
//       height: rect.height,
//     };

//     const computedStyles = iframeDoc.defaultView?.getComputedStyle(element) || window.getComputedStyle(element);
//     const tagName = element.tagName.toLowerCase();
//     const isTextElement = ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span', 'div', 'a', 'li', 'td', 'th', 'label', 'button'].includes(tagName);
//     const isImageElement = tagName === 'img' || (tagName === 'div' && computedStyles.backgroundImage !== 'none');

//     const selected: SelectedElement = {
//       element,
//       bounds,
//       computedStyles,
//       tagName,
//       isTextElement,
//       isImageElement,
//     };

//     setState(prev => ({ ...prev, selectedElement: selected, isEditing: false }));

//     // NEW: Set up ResizeObserver for continuous updates
//     resizeObserverRef.current = new ResizeObserver(() => {
//       updateSelectedBoundsRealtime(element, iframeDoc);
//     });
//     resizeObserverRef.current.observe(element);
//   }, [updateSelectedBoundsRealtime]);

//   const updateSelectedBounds = useCallback((bounds: ElementBounds) => {
//     setState(prev => ({
//       ...prev,
//       selectedElement: prev.selectedElement ? { ...prev.selectedElement, bounds } : null,
//     }));
//   }, []);

//   const clearSelection = useCallback(() => {
//     // Cleanup ResizeObserver
//     if (resizeObserverRef.current) {
//       resizeObserverRef.current.disconnect();
//       resizeObserverRef.current = null;
//     }
//     setState(prev => ({ ...prev, selectedElement: null, isEditing: false }));
//   }, []);

//   const startEditing = useCallback(() => {
//     setState(prev => ({ ...prev, isEditing: true }));
//   }, []);

//   const stopEditing = useCallback(() => {
//     setState(prev => ({ ...prev, isEditing: false }));
//   }, []);

//   const setIsDragging = useCallback((isDragging: boolean) => {
//     setState(prev => ({ ...prev, isDragging }));
//   }, []);

//   const setHtmlContent = useCallback((content: string) => {
//     setState(prev => ({ ...prev, htmlContent: content, selectedElement: null }));
//     setHistory([content]);
//     setHistoryIndex(0);
//   }, []);

//   const setCanvasSize = useCallback((width: number, height: number) => {
//     setState(prev => ({ ...prev, canvasWidth: width, canvasHeight: height }));
//   }, []);

//   const updateElementStyle = useCallback((property: string, value: string) => {
//     if (state.selectedElement?.element) {
//       const element = state.selectedElement.element;
      
//       // CRITICAL: Ensure box-sizing is set for accurate sizing
//       if ((property === 'width' || property === 'height') && !element.style.boxSizing) {
//         element.style.boxSizing = 'border-box';
//       }
      
//       // CRITICAL: Remove constraints that prevent shrinking
//       if (property === 'width') {
//         element.style.minWidth = '0';
//         element.style.maxWidth = 'none';
//       }
//       if (property === 'height') {
//         element.style.minHeight = '0';
//         element.style.maxHeight = 'none';
//       }
      
//       // Apply the style with !important to override any CSS rules
//       element.style.setProperty(property, value, 'important');
      
//       const iframeDoc = element.ownerDocument;
      
//       // Use RAF for smooth updates
//       updateSelectedBoundsRealtime(element, iframeDoc);
//     }
//   }, [state.selectedElement, updateSelectedBoundsRealtime]);

//   const addToHistory = useCallback((content: string) => {
//     setHistory(prev => {
//       const currentHistory = prev.slice(0, historyIndex + 1);
//       if (currentHistory.length > 0 && currentHistory[currentHistory.length - 1] === content) {
//         return prev;
//       }
//       const newHistory = [...currentHistory, content];
//       if (newHistory.length > 50) newHistory.shift();
//       return newHistory;
//     });
//     setHistoryIndex(prev => {
//        const currentHistory = history.slice(0, prev + 1);
//        if (currentHistory.length > 0 && currentHistory[currentHistory.length - 1] === content) {
//           return prev;
//        }
//        const newLength = prev + 1;
//        return newLength >= 50 ? 49 : newLength;
//     });
//   }, [history, historyIndex]);

//   const undo = useCallback(() => {
//     if (historyIndex > 0) {
//       const newIndex = historyIndex - 1;
//       setHistoryIndex(newIndex);
//       setState(prev => ({ ...prev, htmlContent: history[newIndex], selectedElement: null }));
//     }
//   }, [history, historyIndex]);

//   const redo = useCallback(() => {
//     if (historyIndex < history.length - 1) {
//       const newIndex = historyIndex + 1;
//       setHistoryIndex(newIndex);
//       setState(prev => ({ ...prev, htmlContent: history[newIndex], selectedElement: null }));
//     }
//   }, [history, historyIndex]);

//   // Cleanup on unmount
//   useEffect(() => {
//     return () => {
//       if (rafRef.current) {
//         cancelAnimationFrame(rafRef.current);
//       }
//       if (resizeObserverRef.current) {
//         resizeObserverRef.current.disconnect();
//       }
//     };
//   }, []);

//   return {
//     state,
//     setZoom,
//     zoomIn,
//     zoomOut,
//     setActiveTool,
//     selectElement,
//     updateSelectedBounds,
//     clearSelection,
//     startEditing,
//     stopEditing,
//     setIsDragging,
//     setHtmlContent,
//     setCanvasSize,
//     updateElementStyle,
//     undo,
//     redo,
//     addToHistory,
//     canUndo: historyIndex > 0,
//     canRedo: historyIndex < history.length - 1,
//     updateSelectedBoundsRealtime, // NEW: Export for use in Canvas
//   };
// }
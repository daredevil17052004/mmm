'use client'

import { useState, useCallback, useEffect, useRef } from 'react';
import { EditorToolbar } from './EditorToolbar';
import { TemplateSidebar } from './TemplateSidebar';
import { Canvas, CanvasRef } from './Canvas';
import { PropertiesPanel } from './PropertiesPanel';
import { AiChatPanel } from './AiChatPanel';
import { ActivityBar, SidebarTab } from './ActivityBar';
import { ElementsPanel } from './ElementsPanel';
import { AssetsPanel } from './AssetsPanel';
import { useEditorState } from '@/hooks/useEditorState';
import { useExport } from '@/hooks/useExport';
import { DesignTemplate, EditorTool } from '@/types/editor';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

export function DesignEditor() {
  const {
    state,
    setZoom,
    zoomIn,
    zoomOut,
    setActiveTool,
    selectElement,
    updateSelectedBounds,
    startEditing,
    stopEditing,
    setIsDragging,
    setHtmlContent,
    updateElementStyle,
    undo,
    redo,
    canUndo,
    canRedo,
    addToHistory
  } = useEditorState();

  const { exportAsPng, exportAsHtml } = useExport();
  const canvasRef = useRef<CanvasRef>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>();
  const [activeLeftTab, setActiveLeftTab] = useState<SidebarTab>('templates');

  useEffect(() => {
    if (state.selectedElement && activeLeftTab !== 'properties') {
      setActiveLeftTab('properties');
    }
  }, [state.selectedElement]);

  const handleSelectTemplate = useCallback(async (template: DesignTemplate) => {
    try {
      setSelectedTemplateId(template.id);
      const response = await fetch(template.path);
      const html = await response.text();
      setHtmlContent(html);
    } catch (error) {
      console.error('Failed to load template:', error);
    }
  }, [setHtmlContent]);

  const handleUploadHtml = useCallback((content: string) => {
    setSelectedTemplateId(undefined);
    setHtmlContent(content);
  }, [setHtmlContent]);

  const handleNewDesign = useCallback(() => {
    const blankHtml = `
<!DOCTYPE html>
<html>
<head>
<style>
  body { margin: 0; padding: 0; background: #ffffff; width: 1080px; height: 1080px; overflow: hidden; }
</style>
</head>
<body></body>
</html>
    `;
    setSelectedTemplateId(undefined);
    setHtmlContent(blankHtml);
    setZoom(0.5); 
  }, [setHtmlContent, setZoom]);

  const saveCurrentState = useCallback(() => {
    if (canvasRef.current) {
      const html = canvasRef.current.getHtmlContent();
      addToHistory(html);
    }
  }, [addToHistory]);

  const handleExportPng = useCallback(() => {
    const iframe = canvasRef.current?.getIframe() ?? null;
    exportAsPng(iframe);
  }, [exportAsPng]);

  const handleExportHtml = useCallback(() => {
    const iframe = canvasRef.current?.getIframe() ?? null;
    exportAsHtml(iframe);
  }, [exportAsHtml]);

  const handleZoomFit = useCallback(() => {
    setZoom(0.5);
  }, [setZoom]);

  const handleToolChange = useCallback((tool: EditorTool) => {
    setActiveTool(tool);
  }, [setActiveTool]);

  const handleAddText = useCallback(() => {
    if (!state.htmlContent) {
      handleNewDesign();
      setTimeout(() => {
        canvasRef.current?.addElement('text');
        setActiveLeftTab('properties');
        setActiveTool('select');
      }, 100);
    } else {
      canvasRef.current?.addElement('text');
      setActiveLeftTab('properties');
      setActiveTool('select');
    }
  }, [setActiveTool, state.htmlContent, handleNewDesign]);

  const handleAddShape = useCallback((type: 'rectangle' | 'circle' | 'line') => {
    if (!state.htmlContent) {
      handleNewDesign();
      setTimeout(() => {
        canvasRef.current?.addElement(type);
        setActiveLeftTab('properties');
        setActiveTool('select');
      }, 100);
    } else {
      canvasRef.current?.addElement(type);
      setActiveLeftTab('properties');
      setActiveTool('select');
    }
  }, [setActiveTool, state.htmlContent, handleNewDesign]);

  const handleAddImage = useCallback((url: string) => {
    if (!state.htmlContent) {
      handleNewDesign();
      setTimeout(() => {
        canvasRef.current?.addElement('image', url);
        setActiveTool('select');
      }, 100);
    } else {
      canvasRef.current?.addElement('image', url);
      setActiveTool('select');
    }
  }, [setActiveTool, state.htmlContent, handleNewDesign]);

  const handleZIndexChange = useCallback((action: 'front' | 'back' | 'forward' | 'backward') => {
    canvasRef.current?.changeZIndex(action);
  }, []);

  const handleStyleChange = useCallback((property: string, value: string) => {
    updateElementStyle(property, value);
    saveCurrentState();
  }, [updateElementStyle, saveCurrentState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (state.isEditing) return;

      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          if (canRedo) redo();
        } else {
          if (canUndo) undo();
        }
      }

      if (e.key === '+' || e.key === '=') {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoomIn();
        }
      } else if (e.key === '-') {
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          zoomOut();
        }
      } else if (e.key === '0' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleZoomFit();
      } else if (e.key === 'Escape') {
        selectElement(null);
        setActiveTool('select');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomIn, zoomOut, handleZoomFit, selectElement, setActiveTool, state.isEditing, undo, redo, canUndo, canRedo]);

  return (
    <div className="h-screen w-full flex flex-col bg-black text-white overflow-hidden font-sans">
      <div className="h-[44px] flex-none z-50 bg-black">
        <EditorToolbar
          zoom={state.zoom}
          activeTool={state.activeTool}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onToolChange={handleToolChange}
          onUploadHtml={handleUploadHtml}
          onExportPng={handleExportPng}
          onExportHtml={handleExportHtml}
          onZoomFit={handleZoomFit}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
        />
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        <ActivityBar
          activeTab={activeLeftTab}
          onTabChange={setActiveLeftTab}
        />

        <ResizablePanelGroup direction="horizontal" className="h-full w-full">
          {activeLeftTab && (
            <>
              <ResizablePanel
                defaultSize={20}
                minSize={15}
                maxSize={30}
                className="bg-black border-r border-neutral-800 flex flex-col transition-all duration-200 ease-in-out"
              >
                {activeLeftTab === 'templates' && (
                  <TemplateSidebar
                    onSelectTemplate={handleSelectTemplate}
                    onImportHtml={handleUploadHtml}
                    onNewDesign={handleNewDesign}
                    selectedTemplateId={selectedTemplateId}
                  />
                )}
                {activeLeftTab === 'elements' && (
                  <ElementsPanel
                    onAddText={handleAddText}
                    onAddShape={handleAddShape}
                  />
                )}
                {activeLeftTab === 'assets' && (
                  <AssetsPanel
                    onAddImage={handleAddImage}
                  />
                )}
                {activeLeftTab === 'properties' && (
                  <PropertiesPanel
                    selectedElement={state.selectedElement}
                    onStyleChange={handleStyleChange}
                    onZIndexChange={handleZIndexChange}
                  />
                )}
                {activeLeftTab === 'layers' && (
                  <div className="p-4 text-center text-neutral-500 text-sm flex flex-col items-center justify-center h-full">
                    <div className="mb-2 opacity-20">📚</div>
                    Layers panel coming soon
                  </div>
                )}
                {activeLeftTab === 'settings' && (
                  <div className="p-4 text-center text-neutral-500 text-sm flex flex-col items-center justify-center h-full">
                    <div className="mb-2 opacity-20">⚙️</div>
                    Settings panel coming soon
                  </div>
                )}
              </ResizablePanel>
              <ResizableHandle withHandle className="bg-neutral-800 hover:bg-neutral-700 transition-colors w-[1px]" />
            </>
          )}

          <ResizablePanel defaultSize={activeLeftTab ? 55 : 75} minSize={30}>
            <div className="h-full w-full bg-black relative flex flex-col overflow-hidden">
               {/* Pro Dot Pattern Background */}
              <div className="absolute inset-0 z-0 opacity-20 pointer-events-none"
                   style={{
                     backgroundImage: "radial-gradient(#404040 1px, transparent 1px)",
                     backgroundSize: "20px 20px"
                   }}
              />
              <Canvas
                ref={canvasRef}
                htmlContent={state.htmlContent}
                zoom={state.zoom}
                activeTool={state.activeTool}
                selectedElement={state.selectedElement}
                isEditing={state.isEditing}
                onSelectElement={selectElement}
                onUpdateBounds={updateSelectedBounds}
                onStartEditing={startEditing}
                onStopEditing={stopEditing}
                onSetDragging={setIsDragging}
                onContentChange={addToHistory}
              />
            </div>
          </ResizablePanel>

          <ResizableHandle withHandle className="bg-neutral-800 hover:bg-neutral-700 transition-colors w-[1px]" />

          <ResizablePanel defaultSize={25} minSize={20} maxSize={40} className="bg-black border-l border-neutral-800">
            <AiChatPanel
              selectedElement={state.selectedElement}
              onStyleChange={handleStyleChange}
              onZIndexChange={handleZIndexChange}
            />
          </ResizablePanel>

        </ResizablePanelGroup>
      </div>
    </div>
  );
}
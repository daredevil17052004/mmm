'use client';

import { createContext, useContext, useRef, useState } from 'react';
import type { Canvas } from 'fabric';

/* -------------------- Types -------------------- */
type CanvasContextType = {
  editor: Canvas | null;
  setEditor: (canvas: Canvas) => void;

  /* Hidden HTML renderer ref (nullable) */
  htmlContainerRef: React.RefObject<HTMLDivElement | null>;
};

/* -------------------- Context -------------------- */
const CanvasContext = createContext<CanvasContextType | null>(null);

/* -------------------- Provider -------------------- */
export const CanvasProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [editor, setEditor] = useState<Canvas | null>(null);

  /* Correctly typed nullable ref */
  const htmlContainerRef = useRef<HTMLDivElement | null>(null);

  return (
    <CanvasContext.Provider
      value={{
        editor,
        setEditor,
        htmlContainerRef,
      }}
    >
      {children}
    </CanvasContext.Provider>
  );
};

/* -------------------- Hook -------------------- */
export const useCanvas = () => {
  const ctx = useContext(CanvasContext);
  if (!ctx) {
    throw new Error('useCanvas must be used inside CanvasProvider');
  }
  return ctx;
};

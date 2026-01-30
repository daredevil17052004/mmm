import type { Canvas } from 'fabric';

export const exportCanvas = (canvas: Canvas) => {
  const DESIGN_WIDTH = 1080;
  const DESIGN_HEIGHT = 1080;

  const scaleFactor = window.devicePixelRatio || 1;

  const dataURL = canvas.toDataURL({
    format: 'png',
    quality: 1,
    width: DESIGN_WIDTH,
    height: DESIGN_HEIGHT,
    multiplier: scaleFactor,
    enableRetinaScaling: false,
  });

  const link = document.createElement('a');
  link.href = dataURL;
  link.download = 'design.png';
  link.click();
};

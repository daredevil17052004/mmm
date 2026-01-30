import { ElementBounds } from '@/types/editor';

interface SelectionOverlayProps {
  bounds: ElementBounds;
  zoom: number;
}

export function SelectionOverlay({ bounds, zoom }: SelectionOverlayProps) {
  // All sizes are constant since we're in screen space now
  const handleSize = 10;
  const borderWidth = 2;
  const fontSize = 10;
  const padding = 4;
  const borderRadius = 2;

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: bounds.x,
        top: bounds.y,
        width: bounds.width,
        height: bounds.height,
      }}
    >
      {/* Selection border */}
      <div 
        className="absolute inset-0"
        style={{ 
          borderWidth: `${borderWidth}px`,
          borderStyle: 'solid',
          borderColor: 'hsl(45 100% 50%)',
          borderRadius: `${borderRadius}px`,
          boxShadow: `0 0 0 1px rgba(255, 200, 0, 0.5), 0 0 12px rgba(255, 200, 0, 0.4)`,
        }} 
      />
      


      {/* Size indicator */}
      <div 
        className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-bold flex items-center justify-center"
        style={{
          bottom: `-32px`,
          fontSize: `${fontSize}px`,
          padding: `${padding}px ${padding * 2}px`,
          borderRadius: `${4}px`,
          backgroundColor: 'hsl(45 100% 50%)',
          color: 'hsl(0 0% 10%)',
          boxShadow: `0 2px 6px rgba(0,0,0,0.3)`,
        }}
      >
        {Math.round(bounds.width)} × {Math.round(bounds.height)}
      </div>
    </div>
  );
}


// Design types for database mapping
export interface Design {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  canvasData: string; // JSON serialized fabric canvas
  thumbnail?: string;
  backgroundColor?: string;
  width: number;
  height: number;
}

export interface DesignElement {
  id: string;
  designId: string;
  type: 'text' | 'shape' | 'image' | 'group';
  fabricData: string; // JSON serialized fabric object
  zIndex: number;
}

// Generate unique design ID
export const generateDesignId = (): string => {
  return `design_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

// Generate unique element ID
export const generateElementId = (): string => {
  return `elem_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
};

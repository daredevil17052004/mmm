import { 
  Canvas as FabricCanvas, 
  Rect, 
  Textbox, 
  Polygon, 
  FabricObject, 
  FabricImage, 
  ActiveSelection,
  Shadow,
  Gradient
} from 'fabric';

import { generateElementId } from '@/types/design';

// ==========================================
// --- 1. PARSER INTERNAL TYPES ---
// ==========================================

export interface ParsedElement {
  id: string; 
  type: 'text' | 'rect' | 'polygon' | 'image' | 'container';
  content?: string;
  imageUrl?: string;
  styles: {
    left: number;
    top: number;
    width: number;
    height: number;
    paddingTop: number;
    paddingRight: number;
    paddingBottom: number;
    paddingLeft: number;
    backgroundColor?: string;
    backgroundImage?: string;
    backgroundGradient?: string;
    color?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: string | number; 
    fontStyle?: string;
    textDecoration?: string;
    textTransform?: string; 
    lineHeight?: number;
    letterSpacing?: number;
    textAlign?: string;
    textStrokeColor?: string;
    textStrokeWidth?: number;
    shadow?: {
      color: string;
      blur: number;
      offsetX: number;
      offsetY: number;
    } | null;
    borderRadius?: number;
    borderColor?: string;
    borderWidth?: number;
    boxShadow?: string;
    opacity?: number;
    angle?: number;        
    points?: {x: number, y: number}[]; 
  };
  children?: ParsedElement[];
  cssText?: string;
}

export interface ParsedHTML {
  elements: ParsedElement[];
  backgroundColor?: string;
  backgroundImage?: string;
  backgroundGradient?: string;
  styles: string;
  fontUrls: string[]; 
  uniqueFonts: string[]; 
}

// ==========================================
// --- 2. HELPER FUNCTIONS ---
// ==========================================

const rgbToHex = (color: string): string => {
  if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') return 'transparent';
  if (color.startsWith('#')) return color;
  const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]);
    const g = parseInt(rgbMatch[2]);
    const b = parseInt(rgbMatch[3]);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }
  return color;
};

// --- UPDATED GRADIENT PARSER ---
const parseCSSGradient = (gradientStr: string, width: number, height: number): Gradient<'linear'> | null => {
  if (!gradientStr || !gradientStr.includes('linear-gradient')) return null;

  // FIX: Fabric cannot handle multiple background images (e.g. grid patterns).
  // If we detect multiple gradients (comma separated), we return null 
  // to force the renderer to fall back to the solid background color.
  if (gradientStr.split('linear-gradient').length > 2) {
    return null; 
  }

  try {
    const isDeg = gradientStr.includes('deg');
    let coords = { x1: 0, y1: 0, x2: 0, y2: height }; 

    if (isDeg) {
      if (gradientStr.includes('90deg')) coords = { x1: 0, y1: 0, x2: width, y2: 0 };
      else if (gradientStr.includes('180deg')) coords = { x1: 0, y1: 0, x2: 0, y2: height };
      else if (gradientStr.includes('45deg')) coords = { x1: 0, y1: 0, x2: width, y2: height };
    }

    const colors = gradientStr.match(/(#[0-9a-f]{3,6}|rgba?\(.*?\))/g);
    if (!colors || colors.length < 2) return null;

    const colorStops = colors.map((color, index) => ({
      offset: index / (colors.length - 1),
      color: color
    }));

    return new Gradient<'linear'>({
      type: 'linear',
      coords: coords,
      colorStops: colorStops
    });
  } catch (e) {
    return null;
  }
};

const parseBackgroundImage = (bgImage: string): { type: 'image' | 'gradient'; value: string } | null => {
  if (!bgImage || bgImage === 'none') return null;
  if (bgImage.includes('gradient')) return { type: 'gradient', value: bgImage };
  const urlMatch = bgImage.match(/url\(['"]?([^'"]+)['"]?\)/);
  return urlMatch ? { type: 'image', value: urlMatch[1] } : null;
};

const parseTextShadow = (shadowStr: string): { shadow: any, strokeWidth: number, strokeColor: string } => {
  if (!shadowStr || shadowStr === 'none') return { shadow: null, strokeWidth: 0, strokeColor: '' };

  if (shadowStr.includes(',')) {
    const colorMatch = shadowStr.match(/(#[0-9a-f]{3,6}|rgba?\(.*?\))/);
    return { 
      shadow: null, 
      strokeWidth: 1.5, 
      strokeColor: colorMatch ? colorMatch[0] : '#000000' 
    };
  }

  const parts = shadowStr.match(/(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(.*)/);
  if (parts) {
    return {
      shadow: {
        offsetX: parseFloat(parts[1]),
        offsetY: parseFloat(parts[2]),
        blur: parseFloat(parts[3]),
        color: parts[4]
      },
      strokeWidth: 0,
      strokeColor: ''
    };
  }
  return { shadow: null, strokeWidth: 0, strokeColor: '' };
};

const getRotationAngle = (transform: string): number => {
  if (!transform || transform === 'none') return 0;
  const values = transform.split('(')[1]?.split(')')[0]?.split(',');
  if (!values || values.length < 2) return 0;
  const a = parseFloat(values[0]);
  const b = parseFloat(values[1]);
  return Math.round(Math.atan2(b, a) * (180 / Math.PI));
};

const parseClipPathToPoints = (clipPath: string, width: number, height: number): {x: number, y: number}[] | undefined => {
  if (!clipPath || !clipPath.includes('polygon')) return undefined;
  const polygonMatch = clipPath.match(/polygon\(([^)]+)\)/);
  if (!polygonMatch) return undefined;

  return polygonMatch[1].split(',').map(pair => {
    const [xStr, yStr] = pair.trim().split(/\s+/);
    const x = xStr.includes('%') ? (parseFloat(xStr) / 100) * width : parseFloat(xStr);
    const y = yStr.includes('%') ? (parseFloat(yStr) / 100) * height : parseFloat(yStr);
    return { x, y };
  });
};

const cleanFontFamily = (fontFamily: string): string => {
  if (!fontFamily) return 'Arial';
  return fontFamily.replace(/['"]/g, '').split(',')[0].trim();
};

const getComputedCssText = (style: CSSStyleDeclaration): string => {
  const properties = [
    'background-color', 'background-image', 'color', 'font-size', 
    'font-family', 'font-weight', 'font-style', 'text-decoration', 
    'text-transform', 'line-height', 'letter-spacing', 'text-align', 
    'border-radius', 'border-width', 'border-color', 'border-style', 
    'box-shadow', 'opacity', 'transform', 'width', 'height', 'left', 'top', 
    'display', 'padding', 'margin', 'z-index', 'clip-path'
  ];
  return properties.map(prop => {
    const val = style.getPropertyValue(prop);
    return val ? `${prop}: ${val}` : '';
  }).filter(Boolean).join('; ');
};

// ==========================================
// --- 3. FONT LOADER ---
// ==========================================

const extractFontUrls = (htmlString: string): string[] => {
  const urls: string[] = [];
  const linkRegex = /<link[^>]+href=["']([^"']+)["'][^>]*>/g;
  let match;
  while ((match = linkRegex.exec(htmlString)) !== null) {
    if (match[1].includes('fonts.googleapis.com')) urls.push(match[1]);
  }
  const importRegex = /@import\s+url\(['"]?([^'"\)]+)['"]?\)/g;
  while ((match = importRegex.exec(htmlString)) !== null) {
    if (match[1].includes('fonts.googleapis.com')) urls.push(match[1]);
  }
  return urls;
};

const loadFonts = async (fontUrls: string[], uniqueFonts: string[]) => {
  if (!fontUrls.length && !uniqueFonts.length) return;

  fontUrls.forEach(url => {
    if (!document.querySelector(`link[href="${url}"]`)) {
      const link = document.createElement('link');
      link.href = url;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
  });

  const dummyDiv = document.createElement('div');
  dummyDiv.style.position = 'absolute';
  dummyDiv.style.top = '-9999px';
  dummyDiv.style.visibility = 'hidden';

  uniqueFonts.forEach(font => {
    const span = document.createElement('span');
    span.style.fontFamily = font;
    span.textContent = 'Aa';
    dummyDiv.appendChild(span);
  });
  document.body.appendChild(dummyDiv);

  const fontPromises = uniqueFonts.map(font => {
    return document.fonts.load(`1em "${font}"`);
  });

  await Promise.all(fontPromises);
  await document.fonts.ready;

  setTimeout(() => {
    if (document.body.contains(dummyDiv)) document.body.removeChild(dummyDiv);
  }, 1000);
};

// ==========================================
// --- 4. MAIN PARSER ---
// ==========================================

export const parseHTMLToElements = (htmlString: string): ParsedHTML => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  const elements: ParsedElement[] = [];
  const uniqueFonts = new Set<string>();

  const fontUrls = extractFontUrls(htmlString);

  const tempContainer = document.createElement('div');
  tempContainer.style.position = 'absolute';
  tempContainer.style.top = '0';
  tempContainer.style.left = '0';
  tempContainer.style.visibility = 'hidden';
  tempContainer.style.width = '1920px'; 
  tempContainer.innerHTML = htmlString;
  document.body.appendChild(tempContainer);

  let rootElement = tempContainer.querySelector('.poster-container');
  if (!rootElement) {
    const body = tempContainer.querySelector('body');
    rootElement = body?.firstElementChild || body || tempContainer;
  }

  const rootRect = rootElement.getBoundingClientRect();
  const rootOffsetX = rootRect.left;
  const rootOffsetY = rootRect.top;

  const processElement = (element: Element): ParsedElement | null => {
    if (element.nodeType !== Node.ELEMENT_NODE) return null;
    if (['SCRIPT', 'STYLE', 'META', 'LINK', 'HEAD', 'HTML', 'NOSCRIPT', 'BODY'].includes(element.tagName)) return null;

    const computedStyle = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    const left = rect.left - rootOffsetX;
    const top = rect.top - rootOffsetY;
    const width = rect.width;
    const height = rect.height;

    const paddingTop = parseFloat(computedStyle.paddingTop) || 0;
    const paddingRight = parseFloat(computedStyle.paddingRight) || 0;
    const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0;
    const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0;

    const angle = getRotationAngle(computedStyle.transform);
    const clipPath = computedStyle.getPropertyValue('clip-path');
    const points = parseClipPathToPoints(clipPath, width, height);

    const fontSize = parseFloat(computedStyle.fontSize) || 16;
    const fontFamily = cleanFontFamily(computedStyle.fontFamily);

    const fontWeightStr = computedStyle.fontWeight;
    const fontWeight = !isNaN(Number(fontWeightStr)) ? Number(fontWeightStr) : fontWeightStr;

    if (fontFamily && fontFamily !== 'Arial' && fontFamily !== 'Times New Roman') {
      uniqueFonts.add(fontFamily);
    }

    let lineHeight = 1.2; 
    const lhStr = computedStyle.lineHeight;
    if (lhStr === 'normal') lineHeight = 1.2;
    else if (lhStr.endsWith('px')) lineHeight = parseFloat(lhStr) / fontSize;
    else lineHeight = parseFloat(lhStr) || 1.2;

    const textShadow = computedStyle.textShadow;
    const { shadow, strokeWidth, strokeColor } = parseTextShadow(textShadow);

    const isImage = element.tagName === 'IMG';

    const parsed: ParsedElement = {
      id: generateElementId(), 
      type: points ? 'polygon' : isImage ? 'image' : 'container',
      imageUrl: isImage ? (element as HTMLImageElement).src : undefined,
      content: Array.from(element.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent?.trim())
        .filter(Boolean)
        .join(' '),
      styles: {
        left, top, width, height,
        paddingTop, paddingRight, paddingBottom, paddingLeft,
        backgroundColor: rgbToHex(computedStyle.backgroundColor),
        backgroundImage: computedStyle.backgroundImage !== 'none' ? computedStyle.backgroundImage : undefined,
        color: rgbToHex(computedStyle.color),
        fontSize,
        fontFamily,
        fontWeight, 
        fontStyle: computedStyle.fontStyle,
        textDecoration: computedStyle.textDecoration,
        textTransform: computedStyle.textTransform, 
        lineHeight,
        letterSpacing: parseFloat(computedStyle.letterSpacing) || 0,
        textAlign: computedStyle.textAlign,
        borderRadius: parseInt(computedStyle.borderRadius) || 0,
        borderColor: rgbToHex(computedStyle.borderColor),
        borderWidth: parseInt(computedStyle.borderWidth) || 0,
        opacity: parseFloat(computedStyle.opacity) || 1,
        angle: angle,
        points: points,
        shadow: shadow,
        textStrokeColor: strokeColor,
        textStrokeWidth: strokeWidth,
        boxShadow: computedStyle.boxShadow
      },
      children: [],
      cssText: getComputedCssText(computedStyle),
    };

    Array.from(element.children).forEach(child => {
      const childParsed = processElement(child);
      if (childParsed) parsed.children?.push(childParsed);
    });

    return parsed;
  };

  const rootParsed = processElement(rootElement);
  if (rootParsed) {
    elements.push(rootParsed);
  }

  document.body.removeChild(tempContainer);

  return { 
    elements, 
    styles: '', 
    fontUrls,
    uniqueFonts: Array.from(uniqueFonts)
  };
};

// ==========================================
// --- 5. FABRIC OBJECT GENERATOR ---
// ==========================================

export const createFabricObjects = async (
  parsedHTML: ParsedHTML,
  canvas: FabricCanvas
): Promise<FabricObject[]> => {
  const objects: FabricObject[] = [];

  if (parsedHTML.fontUrls.length > 0 || parsedHTML.uniqueFonts.length > 0) {
    await loadFonts(parsedHTML.fontUrls, parsedHTML.uniqueFonts);
  }

  canvas.backgroundColor = '#ffffff';

  const createElementsFromNode = async (element: ParsedElement): Promise<FabricObject[]> => {
    const { styles, content, imageUrl } = element;
    const result: FabricObject[] = [];

    // 1. IMAGES
    if (element.type === 'image' && imageUrl) {
      try {
        const img = await FabricImage.fromURL(imageUrl, { crossOrigin: 'anonymous' });
        img.set({
          left: styles.left,
          top: styles.top,
          scaleX: styles.width / (img.width || 1),
          scaleY: styles.height / (img.height || 1),
          opacity: styles.opacity || 1,
          angle: styles.angle || 0,
        });
        (img as any).elementId = element.id; 
        result.push(img);
        return result; 
      } catch (e) {
        console.error('Failed to load image:', imageUrl);
      }
    }

    // 2. POLYGONS
    if (element.type === 'polygon' && styles.points) {
       const poly = new Polygon(styles.points, {
          left: styles.left,
          top: styles.top,
          fill: styles.backgroundColor || '#000000',
          stroke: styles.borderColor || 'transparent',
          strokeWidth: styles.borderWidth || 0,
          opacity: styles.opacity || 1,
          angle: styles.angle || 0,
       });
       (poly as any).elementId = element.id;
       result.push(poly);
       return result; 
    }

    // 3. RECTANGLES
    const hasBackground = styles.backgroundColor && styles.backgroundColor !== 'transparent';
    const hasBorder = styles.borderWidth && styles.borderWidth > 0;
    const hasGradient = styles.backgroundImage && styles.backgroundImage.includes('gradient');

    if (hasBackground || hasBorder || hasGradient) {
      // Default to the solid color
      let fill: string | Gradient<'linear'> = styles.backgroundColor || 'transparent';

      // Attempt to parse gradient. If it fails (returns null), 'fill' stays as the solid color.
      if (hasGradient && styles.backgroundImage) {
         const grad = parseCSSGradient(styles.backgroundImage, styles.width, styles.height);
         if (grad) fill = grad;
      }

      const rect = new Rect({
        left: styles.left,
        top: styles.top,
        width: styles.width,
        height: styles.height,
        fill: fill,
        stroke: styles.borderColor || 'transparent',
        strokeWidth: styles.borderWidth || 0,
        rx: styles.borderRadius,
        ry: styles.borderRadius,
        opacity: styles.opacity || 1,
        angle: styles.angle || 0,
      });

      if (styles.boxShadow && styles.boxShadow !== 'none') {
         const parts = styles.boxShadow.match(/(-?[\d.]+)px\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+(.*)/);
         if (parts) {
            rect.set('shadow', new Shadow({
                offsetX: parseFloat(parts[1]),
                offsetY: parseFloat(parts[2]),
                blur: parseFloat(parts[3]),
                color: parts[4]
            }));
         }
      }

      if (!content) {
         (rect as any).elementId = element.id;
      } else {
         (rect as any).elementId = element.id + '_bg'; 
      }
      result.push(rect);
    }

    // 4. TEXT
    if (content) {
      const effectiveWidth = styles.width - (styles.paddingLeft + styles.paddingRight);
      const ls = styles.letterSpacing || 0;
      const fs = styles.fontSize || 16;
      const charSpacing = (ls * 1000) / fs;

      let finalContent = content;
      if (styles.textTransform === 'uppercase') finalContent = content.toUpperCase();
      else if (styles.textTransform === 'lowercase') finalContent = content.toLowerCase();

      const text = new Textbox(finalContent, {
        left: styles.left + styles.paddingLeft,
        top: styles.top + styles.paddingTop,
        width: effectiveWidth > 0 ? effectiveWidth : styles.width,

        fontSize: styles.fontSize,
        fontFamily: styles.fontFamily,
        fontWeight: styles.fontWeight as string | number,
        fontStyle: styles.fontStyle === 'italic' ? 'italic' : 'normal',
        fill: styles.color || '#000000',
        opacity: styles.opacity || 1,
        textAlign: styles.textAlign as any,
        lineHeight: styles.lineHeight,
        splitByGrapheme: false,
        angle: styles.angle || 0,

        objectCaching: false, 
        charSpacing: charSpacing,

        stroke: styles.textStrokeColor,
        strokeWidth: styles.textStrokeWidth,
      });

      if (styles.shadow) {
        text.set('shadow', new Shadow(styles.shadow));
      }

      (text as any).elementId = element.id;
      result.push(text);
    }

    return result;
  };

  const processElements = async (elems: ParsedElement[]) => {
    for (const elem of elems) {
      const objs = await createElementsFromNode(elem);
      if (objs.length > 0) {
        objs.forEach(obj => {
          objects.push(obj);
          canvas.add(obj);
        });
      }
      if (elem.children && elem.children.length > 0) {
        await processElements(elem.children);
      }
    }
  };

  await processElements(parsedHTML.elements);

  // --- AUTO-SCALE & FIT ---
  const allObjects = canvas.getObjects();

  if (allObjects.length > 0) {
    const group = new ActiveSelection(allObjects, { canvas: canvas });

    const cvsWidth = canvas.width || 1080;
    const cvsHeight = canvas.height || 1080;

    const scaleX = cvsWidth / group.width;
    const scaleY = cvsHeight / group.height;
    const scale = Math.min(scaleX, scaleY) * 0.95; 

    const centeredLeft = (cvsWidth - (group.width * scale)) / 2;
    const centeredTop = (cvsHeight - (group.height * scale)) / 2;

    group.set({
        scaleX: scale,
        scaleY: scale,
        left: centeredLeft,
        top: centeredTop,
        originX: 'left',
        originY: 'top'
    });

    group.setCoords(); 

    canvas.setActiveObject(group);
    canvas.discardActiveObject(); 
  }

  canvas.requestRenderAll();

  return objects;
};


// import * as fabric from 'fabric'; 
// import html2canvas from 'html2canvas';

// export const importHybridHtml = async (htmlString: string, canvas: fabric.Canvas) => {
//   if (!htmlString || !canvas) return;

//   // 1. Create a hidden sandbox to render the HTML
//   const container = document.createElement('div');
//   container.style.position = 'absolute';
//   container.style.top = '-9999px';
//   container.style.left = '-9999px';
//   container.style.visibility = 'hidden'; 
//   container.innerHTML = htmlString;
//   document.body.appendChild(container);

//   // Allow a brief moment for styles to settle
//   await new Promise(r => setTimeout(r, 500));

//   const rootElement = container.querySelector('.poster, .poster-container, .canvas-shell') || container.firstElementChild as HTMLElement;

//   if (!rootElement) {
//     console.error("No valid root element found in HTML.");
//     document.body.removeChild(container);
//     return;
//   }

//   const rootRect = rootElement.getBoundingClientRect();

//   // 2. Extract Editable Elements (Text & Images)
//   const extractedObjects: fabric.Object[] = [];

//   // A. Text Extraction
//   const textNodes = rootElement.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, li, a');
//   textNodes.forEach((node) => {
//     const el = node as HTMLElement;
//     const style = window.getComputedStyle(el);
//     const rect = el.getBoundingClientRect();

//     // Skip invisible or empty text
//     if (!el.innerText.trim() || style.opacity === '0' || style.display === 'none') return;

//     const textObj = new fabric.Textbox(el.innerText, {
//       left: rect.left - rootRect.left,
//       top: rect.top - rootRect.top,
//       width: rect.width,
//       fontSize: parseFloat(style.fontSize),
//       fontFamily: style.fontFamily.replace(/['"]/g, ''),
//       fontWeight: style.fontWeight as string | number,
//       fill: style.color,
//       textAlign: style.textAlign as string,
//       lineHeight: 1.2
//     });

//     extractedObjects.push(textObj);
//     el.style.opacity = '0'; // Hide from background snapshot
//   });

//   // B. Image Extraction
//   const imgNodes = rootElement.querySelectorAll('img');
//   const imagePromises = Array.from(imgNodes).map(async (node) => {
//     const el = node as HTMLImageElement;
//     const rect = el.getBoundingClientRect();
//     if (!el.src) return;

//     try {
//       // Try to load the image into Fabric
//       const img = await fabric.Image.fromURL(el.src, { crossOrigin: 'anonymous' });

//       img.set({
//         left: rect.left - rootRect.left,
//         top: rect.top - rootRect.top,
//         scaleX: rect.width / (img.width || 1),
//         scaleY: rect.height / (img.height || 1),
//       });

//       extractedObjects.push(img);
//       el.style.opacity = '0'; // Hide from background snapshot
//     } catch (err) {
//       console.warn("Could not load image:", el.src);
//       // We do NOT hide the HTML image if it failed to load in Fabric, 
//       // so it might at least show up in the background snapshot.
//     }
//   });

//   await Promise.all(imagePromises);

//   // 3. Snapshot Background (Wrapped in Try/Catch)
//   try {
//     container.style.visibility = 'visible'; 

//     const canvasSnapshot = await html2canvas(rootElement as HTMLElement, {
//       backgroundColor: null,
//       scale: 2, 
//       logging: false,
//       useCORS: true, // Attempt to load external images
//       allowTaint: true, // Allow tainted images (might break export later, but better than blank)
//       ignoreElements: (element) => {
//         // Ignore the specific broken image to prevent html2canvas from crashing
//         if (element.tagName === 'IMG' && (element as HTMLImageElement).src.includes('example.com')) {
//           return true;
//         }
//         return false;
//       }
//     });

//     // Clear and set dimensions
//     canvas.clear();
//     canvas.setWidth(rootRect.width);
//     canvas.setHeight(rootRect.height);

//     const bgImage = new fabric.Image(canvasSnapshot);
//     bgImage.set({
//       selectable: false,
//       evented: false,
//       scaleX: rootRect.width / canvasSnapshot.width,
//       scaleY: rootRect.height / canvasSnapshot.height,
//       left: 0, 
//       top: 0
//     });
//     canvas.add(bgImage);
//     canvas.sendObjectBackwards(bgImage);

//   } catch (bgError) {
//     console.error("Background snapshot failed (likely CORS). Using solid color fallback.", bgError);

//     // Fallback: Just set a white background if html2canvas fails
//     canvas.clear();
//     canvas.setWidth(rootRect.width);
//     canvas.setHeight(rootRect.height);
//     canvas.backgroundColor = '#ffffff';
//   }

//   // 4. Clean up and Render
//   document.body.removeChild(container);

//   // Add the extracted text/images regardless of whether background worked
//   extractedObjects.forEach(obj => canvas.add(obj));
//   canvas.renderAll();
// };


// import * as fabric from 'fabric'; 
// import html2canvas from 'html2canvas';

// export const importHybridHtml = async (htmlString: string, canvas: fabric.Canvas) => {
//   if (!htmlString || !canvas) return;

//   // 1. Sandbox the HTML
//   const container = document.createElement('div');
//   container.style.position = 'absolute';
//   container.style.top = '-9999px';
//   container.style.left = '-9999px';
//   container.style.width = '1080px'; // Force a standard width
//   container.style.visibility = 'hidden'; 
//   container.innerHTML = htmlString;
//   document.body.appendChild(container);

//   // Wait for fonts/styles
//   await new Promise(r => setTimeout(r, 500));

//   // Find root
//   const rootElement = container.querySelector('.poster, .poster-container, .canvas-shell, body > div') as HTMLElement || container.firstElementChild as HTMLElement;

//   if (!rootElement) {
//     console.error("No valid root element found.");
//     document.body.removeChild(container);
//     return;
//   }

//   const rootRect = rootElement.getBoundingClientRect();
//   const computedStyle = window.getComputedStyle(rootElement);

//   // --- STEP 2: Extract Editable Layers (Text & Images) ---
//   const extractedObjects: fabric.Object[] = [];

//   // A. Extract Text
//   const textNodes = rootElement.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, a');
//   textNodes.forEach((node) => {
//     const el = node as HTMLElement;
//     // Skip containers, only get leaf nodes with text
//     if (el.children.length > 0 && el.innerText !== el.childNodes[0].nodeValue) return;

//     const style = window.getComputedStyle(el);
//     const rect = el.getBoundingClientRect();

//     if (!el.innerText.trim() || style.opacity === '0' || style.display === 'none') return;

//     const textObj = new fabric.Textbox(el.innerText, {
//       left: rect.left - rootRect.left,
//       top: rect.top - rootRect.top,
//       width: rect.width,
//       fontSize: parseFloat(style.fontSize),
//       fontFamily: style.fontFamily.replace(/['"]/g, ''),
//       fontWeight: style.fontWeight as string | number,
//       fill: style.color, // This ensures white text stays white
//       textAlign: style.textAlign as string,
//       lineHeight: parseFloat(style.lineHeight) / parseFloat(style.fontSize) || 1.2,
//       originX: 'left',
//       originY: 'top'
//     });

//     extractedObjects.push(textObj);
//     el.style.opacity = '0'; // Hide from background snapshot
//   });

//   // B. Extract <img> Tags
//   const imgNodes = rootElement.querySelectorAll('img');
//   const imagePromises = Array.from(imgNodes).map(async (node) => {
//     const el = node as HTMLImageElement;
//     const rect = el.getBoundingClientRect();
//     if (!el.src) return;

//     try {
//       const img = await fabric.Image.fromURL(el.src, { crossOrigin: 'anonymous' });
//       img.set({
//         left: rect.left - rootRect.left,
//         top: rect.top - rootRect.top,
//         scaleX: rect.width / (img.width || 1),
//         scaleY: rect.height / (img.height || 1),
//       });
//       extractedObjects.push(img);
//       el.style.opacity = '0';
//     } catch (err) {
//       console.warn("Foreground Image CORS error:", el.src);
//     }
//   });

//   await Promise.all(imagePromises);

//   // --- STEP 3: Handle Background (Dual Strategy) ---

//   canvas.clear();
//   canvas.setWidth(rootRect.width);
//   canvas.setHeight(rootRect.height);

//   // STRATEGY A: Try html2canvas first (Best for gradients, borders, shadows)
//   let backgroundAdded = false;
//   try {
//     container.style.visibility = 'visible';

//     const canvasSnapshot = await html2canvas(rootElement, {
//       backgroundColor: null,
//       scale: 2,
//       logging: false,
//       useCORS: true,
//       allowTaint: true,
//       ignoreElements: (el) => el.tagName === 'IMG' || (el as HTMLElement).style.opacity === '0'
//     });

//     const bgImg = new fabric.Image(canvasSnapshot);
//     bgImg.set({
//       selectable: false,
//       evented: false,
//       scaleX: rootRect.width / canvasSnapshot.width,
//       scaleY: rootRect.height / canvasSnapshot.height,
//     });
//     canvas.add(bgImg);
//     canvas.sendObjectBackwards(bgImg);
//     backgroundAdded = true;

//   } catch (err) {
//     console.error("html2canvas failed (likely CORS). Attempting manual background extraction.");
//   }

//   // STRATEGY B: Manual Fallback if html2canvas failed OR result is empty
//   if (!backgroundAdded) {
//     // 1. Try to extract CSS background-image URL
//     const bgUrlMatch = computedStyle.backgroundImage.match(/url\(['"]?(.*?)['"]?\)/);
//     if (bgUrlMatch && bgUrlMatch[1]) {
//       try {
//         const bgUrl = bgUrlMatch[1];
//         const fabricBg = await fabric.Image.fromURL(bgUrl, { crossOrigin: 'anonymous' });
//         fabricBg.set({
//           scaleX: rootRect.width / (fabricBg.width || 1),
//           scaleY: rootRect.height / (fabricBg.height || 1),
//           selectable: false,
//           evented: false
//         });
//         canvas.add(fabricBg);
//         canvas.sendObjectBackwards(fabricBg);
//         backgroundAdded = true;
//       } catch (e) {
//         console.warn("Could not load CSS background image directly.");
//       }
//     }

//     // 2. Fallback to Background Color (CRITICAL for White Text)
//     if (!backgroundAdded) {
//       // Use the HTML color, or default to dark grey if not found
//       const bgColor = computedStyle.backgroundColor !== 'rgba(0, 0, 0, 0)' 
//         ? computedStyle.backgroundColor 
//         : '#1a1a1a'; 

//       canvas.backgroundColor = bgColor;
//     }
//   }

//   // --- STEP 4: Add Foreground Layers ---
//   extractedObjects.forEach(obj => canvas.add(obj));

//   canvas.renderAll();
//   document.body.removeChild(container);
// };




// import * as fabric from 'fabric'
// import html2canvas from 'html2canvas'

// export const importHybridHtml = async (
//   htmlString: string,
//   canvas: fabric.Canvas
// ) => {
//   if (!htmlString || !canvas) return

//   /* ─────────────────────────────
//    * 1. Sandbox HTML
//    * ───────────────────────────── */
//   const container = document.createElement('div')
//   container.style.position = 'absolute'
//   container.style.top = '-9999px'
//   container.style.left = '-9999px'
//   container.style.width = '1080px'
//   container.style.pointerEvents = 'none'
//   container.innerHTML = htmlString
//   document.body.appendChild(container)

//   await new Promise(r => setTimeout(r, 600))

//   const rootElement =
//     container.querySelector(
//       '.poster, .poster-container, .canvas-shell, body > div'
//     ) ?? (container.firstElementChild as HTMLElement)

//   if (!rootElement) {
//     document.body.removeChild(container)
//     return
//   }

//   const rootRect = rootElement.getBoundingClientRect()

//   /* ─────────────────────────────
//    * 2. Extract Editable Elements
//    *    (TEXT + IMAGES) – Version A logic
//    * ───────────────────────────── */
//   const extractedObjects: fabric.Object[] = []

//   // TEXT (exact metrics)
//   const textNodes = rootElement.querySelectorAll(
//     'h1,h2,h3,h4,h5,h6,p,span,div,a,li'
//   )

//   textNodes.forEach(node => {
//     const el = node as HTMLElement

//     // Leaf-only text
//     if (
//       el.children.length > 0 &&
//       el.innerText !== el.childNodes[0]?.nodeValue
//     )
//       return

//     const style = getComputedStyle(el)
//     const rect = el.getBoundingClientRect()

//     if (
//       !el.innerText.trim() ||
//       style.opacity === '0' ||
//       style.display === 'none'
//     )
//       return

//     const fontSize = parseFloat(style.fontSize)
//     const lineHeight =
//       parseFloat(style.lineHeight) / fontSize || 1.2

//     const textObj = new fabric.Textbox(el.innerText, {
//       left: rect.left - rootRect.left,
//       top: rect.top - rootRect.top,
//       width: rect.width,
//       fontSize,
//       fontFamily: style.fontFamily.replace(/['"]/g, ''),
//       fontWeight: style.fontWeight as string | number,
//       fill: style.color,
//       textAlign: style.textAlign as any,
//       lineHeight,
//       originX: 'left',
//       originY: 'top',
//       objectCaching: false
//     })

//     extractedObjects.push(textObj)

//     // CRITICAL: fade, do not hide
//     el.style.opacity = '0'
//   })

//   // IMAGES
//   const imgNodes = rootElement.querySelectorAll('img')

//   await Promise.all(
//     Array.from(imgNodes).map(async node => {
//       const el = node as HTMLImageElement
//       if (!el.src) return

//       const rect = el.getBoundingClientRect()

//       try {
//         const img = await fabric.Image.fromURL(el.src, {
//           crossOrigin: 'anonymous'
//         })

//         img.set({
//           left: rect.left - rootRect.left,
//           top: rect.top - rootRect.top,
//           scaleX: rect.width / (img.width || 1),
//           scaleY: rect.height / (img.height || 1)
//         })

//         extractedObjects.push(img)
//         el.style.opacity = '0'
//       } catch {
//         // If Fabric can't load it, let html2canvas render it
//       }
//     })
//   )

//   /* ─────────────────────────────
//    * 3. Background Snapshot
//    *    (Version B logic – shape safe)
//    * ───────────────────────────── */
//   canvas.clear()
//   canvas.setWidth(rootRect.width)
//   canvas.setHeight(rootRect.height)

//   try {
//     const snapshot = await html2canvas(rootElement, {
//       backgroundColor: null,
//       scale: 2,
//       logging: false,
//       useCORS: true,
//       allowTaint: true,
//       ignoreElements: (el: Element) => {
//         if (!(el instanceof HTMLElement)) return false
//         return el.style.opacity === '0'
//       }
//     })


//     const bgImage = new fabric.Image(snapshot)
//     bgImage.set({
//       selectable: false,
//       evented: false,
//       scaleX: rootRect.width / snapshot.width,
//       scaleY: rootRect.height / snapshot.height,
//       left: 0,
//       top: 0
//     })

//     canvas.add(bgImage)
//     canvas.sendObjectBackwards(bgImage)
//   } catch {
//     canvas.backgroundColor = '#ffffff'
//   }

//   /* ─────────────────────────────
//    * 4. Foreground
//    * ───────────────────────────── */
//   extractedObjects.forEach(obj => canvas.add(obj))
//   canvas.renderAll()

//   /* ─────────────────────────────
//    * 5. Cleanup
//    * ───────────────────────────── */
//   document.body.removeChild(container)
// }

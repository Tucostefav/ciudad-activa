import { MAX_IMAGE_BYTES, MAX_IMAGE_SIDE, type NewReportImage } from '../models/report-image.model';

export interface Size {
  width: number;
  height: number;
}

// Calidades JPEG que se prueban, de mejor a peor, antes de reducir más la resolución
const QUALITY_STEPS = [0.8, 0.7, 0.6, 0.5, 0.4];
// Por debajo de este lado mayor la foto ya no sirve para ver la incidencia
const MIN_IMAGE_SIDE = 480;

// Escala la imagen para que su lado mayor no pase de maxSide, sin deformarla
export function fitWithin(size: Size, maxSide: number): Size {
  const longest = Math.max(size.width, size.height);
  if (longest <= maxSide) {
    return { width: size.width, height: size.height };
  }
  const ratio = maxSide / longest;
  return {
    width: Math.max(1, Math.round(size.width * ratio)),
    height: Math.max(1, Math.round(size.height * ratio)),
  };
}

// Bytes reales que ocupa un texto en base64 (sin contar el relleno "=")
export function base64Bytes(base64: string): number {
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

// Recorta el prefijo "data:image/jpeg;base64," de un data URL
export function stripDataUrl(dataUrl: string): string {
  const comma = dataUrl.indexOf(',');
  return comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
}

export type JpegEncoder = (size: Size, quality: number) => string;

// Busca la mejor combinación de tamaño y calidad que quepa en maxBytes.
// Recibe el codificador como parámetro para poder probarla sin canvas.
export function encodeWithinLimit(
  original: Size,
  encode: JpegEncoder,
  maxBytes = MAX_IMAGE_BYTES,
  maxSide = MAX_IMAGE_SIDE,
): NewReportImage | null {
  let side = maxSide;
  while (side >= MIN_IMAGE_SIDE) {
    const size = fitWithin(original, side);
    for (const quality of QUALITY_STEPS) {
      const data = stripDataUrl(encode(size, quality));
      const bytes = base64Bytes(data);
      if (bytes <= maxBytes) {
        return { content_type: 'image/jpeg', data, size_bytes: bytes, width: size.width, height: size.height };
      }
    }
    side = Math.floor(side * 0.75);
  }
  return null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo leer la imagen'));
    img.src = src;
  });
}

// Reduce la foto (cámara o galería) a JPEG de máximo 1024 px y 700 KB
export async function compressImage(src: string): Promise<NewReportImage> {
  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('El dispositivo no permite procesar la imagen');
  }

  const result = encodeWithinLimit({ width: img.naturalWidth, height: img.naturalHeight }, (size, quality) => {
    canvas.width = size.width;
    canvas.height = size.height;
    // Fondo blanco para las imágenes PNG con transparencia
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, size.width, size.height);
    context.drawImage(img, 0, 0, size.width, size.height);
    return canvas.toDataURL('image/jpeg', quality);
  });

  if (!result) {
    throw new Error('La imagen es demasiado grande');
  }
  return result;
}

import { MAX_IMAGE_BYTES } from '../models/report-image.model';

import { base64Bytes, encodeWithinLimit, fitWithin, stripDataUrl, type Size } from './image-compression';

// Codificador falso: genera un base64 cuyo peso depende del tamaño y la calidad
function fakeEncoder(bytesPerPixel: number) {
  const calls: { size: Size; quality: number }[] = [];
  const encode = (size: Size, quality: number): string => {
    calls.push({ size, quality });
    const bytes = Math.round(size.width * size.height * bytesPerPixel * quality);
    return 'data:image/jpeg;base64,' + 'A'.repeat(Math.ceil((bytes * 4) / 3));
  };
  return { encode, calls };
}

describe('Compresión de la foto del reporte', () => {
  it('reduce el lado mayor a 1024 px sin deformar la foto', () => {
    expect(fitWithin({ width: 4000, height: 3000 }, 1024)).toEqual({ width: 1024, height: 768 });
    expect(fitWithin({ width: 3000, height: 4000 }, 1024)).toEqual({ width: 768, height: 1024 });
  });

  it('no agranda las fotos pequeñas', () => {
    expect(fitWithin({ width: 640, height: 480 }, 1024)).toEqual({ width: 640, height: 480 });
  });

  it('calcula los bytes reales de un texto en base64', () => {
    expect(base64Bytes('QUJD')).toBe(3); // "ABC"
    expect(base64Bytes('QUI=')).toBe(2); // "AB"
    expect(base64Bytes('QQ==')).toBe(1); // "A"
  });

  it('quita el prefijo del data URL', () => {
    expect(stripDataUrl('data:image/jpeg;base64,QUJD')).toBe('QUJD');
    expect(stripDataUrl('QUJD')).toBe('QUJD');
  });

  it('usa la mejor calidad cuando la foto ya cabe en el límite', () => {
    const { encode, calls } = fakeEncoder(0.1);
    const result = encodeWithinLimit({ width: 4000, height: 3000 }, encode);
    expect(calls).toHaveLength(1);
    expect(result?.width).toBe(1024);
    expect(result?.content_type).toBe('image/jpeg');
    expect(result!.size_bytes).toBeLessThanOrEqual(MAX_IMAGE_BYTES);
  });

  it('baja la calidad y luego la resolución hasta caber en 700 KB', () => {
    const { encode, calls } = fakeEncoder(3);
    const result = encodeWithinLimit({ width: 4000, height: 3000 }, encode);
    expect(result).not.toBeNull();
    expect(result!.size_bytes).toBeLessThanOrEqual(MAX_IMAGE_BYTES);
    expect(result!.width).toBeLessThan(1024);
    expect(calls.length).toBeGreaterThan(5);
  });

  it('devuelve null si ni la versión más pequeña cabe', () => {
    const { encode } = fakeEncoder(100);
    expect(encodeWithinLimit({ width: 4000, height: 3000 }, encode)).toBeNull();
  });
});

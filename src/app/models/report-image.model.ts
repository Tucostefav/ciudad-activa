import type { Timestamp } from '@angular/fire/firestore';

// La foto se guarda en Firestore (plan Spark, sin Storage). Tamaño máximo de la imagen
// ya comprimida; en base64 ocupa un tercio más y debe caber en un documento (1 MiB).
export const MAX_IMAGE_BYTES = 700 * 1024;

// Lado mayor de la foto después de reducirla, como pide la guía (ancho máximo 1024 px)
export const MAX_IMAGE_SIDE = 1024;

export type ImageContentType = 'image/jpeg';

// Documento de report_images: el id es el mismo del reporte (una foto por reporte)
export interface ReportImage {
  id: string;
  report_id: string;
  owner_uid: string;
  content_type: ImageContentType;
  data: string; // imagen en base64, sin el prefijo "data:image/jpeg;base64,"
  size_bytes: number;
  width: number;
  height: number;
  created_at?: Timestamp;
}

// Lo que entrega la compresión en el teléfono antes de guardar
export type NewReportImage = Pick<ReportImage, 'content_type' | 'data' | 'size_bytes' | 'width' | 'height'>;

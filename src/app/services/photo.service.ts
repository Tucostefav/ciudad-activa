import { Injectable } from '@angular/core';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

import { MAX_IMAGE_SIDE, type NewReportImage } from '../models/report-image.model';

import { compressImage } from './image-compression';

export type PhotoSource = 'camera' | 'gallery';

// El usuario negó el permiso de la cámara
export class CameraPermissionDeniedError extends Error {}

@Injectable({ providedIn: 'root' })
export class PhotoService {
  // Abre la cámara o la galería y devuelve la foto ya comprimida.
  // Devuelve null si el usuario cierra la cámara o la galería sin elegir nada.
  async pick(source: PhotoSource): Promise<NewReportImage | null> {
    const webPath = source === 'camera' ? await this.takePhoto() : await this.chooseFromGallery();
    if (!webPath) {
      return null;
    }
    try {
      return await compressImage(webPath);
    } finally {
      // En la web la foto llega como blob: se libera cuando ya está comprimida
      if (webPath.startsWith('blob:')) {
        URL.revokeObjectURL(webPath);
      }
    }
  }

  private async takePhoto(): Promise<string | null> {
    // En Android el permiso de la cámara se pide en tiempo de ejecución; si el usuario
    // ya lo negó, Android devuelve denied o prompt-with-rationale
    if (Capacitor.isNativePlatform()) {
      const status = await Camera.requestPermissions({ permissions: ['camera'] });
      if (status.camera !== 'granted') {
        throw new CameraPermissionDeniedError();
      }
    }
    try {
      const photo = await Camera.takePhoto({
        quality: 85,
        targetWidth: MAX_IMAGE_SIDE,
        targetHeight: MAX_IMAGE_SIDE,
        correctOrientation: true,
        editable: 'no',
        webUseInput: true,
      });
      return photo.webPath ?? null;
    } catch (error) {
      return this.ignoreCancel(error);
    }
  }

  private async chooseFromGallery(): Promise<string | null> {
    try {
      const { results } = await Camera.chooseFromGallery({
        mediaType: MediaTypeSelection.Photo,
        allowMultipleSelection: false,
        quality: 85,
        targetWidth: MAX_IMAGE_SIDE,
        targetHeight: MAX_IMAGE_SIDE,
        correctOrientation: true,
        webUseInput: true,
      });
      return results[0]?.webPath ?? null;
    } catch (error) {
      return this.ignoreCancel(error);
    }
  }

  // Cerrar la cámara o la galería no es un error para el usuario
  private ignoreCancel(error: unknown): null {
    const message = error instanceof Error ? error.message : String(error);
    if (/cancel/i.test(message)) {
      return null;
    }
    if (/permission/i.test(message)) {
      throw new CameraPermissionDeniedError();
    }
    throw error;
  }
}

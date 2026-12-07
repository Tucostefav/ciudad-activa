import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Por qué no se pudo obtener la ubicación, para mostrarle al usuario qué hacer
export type LocationErrorReason = 'permission-denied' | 'disabled' | 'unavailable';

export class LocationError extends Error {
  constructor(readonly reason: LocationErrorReason) {
    super(reason);
  }
}

// Clasifica los errores del plugin (Android) y del navegador (GeolocationPositionError)
export function locationErrorReason(error: unknown): LocationErrorReason {
  const code = (error as { code?: unknown })?.code;
  const message = error instanceof Error ? error.message : String((error as { message?: unknown })?.message ?? error);
  if (/not enabled|turned off|enable location/i.test(message)) {
    return 'disabled';
  }
  if (code === 1 || /permission/i.test(message)) {
    return 'permission-denied';
  }
  return 'unavailable';
}

@Injectable({ providedIn: 'root' })
export class LocationService {
  // Pide el permiso de ubicación (en Android, en tiempo de ejecución) y lee la posición actual
  async getCurrentPosition(): Promise<Coordinates> {
    if (Capacitor.isNativePlatform()) {
      let status;
      try {
        status = await Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] });
      } catch (error) {
        // El plugin falla aquí cuando la ubicación del teléfono está apagada
        throw new LocationError(locationErrorReason(error));
      }
      // En Android 12 o superior el usuario puede dar solo la ubicación aproximada
      if (status.location !== 'granted' && status.coarseLocation !== 'granted') {
        throw new LocationError('permission-denied');
      }
    }

    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      });
      return {
        latitude: Number(position.coords.latitude.toFixed(6)),
        longitude: Number(position.coords.longitude.toFixed(6)),
      };
    } catch (error) {
      throw new LocationError(locationErrorReason(error));
    }
  }
}

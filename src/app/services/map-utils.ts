import type { DivIcon, Map as LeafletMap, MapOptions } from 'leaflet';
import { divIcon, map as createMap, tileLayer } from 'leaflet';

import type { ReportStatus } from '../models/reporte.model';

// Centro por defecto: Ciudad de Panamá
export const DEFAULT_CENTER: [number, number] = [8.9824, -79.5199];

// Mapa base con las teselas de OpenStreetMap (gratis y sin llave de API)
export function createBaseMap(element: HTMLElement, options: MapOptions = {}): LeafletMap {
  const leafletMap = createMap(element, { zoomControl: false, ...options }).setView(DEFAULT_CENTER, 13);
  tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(leafletMap);
  // Créditos abajo a la izquierda para no quedar debajo del botón de ubicación
  leafletMap.attributionControl.setPosition('bottomleft').setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
  return leafletMap;
}

// Marcador en forma de gota con el color del estado (estilos en global.scss).
// Se dibuja con HTML para no depender de las imágenes de Leaflet.
export function statusPin(status: ReportStatus): DivIcon {
  return divIcon({
    className: `map-pin status-${status}`,
    html: '<span></span>',
    iconSize: [32, 32],
    iconAnchor: [16, 38],
    popupAnchor: [0, -36],
  });
}

// Punto azul de la ubicación del usuario
export function myLocationPin(): DivIcon {
  return divIcon({ className: 'map-me', html: '<span></span>', iconSize: [24, 24], iconAnchor: [12, 12] });
}

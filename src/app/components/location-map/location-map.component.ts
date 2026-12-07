import type { ElementRef, OnDestroy } from '@angular/core';
import { Component, afterRenderEffect, input, viewChild } from '@angular/core';
import type { Map as LeafletMap, Marker } from 'leaflet';
import { marker } from 'leaflet';

import type { ReportStatus } from '../../models/reporte.model';
import { createBaseMap, statusPin } from '../../services/map-utils';

// Mapa pequeño, sin interacción, que muestra dónde está un reporte
@Component({
  selector: 'app-location-map',
  template: `<div #mapElement class="mini-map" role="img" aria-label="Ubicación en el mapa"></div>`,
  styles: `
    .mini-map {
      height: 180px;
      border-radius: 16px;
      overflow: hidden;
      isolation: isolate;
      background: var(--app-surface-muted);
    }
  `,
})
export class LocationMapComponent implements OnDestroy {
  readonly latitude = input.required<number>();
  readonly longitude = input.required<number>();
  readonly status = input<ReportStatus>('received');

  private element = viewChild.required<ElementRef<HTMLElement>>('mapElement');
  private leafletMap?: LeafletMap;
  private pin?: Marker;

  constructor() {
    afterRenderEffect(() => {
      const position: [number, number] = [this.latitude(), this.longitude()];
      const status = this.status();
      if (!this.leafletMap) {
        this.leafletMap = createBaseMap(this.element().nativeElement, {
          dragging: false,
          scrollWheelZoom: false,
          doubleClickZoom: false,
          touchZoom: false,
          boxZoom: false,
          keyboard: false,
        });
        // La pantalla entra con animación: se recalcula el tamaño cuando termina
        setTimeout(() => this.leafletMap?.invalidateSize(), 350);
      }
      this.leafletMap.setView(position, 16);
      this.pin?.remove();
      this.pin = marker(position, { icon: statusPin(status), interactive: false }).addTo(this.leafletMap);
    });
  }

  ngOnDestroy(): void {
    this.leafletMap?.remove();
  }
}

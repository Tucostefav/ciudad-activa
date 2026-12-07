import type { ElementRef, OnDestroy } from '@angular/core';
import { Component, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { IonContent, IonFab, IonFabButton, IonIcon, ToastController } from '@ionic/angular';
import type { Map as LeafletMap, Marker } from 'leaflet';
import { latLngBounds, marker } from 'leaflet';
import { catchError, map, of } from 'rxjs';

import { CLOSED_STATUS, STATUS_LABELS } from '../../models/enums';
import type { Report } from '../../models/reporte.model';
import { DataService } from '../../services/data.service';
import { LocationError, type LocationErrorReason, LocationService } from '../../services/location.service';
import { createBaseMap, myLocationPin, statusPin } from '../../services/map-utils';
import { SessionService } from '../../services/session.service';

type MapFilter = 'all' | 'active' | 'resolved';

const LOCATION_MESSAGES: Record<LocationErrorReason, string> = {
  'permission-denied': 'Permite el acceso a la ubicación en los ajustes del teléfono.',
  disabled: 'Activa la ubicación (GPS) del teléfono.',
  unavailable: 'No se pudo obtener tu ubicación.',
};

// Mapa en tiempo real: cada reporte es un marcador del color de su estado.
// El ciudadano ve sus reportes; el funcionario y el administrador ven todos (reglas de Firestore).
@Component({
  selector: 'app-map',
  templateUrl: './map.page.html',
  styleUrls: ['./map.page.scss'],
  imports: [IonContent, IonFab, IonFabButton, IonIcon],
})
export class MapPage implements OnDestroy {
  private data = inject(DataService);
  private session = inject(SessionService);
  private location = inject(LocationService);
  private router = inject(Router);
  private toast = inject(ToastController);

  private element = viewChild.required<ElementRef<HTMLElement>>('mapElement');
  private leafletMap?: LeafletMap;
  private markers = new Map<string, Marker>();
  private myLocation?: Marker;
  private fitted = false;

  readonly filters: { value: MapFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'active', label: 'Activos' },
    { value: 'resolved', label: 'Resueltos' },
  ];
  readonly filter = signal<MapFilter>('all');
  readonly locating = signal(false);
  readonly isCitizen = computed(() => this.session.current()?.role === 'citizen');
  private readonly mapReady = signal(false);

  // Se actualiza solo cada vez que cambia un reporte en Firestore
  private readonly reports = toSignal(
    (() => {
      const user = this.session.current();
      return user ? this.data.getVisibleReports(user).pipe(catchError(() => of([] as Report[]))) : of([]);
    })(),
    { initialValue: [] as Report[] },
  );

  private readonly categoryNames = toSignal(
    this.data.getCategories().pipe(map((list) => Object.fromEntries(list.map((c) => [c.id, c.name])))),
    { initialValue: {} as Record<string, string> },
  );

  readonly visible = computed(() => {
    const list = this.reports();
    switch (this.filter()) {
      case 'active':
        return list.filter((r) => !CLOSED_STATUS.includes(r.status));
      case 'resolved':
        return list.filter((r) => r.status === 'resolved');
      default:
        return list.filter((r) => r.status !== 'cancelled');
    }
  });

  constructor() {
    afterNextRender(() => {
      this.leafletMap = createBaseMap(this.element().nativeElement);
      this.mapReady.set(true);
    });

    // Agrega, mueve o quita marcadores según los reportes visibles
    effect(() => {
      const list = this.visible();
      const names = this.categoryNames();
      if (!this.mapReady() || !this.leafletMap) return;
      this.syncMarkers(this.leafletMap, list, names);
    });
  }

  // Las pestañas guardan la pantalla en caché: al volver, Leaflet recalcula su tamaño
  ionViewDidEnter(): void {
    this.leafletMap?.invalidateSize();
  }

  ngOnDestroy(): void {
    this.leafletMap?.remove();
  }

  async locateMe(): Promise<void> {
    this.locating.set(true);
    try {
      const { latitude, longitude } = await this.location.getCurrentPosition();
      if (!this.leafletMap) return;
      this.myLocation?.remove();
      this.myLocation = marker([latitude, longitude], { icon: myLocationPin(), interactive: false }).addTo(
        this.leafletMap,
      );
      this.leafletMap.flyTo([latitude, longitude], 16, { duration: 0.8 });
    } catch (error) {
      const reason = error instanceof LocationError ? error.reason : 'unavailable';
      const toast = await this.toast.create({ message: LOCATION_MESSAGES[reason], duration: 2500, color: 'warning' });
      await toast.present();
    } finally {
      this.locating.set(false);
    }
  }

  private syncMarkers(leafletMap: LeafletMap, list: Report[], names: Record<string, string>): void {
    const ids = new Set(list.map((r) => r.id));
    for (const [id, existing] of this.markers) {
      if (!ids.has(id)) {
        existing.remove();
        this.markers.delete(id);
      }
    }

    for (const report of list) {
      const existing = this.markers.get(report.id);
      if (existing) {
        existing.setLatLng([report.latitude, report.longitude]);
        existing.setIcon(statusPin(report.status));
        existing.setPopupContent(this.popupFor(report, names));
      } else {
        const created = marker([report.latitude, report.longitude], {
          icon: statusPin(report.status),
          title: report.title,
        })
          .bindPopup(this.popupFor(report, names), { closeButton: false, minWidth: 200 })
          .addTo(leafletMap);
        this.markers.set(report.id, created);
      }
    }

    // La primera vez que llegan reportes se encuadran todos en la pantalla
    if (!this.fitted && list.length > 0) {
      this.fitted = true;
      const bounds = latLngBounds(list.map((r) => [r.latitude, r.longitude] as [number, number]));
      leafletMap.fitBounds(bounds, { padding: [48, 48], maxZoom: 16, paddingTopLeft: [24, 160] });
    }
  }

  // Contenido del globo del marcador. Se arma con nodos del DOM (textContent) para
  // que el texto que escribió el ciudadano nunca se interprete como HTML.
  private popupFor(report: Report, names: Record<string, string>): HTMLElement {
    const box = document.createElement('div');
    box.className = 'map-popup';

    const category = document.createElement('small');
    category.textContent = names[report.category_id] ?? 'Sin categoría';
    const title = document.createElement('strong');
    title.textContent = report.title;
    const status = document.createElement('span');
    status.className = `status-chip status-${report.status}`;
    status.textContent = STATUS_LABELS[report.status];
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Ver detalle';
    button.addEventListener('click', () => {
      this.leafletMap?.closePopup();
      void this.router.navigate(['/map', report.id]);
    });

    box.append(category, title, status, button);
    return box;
  }
}

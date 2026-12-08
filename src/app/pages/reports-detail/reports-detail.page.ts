import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { catchError, filter, from, map, of, switchMap, take } from 'rxjs';

import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { LocationMapComponent } from '../../components/location-map/location-map.component';
import { ReportSkeletonComponent } from '../../components/report-skeleton/report-skeleton.component';
import { StatusChipComponent } from '../../components/status-chip/status-chip.component';
import { EnterAnimationDirective } from '../../directives/enter-animation.directive';
import { categoryVisual } from '../../models/category-visuals';
import { CANCELLABLE_STATUS, NEXT_STATUS, STATUS_COLORS, STATUS_ICONS, STATUS_LABELS } from '../../models/enums';
import type { Report, ReportStatus } from '../../models/reporte.model';
import { reporterLabel } from '../../models/reporter';
import { buildTimeline } from '../../models/timeline';
import { DataService } from '../../services/data.service';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-reports-detail',
  templateUrl: './reports-detail.page.html',
  styleUrls: ['./reports-detail.page.scss'],
  imports: [
    EnterAnimationDirective,
    DatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonButton,
    IonIcon,
    IonSkeletonText,
    EmptyStateComponent,
    ReportSkeletonComponent,
    StatusChipComponent,
    LocationMapComponent,
  ],
})
export class ReportsDetailPage {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private data = inject(DataService);
  private session = inject(SessionService);
  private alert = inject(AlertController);
  private toast = inject(ToastController);

  readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  readonly statusLabels = STATUS_LABELS;
  readonly statusColors = STATUS_COLORS;
  readonly statusIcons = STATUS_ICONS;
  // Se vuelve a la lista de la pestaña desde la que se abrió (/reports, /management o /map)
  readonly backHref = '/' + (this.router.url.split('/')[1] || 'home');
  readonly working = signal(false);

  // null = no existe o no tiene permiso para verlo
  readonly report = toSignal(
    this.data.getReport(this.id).pipe(
      map((r) => r ?? null),
      catchError(() => of(null)),
    ),
  );

  // Foto del reporte: undefined mientras carga, null si no se pudo leer
  readonly imageUrl = toSignal(
    toObservable(this.report).pipe(
      filter((r): r is Report => !!r?.has_image),
      take(1),
      switchMap((r) => from(this.data.getReportImage(r.id))),
      map((image) => (image ? `data:${image.content_type};base64,${image.data}` : null)),
      catchError(() => of(null)),
    ),
  );

  readonly history = toSignal(this.data.getStatusHistory(this.id).pipe(catchError(() => of([]))), {
    initialValue: [],
  });

  readonly categoryName = toSignal(
    this.data.getCategories().pipe(map((list) => (id: string) => list.find((c) => c.id === id)?.name ?? '')),
    { initialValue: () => '' },
  );

  readonly visual = computed(() => {
    const r = this.report();
    return r ? categoryVisual(r.category_id, this.categoryName()(r.category_id)) : categoryVisual('');
  });

  // A otros ciudadanos no se les muestra quién reportó
  readonly reporter = computed(() => {
    const r = this.report();
    return r ? reporterLabel(r, { uid: this.session.getUid(), role: this.session.getRole() }) : '';
  });

  readonly timeline = computed(() => {
    const r = this.report();
    return r ? buildTimeline(r, this.history(), this.reporter()) : [];
  });

  // Estados a los que el funcionario puede mover el reporte
  readonly nextStatus = computed<ReportStatus[]>(() => {
    const r = this.report();
    return r && this.session.getRole() === 'officer' ? NEXT_STATUS[r.status] : [];
  });

  readonly canCancel = computed(() => {
    const r = this.report();
    return !!r && r.owner_uid === this.session.getUid() && CANCELLABLE_STATUS.includes(r.status);
  });

  async confirmChange(report: Report, status: ReportStatus): Promise<void> {
    const alert = await this.alert.create({
      header: 'Cambiar estado',
      message: `¿Pasar el reporte a "${STATUS_LABELS[status]}"?`,
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Sí, cambiar', handler: () => this.changeStatus(report, status) },
      ],
    });
    await alert.present();
  }

  async confirmCancel(report: Report): Promise<void> {
    const alert = await this.alert.create({
      header: 'Cancelar reporte',
      message: 'El reporte quedará como cancelado y ya no se atenderá. ¿Deseas continuar?',
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Sí, cancelar', role: 'destructive', handler: () => this.cancel(report) },
      ],
    });
    await alert.present();
  }

  private async changeStatus(report: Report, status: ReportStatus): Promise<void> {
    const officer = this.session.current();
    if (!officer) return;
    this.working.set(true);
    try {
      await this.data.changeStatus(report, status, officer);
      await this.showToast(`Estado actualizado a "${STATUS_LABELS[status]}"`, 'success');
    } catch {
      await this.showToast('No se pudo cambiar el estado.', 'danger');
    } finally {
      this.working.set(false);
    }
  }

  private async cancel(report: Report): Promise<void> {
    this.working.set(true);
    try {
      await this.data.cancelReport(report.id);
      await this.showToast('El reporte fue cancelado', 'success');
    } catch {
      await this.showToast('No se pudo cancelar el reporte.', 'danger');
    } finally {
      this.working.set(false);
    }
  }

  private async showToast(message: string, color: string): Promise<void> {
    const toast = await this.toast.create({ message, duration: 2500, color });
    await toast.present();
  }
}

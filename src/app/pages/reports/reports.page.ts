import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonToolbar,
} from '@ionic/angular';
import { map } from 'rxjs';

import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { ReportCardComponent } from '../../components/report-card/report-card.component';
import { ReportSkeletonComponent } from '../../components/report-skeleton/report-skeleton.component';
import { EnterAnimationDirective } from '../../directives/enter-animation.directive';
import { CLOSED_STATUS } from '../../models/enums';
import { DataService } from '../../services/data.service';
import { SessionService } from '../../services/session.service';

type Filter = 'active' | 'closed' | 'all';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.page.html',
  imports: [
    EnterAnimationDirective,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonButton,
    IonFab,
    IonFabButton,
    IonIcon,
    ReportCardComponent,
    ReportSkeletonComponent,
    EmptyStateComponent,
  ],
})
export class ReportsPage {
  private data = inject(DataService);
  private session = inject(SessionService);

  readonly filter = signal<Filter>('active');

  // Se actualiza sola cuando cambia algo en Firestore
  readonly reports = toSignal(this.data.getReportsByOwner(this.session.getUid() ?? ''));

  readonly categoryNames = toSignal(
    this.data.getCategories().pipe(map((list) => Object.fromEntries(list.map((c) => [c.id, c.name])))),
    { initialValue: {} as Record<string, string> },
  );

  readonly filtered = computed(() => {
    const list = this.reports() ?? [];
    switch (this.filter()) {
      case 'active':
        return list.filter((r) => !CLOSED_STATUS.includes(r.status));
      case 'closed':
        return list.filter((r) => CLOSED_STATUS.includes(r.status));
      default:
        return list;
    }
  });

  onFilterChange(value: unknown): void {
    this.filter.set(value as Filter);
  }
}

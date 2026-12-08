import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular';
import { catchError, map, of } from 'rxjs';

import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { ReportCardComponent } from '../../components/report-card/report-card.component';
import { ReportSkeletonComponent } from '../../components/report-skeleton/report-skeleton.component';
import { EnterAnimationDirective } from '../../directives/enter-animation.directive';
import { CLOSED_STATUS, ROLE_LABELS } from '../../models/enums';
import type { Report } from '../../models/reporte.model';
import { DataService } from '../../services/data.service';
import { SessionService } from '../../services/session.service';
import { reportDetailUrl } from '../tabs/tabs';

interface Stat {
  label: string;
  value: number;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    EnterAnimationDirective,
    RouterLink,
    IonContent,
    IonIcon,
    ReportCardComponent,
    ReportSkeletonComponent,
    EmptyStateComponent,
  ],
})
export class HomePage {
  private data = inject(DataService);
  private session = inject(SessionService);

  readonly user = this.session.current;
  readonly roleLabels = ROLE_LABELS;
  readonly firstName = computed(() => this.user()?.full_name.split(/\s+/)[0] ?? '');

  // Reportes que el rol puede ver, en tiempo real (undefined mientras cargan)
  readonly reports = toSignal(
    (() => {
      const user = this.session.current();
      return user ? this.data.getVisibleReports(user).pipe(catchError(() => of([] as Report[]))) : of([]);
    })(),
  );

  readonly categoryNames = toSignal(
    this.data.getCategories().pipe(map((list) => Object.fromEntries(list.map((c) => [c.id, c.name])))),
    { initialValue: {} as Record<string, string> },
  );

  readonly recent = computed(() => (this.reports() ?? []).slice(0, 3));

  readonly stats = computed<Stat[]>(() => {
    const list = this.reports() ?? [];
    const count = (fn: (r: Report) => boolean) => list.filter(fn).length;
    if (this.user()?.role === 'citizen') {
      return [
        {
          label: 'Activos',
          value: count((r) => !CLOSED_STATUS.includes(r.status)),
          icon: 'time-outline',
          color: 'var(--ion-color-primary)',
        },
        {
          label: 'Resueltos',
          value: count((r) => r.status === 'resolved'),
          icon: 'checkmark-circle-outline',
          color: 'var(--ion-color-success)',
        },
        { label: 'Total', value: list.length, icon: 'document-text-outline', color: 'var(--ion-color-tertiary)' },
      ];
    }
    return [
      {
        label: 'Pendientes',
        value: count((r) => r.status === 'received' || r.status === 'in_review'),
        icon: 'time-outline',
        color: 'var(--ion-color-primary)',
      },
      {
        label: 'En atención',
        value: count((r) => r.status === 'in_progress'),
        icon: 'construct-outline',
        color: 'var(--ion-color-warning)',
      },
      {
        label: 'Resueltos',
        value: count((r) => r.status === 'resolved'),
        icon: 'checkmark-circle-outline',
        color: 'var(--ion-color-success)',
      },
    ];
  });

  readonly greeting = computed(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';
  });

  detailUrl(id: string): string[] {
    return reportDetailUrl(this.user()?.role, id);
  }
}

import { Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';

import { STATUS_ICONS, STATUS_LABELS } from '../../models/enums';
import type { ReportStatus } from '../../models/reporte.model';

// Estado del reporte con su icono y color (los estilos están en global.scss)
@Component({
  selector: 'app-status-chip',
  template: `
    <span class="status-chip" [class]="'status-' + status()">
      <ion-icon [name]="icons[status()]" aria-hidden="true"></ion-icon>
      {{ labels[status()] }}
    </span>
  `,
  imports: [IonIcon],
})
export class StatusChipComponent {
  readonly status = input.required<ReportStatus>();

  readonly labels = STATUS_LABELS;
  readonly icons = STATUS_ICONS;
}

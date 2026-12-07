import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';

import { categoryVisual } from '../../models/category-visuals';
import type { Report } from '../../models/reporte.model';
import { StatusChipComponent } from '../status-chip/status-chip.component';

@Component({
  selector: 'app-report-card',
  templateUrl: './report-card.component.html',
  styleUrls: ['./report-card.component.scss'],
  imports: [DatePipe, IonIcon, StatusChipComponent],
})
export class ReportCardComponent {
  readonly report = input.required<Report>();
  readonly categoryName = input<string>('');
  // El funcionario necesita ver quién hizo el reporte
  readonly showOwner = input(false);

  readonly visual = computed(() => categoryVisual(this.report().category_id, this.categoryName()));
}

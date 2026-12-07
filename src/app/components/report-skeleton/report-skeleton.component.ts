import { Component, input } from '@angular/core';
import { IonSkeletonText } from '@ionic/angular';

// Tarjetas grises animadas mientras llegan los reportes de Firestore
@Component({
  selector: 'app-report-skeleton',
  template: `
    @for (item of rows(); track $index) {
      <div class="app-card row">
        <ion-skeleton-text [animated]="true" class="badge"></ion-skeleton-text>
        <div class="lines">
          <ion-skeleton-text [animated]="true" style="width: 70%"></ion-skeleton-text>
          <ion-skeleton-text [animated]="true" style="width: 45%"></ion-skeleton-text>
          <ion-skeleton-text [animated]="true" style="width: 30%"></ion-skeleton-text>
        </div>
      </div>
    }
  `,
  styles: `
    .row {
      display: flex;
      gap: 14px;
    }
    .badge {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      margin: 0;
    }
    .lines {
      flex: 1;
    }
    ion-skeleton-text {
      border-radius: 6px;
    }
  `,
  imports: [IonSkeletonText],
})
export class ReportSkeletonComponent {
  readonly count = input(3);

  rows(): number[] {
    return Array.from({ length: this.count() });
  }
}

import { Component, input } from '@angular/core';
import { IonIcon } from '@ionic/angular';

// Pantalla vacía: icono, título, texto y (opcional) un botón proyectado con <ng-content>
@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty fade-in">
      <span class="icon-badge"><ion-icon [name]="icon()" aria-hidden="true"></ion-icon></span>
      @if (title()) {
        <h2>{{ title() }}</h2>
      }
      <p>{{ message() }}</p>
      <ng-content></ng-content>
    </div>
  `,
  styles: `
    .empty {
      text-align: center;
      padding: 48px 24px;
    }
    .icon-badge {
      width: 72px;
      height: 72px;
      border-radius: 24px;
      font-size: 34px;
    }
    h2 {
      margin: 18px 0 4px;
      font-size: 18px;
      font-weight: 700;
    }
    p {
      margin: 6px 0 18px;
      color: var(--app-text-muted);
    }
  `,
  imports: [IonIcon],
})
export class EmptyStateComponent {
  readonly title = input('');
  readonly message = input('No hay información para mostrar.');
  readonly icon = input('file-tray-outline');
}

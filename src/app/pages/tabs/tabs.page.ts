import { Component, computed, inject, signal } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';

import { SessionService } from '../../services/session.service';

import { tabsForRole } from './tabs';

// Contenedor con la barra de pestañas inferior; cada pestaña tiene su propia pila de pantallas
@Component({
  selector: 'app-tabs',
  template: `
    <ion-tabs (ionTabsDidChange)="selected.set($event.tab)">
      <ion-tab-bar slot="bottom">
        @for (item of tabs(); track item.tab) {
          <ion-tab-button [tab]="item.tab">
            <ion-icon [name]="selected() === item.tab ? item.icon : item.iconOutline" aria-hidden="true"></ion-icon>
            <ion-label>{{ item.label }}</ion-label>
          </ion-tab-button>
        }
      </ion-tab-bar>
    </ion-tabs>
  `,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  private session = inject(SessionService);

  readonly tabs = computed(() => tabsForRole(this.session.current()?.role));
  readonly selected = signal('home');
}

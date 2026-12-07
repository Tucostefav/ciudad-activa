import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { filter, map } from 'rxjs';

import { SessionService } from '../../services/session.service';

import { hidesTabBar, tabsForRole } from './tabs';

// Contenedor con la barra de pestañas inferior; cada pestaña tiene su propia pila de pantallas
@Component({
  selector: 'app-tabs',
  template: `
    <ion-tabs (ionTabsDidChange)="selected.set($event.tab)">
      <ion-tab-bar slot="bottom" [class.hidden]="hideBar()">
        @for (item of tabs(); track item.tab) {
          <ion-tab-button [tab]="item.tab">
            <ion-icon [name]="selected() === item.tab ? item.icon : item.iconOutline" aria-hidden="true"></ion-icon>
            <ion-label>{{ item.label }}</ion-label>
          </ion-tab-button>
        }
      </ion-tab-bar>
    </ion-tabs>
  `,
  styles: `
    .hidden {
      display: none;
    }
  `,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  private session = inject(SessionService);
  private router = inject(Router);

  readonly tabs = computed(() => tabsForRole(this.session.current()?.role));
  readonly selected = signal('home');

  // Al crear un reporte la barra se esconde para dejar espacio al botón de enviar
  readonly hideBar = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map((event) => hidesTabBar(event.urlAfterRedirects)),
    ),
    { initialValue: hidesTabBar(this.router.url) },
  );
}

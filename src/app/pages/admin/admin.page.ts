import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular';

import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { EnterAnimationDirective } from '../../directives/enter-animation.directive';

// Panel del administrador (categorías e indicadores)
@Component({
  selector: 'app-admin',
  template: `
    <ion-content>
      <div appEnter>
        <header class="page-head admin-head">
          <h1>Administración</h1>
          <p>Categorías e indicadores de la ciudad</p>
        </header>
        <app-empty-state
          icon="settings-outline"
          title="Próximamente"
          message="Aquí se gestionarán las categorías y los indicadores."
        ></app-empty-state>
      </div>
    </ion-content>
  `,
  styles: `
    .admin-head {
      padding-top: calc(env(safe-area-inset-top) + 24px);
    }
  `,
  imports: [EnterAnimationDirective, IonContent, EmptyStateComponent],
})
export class AdminPage {}
